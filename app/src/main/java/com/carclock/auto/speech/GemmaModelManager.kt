package com.carclock.auto.speech

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Stores and manages local `.litertlm` Gemma audio-capable model bundles outside the APK.
 */
object GemmaModelManager {

    data class ModelCatalogItem(
        val id: String,
        val displayName: String,
        val fileName: String,
        val approxSize: String,
        val defaultUrl: String,
    )

    data class LocalModel(
        val file: File,
        val name: String,
        val sizeBytes: Long,
    ) {
        val sizeMb: Long get() = sizeBytes / (1024L * 1024L)
    }

    data class TransferState(
        val active: Boolean = false,
        val fileName: String = "",
        val bytesReceived: Long = 0L,
        val totalBytes: Long = -1L,
        val error: String? = null,
    ) {
        val progress: Float?
            get() = if (totalBytes > 0L) (bytesReceived.toDouble() / totalBytes).toFloat().coerceIn(0f, 1f) else null
    }

    val CATALOG = listOf(
        ModelCatalogItem(
            id = "gemma4-e2b",
            displayName = "Gemma 4 E2B Audio (Recommended)",
            fileName = "gemma-4-E2B-it.litertlm",
            approxSize = "~2.6 GB",
            defaultUrl = "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/main/gemma-4-E2B-it.litertlm",
        ),
        ModelCatalogItem(
            id = "gemma4-e4b",
            displayName = "Gemma 4 E4B Audio (Higher Quality)",
            fileName = "gemma-4-E4B-it.litertlm",
            approxSize = "~3.7 GB",
            defaultUrl = "https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm/resolve/main/gemma-4-E4B-it.litertlm",
        ),
    )

    private const val PREFS = "carclock_gemma_models"
    private const val KEY_SELECTED = "selected_path"

    private val _models = MutableStateFlow<List<LocalModel>>(emptyList())
    val models: StateFlow<List<LocalModel>> = _models.asStateFlow()

    private val _selected = MutableStateFlow<LocalModel?>(null)
    val selected: StateFlow<LocalModel?> = _selected.asStateFlow()

    private val _transfer = MutableStateFlow(TransferState())
    val transfer: StateFlow<TransferState> = _transfer.asStateFlow()

    private val stopFlag = AtomicBoolean(false)

    fun storageDir(context: Context): File {
        val root = context.applicationContext.getExternalFilesDir("gemma_models")
            ?: File(context.applicationContext.filesDir, "gemma_models")
        if (!root.exists()) root.mkdirs()
        return root
    }

    fun scan(context: Context): LocalModel? {
        val list = storageDir(context).listFiles().orEmpty()
            .filter { it.isFile && it.name.endsWith(".litertlm", ignoreCase = true) && it.length() > 1024L }
            .sortedByDescending { it.lastModified() }
            .map { LocalModel(it, it.name, it.length()) }
        _models.value = list
        val saved = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(KEY_SELECTED, null)
        val pick = list.firstOrNull { it.file.absolutePath == saved } ?: list.firstOrNull()
        _selected.value = pick
        return pick
    }

    fun select(context: Context, model: LocalModel) {
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SELECTED, model.file.absolutePath)
            .apply()
        _selected.value = model
    }

    fun remove(context: Context, model: LocalModel) {
        runCatching { model.file.delete() }
        scan(context)
    }

    fun importFromDocument(context: Context, uri: Uri): LocalModel {
        val pickedName = resolveFileName(context, uri) ?: "gemma-speech.litertlm"
        val cleanName = safeModelFilename(pickedName)
        val dir = storageDir(context)
        val dest = File(dir, cleanName)
        val tmp = File(dir, "$cleanName.tmp")

        context.contentResolver.openInputStream(uri)?.use { src ->
            FileOutputStream(tmp).use { dst ->
                val buf = ByteArray(512 * 1024)
                while (true) {
                    val count = src.read(buf)
                    if (count < 0) break
                    dst.write(buf, 0, count)
                }
            }
        } ?: throw IllegalArgumentException("Could not open selected model file")

        if (dest.exists()) dest.delete()
        check(tmp.renameTo(dest)) { "Could not save imported model" }

        val model = LocalModel(dest, dest.name, dest.length())
        select(context, model)
        scan(context)
        AppLog.i("Imported Gemma model ${model.name} (${model.sizeMb} MB)")
        return model
    }

    fun download(
        context: Context,
        rawUrl: String,
        preferredName: String? = null,
        token: String = "",
    ): LocalModel {
        val urlStr = normalizeDownloadUrl(rawUrl)
        val derived = preferredName?.takeIf { it.isNotBlank() }
            ?: URI(urlStr).path.substringAfterLast('/').ifBlank { "gemma-speech.litertlm" }
        val cleanName = safeModelFilename(derived)
        val dir = storageDir(context)
        val dest = File(dir, cleanName)
        val tmp = File(dir, "$cleanName.tmp")

        stopFlag.set(false)
        _transfer.value = TransferState(active = true, fileName = cleanName)

        var http: HttpURLConnection? = null
        try {
            var current = urlStr
            var hops = 0
            while (true) {
                val conn = (URL(current).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 20_000
                    readTimeout = 60_000
                    instanceFollowRedirects = false
                    if (token.isNotBlank() && URI(current).host.equals("huggingface.co", ignoreCase = true)) {
                        setRequestProperty("Authorization", "Bearer ${token.trim()}")
                    }
                }
                http = conn
                val status = conn.responseCode
                if (status in 301..308) {
                    val next = conn.getHeaderField("Location") ?: error("Missing redirect target")
                    conn.disconnect()
                    current = URI(current).resolve(next).toString()
                    check(++hops <= 6) { "Too many HTTP redirects" }
                    continue
                }
                if (status == 401 || status == 403) {
                    error("Access denied (HTTP $status) — add a Hugging Face token if this model is gated")
                }
                if (status !in 200..299) {
                    error("Download failed with HTTP $status")
                }
                break
            }

            val total = http!!.contentLengthLong
            var received = 0L
            var lastReport = 0L

            http.inputStream.use { input ->
                FileOutputStream(tmp).use { output ->
                    val chunk = ByteArray(256 * 1024)
                    while (true) {
                        if (stopFlag.get()) throw InterruptedException("Download canceled")
                        val n = input.read(chunk)
                        if (n < 0) break
                        output.write(chunk, 0, n)
                        received += n
                        val now = System.currentTimeMillis()
                        if (now - lastReport >= 250L) {
                            lastReport = now
                            _transfer.value = TransferState(
                                active = true,
                                fileName = cleanName,
                                bytesReceived = received,
                                totalBytes = total,
                            )
                        }
                    }
                }
            }

            if (dest.exists()) dest.delete()
            check(tmp.renameTo(dest)) { "Failed to finalize downloaded model" }

            val model = LocalModel(dest, dest.name, dest.length())
            select(context, model)
            scan(context)
            _transfer.value = TransferState(active = false)
            AppLog.i("Downloaded Gemma model ${model.name} (${model.sizeMb} MB)")
            return model
        } catch (e: Exception) {
            runCatching { tmp.delete() }
            _transfer.value = TransferState(active = false, error = e.message ?: "Download failed")
            throw e
        } finally {
            http?.disconnect()
        }
    }

    fun cancelDownload() {
        stopFlag.set(true)
    }

    fun normalizeDownloadUrl(input: String): String {
        val trimmed = input.trim()
        require(trimmed.isNotEmpty()) { "Enter an HTTPS model URL" }
        val parsed = URI(trimmed)
        require(parsed.scheme.equals("https", ignoreCase = true)) { "Only HTTPS URLs are supported" }
        require(!parsed.host.isNullOrBlank()) { "URL must include a hostname" }
        return if (parsed.host.equals("huggingface.co", ignoreCase = true) && parsed.path.contains("/blob/")) {
            trimmed.replaceFirst("/blob/", "/resolve/")
        } else {
            trimmed
        }
    }

    fun safeModelFilename(raw: String): String {
        val leaf = raw.substringAfterLast('/').substringAfterLast('\\')
            .replace(Regex("[^A-Za-z0-9._-]"), "_")
            .trim('_')
            .ifBlank { "gemma-speech" }
        return if (leaf.endsWith(".litertlm", ignoreCase = true)) leaf else "$leaf.litertlm"
    }

    private fun resolveFileName(context: Context, uri: Uri): String? =
        runCatching {
            context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                if (cursor.moveToFirst()) cursor.getString(0) else null
            }
        }.getOrNull()
}
