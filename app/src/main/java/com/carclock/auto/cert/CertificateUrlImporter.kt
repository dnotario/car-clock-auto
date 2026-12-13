package com.carclock.auto.cert

import java.io.ByteArrayOutputStream
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URI
import java.util.Locale

/**
 * Downloads user-supplied TLS credentials over HTTPS and imports them into [CertificateStore].
 *
 * Supports:
 * - Single URL pointing to a combined PEM file (certificate chain + private key)
 * - Single URL pointing to a PKCS#12 (`.p12` / `.pfx`) archive (optional password)
 * - Separate Certificate URL (PEM or DER) + Private Key URL (PKCS#8 or PKCS#1 RSA, PEM or DER)
 */
object CertificateUrlImporter {

    const val MAX_DOWNLOAD_BYTES: Int = 256 * 1024
    private const val CONNECT_TIMEOUT_MS = 10_000
    private const val READ_TIMEOUT_MS = 15_000
    private const val MAX_REDIRECTS = 3

    /** Validates that [raw] is a well-formed `https://` URL with a host. */
    fun validateHttpsUrl(raw: String): URI {
        val trimmed = raw.trim()
        require(trimmed.isNotEmpty()) { "URL cannot be empty" }
        val uri = try {
            URI(trimmed)
        } catch (e: Exception) {
            throw IllegalArgumentException("Invalid URL: ${e.message}", e)
        }
        val scheme = uri.scheme?.lowercase(Locale.US)
        require(scheme == "https") { "Only https:// URLs are supported for importing TLS credentials" }
        require(!uri.host.isNullOrBlank()) { "URL must include a hostname" }
        return uri
    }

    /**
     * Fetches credentials from [certUrl] (and optional [keyUrl]) using [fetcher] (HTTPS by default)
     * and persists a validated copy in [certStore].
     */
    fun importFromUrls(
        certStore: CertificateStore,
        certUrl: String,
        keyUrl: String = "",
        pkcs12Password: CharArray = CharArray(0),
        fetcher: (URI) -> ByteArray = ::fetchHttps,
    ): CertificateStore.ActiveCertInfo {
        val certUri = validateHttpsUrl(certUrl)
        val trimmedKeyUrl = keyUrl.trim()

        if (trimmedKeyUrl.isNotEmpty()) {
            val keyUri = validateHttpsUrl(trimmedKeyUrl)
            val certBytes = fetcher(certUri)
            val keyBytes = fetcher(keyUri)
            return certStore.importCertAndKey(certBytes, keyBytes)
        }

        val bytes = fetcher(certUri)
        if (CertificateStore.hasCertAndKeyPem(bytes)) {
            return certStore.importCombinedPem(bytes.toString(Charsets.UTF_8))
        }

        val looksCertOnly = runCatching { CertificateStore.parseCertificates(bytes) }.isSuccess
        if (looksCertOnly) {
            throw IllegalArgumentException(
                "This URL contains only a certificate. Enter a matching Private Key URL as well, or use a combined PEM / PKCS#12 URL.",
            )
        }

        return certStore.importPkcs12(bytes, pkcs12Password)
    }

    /** Downloads up to [MAX_DOWNLOAD_BYTES] from an HTTPS URL, disallowing HTTPS-to-HTTP redirects. */
    fun fetchHttps(initialUri: URI): ByteArray {
        var current = initialUri
        for (hop in 0..MAX_REDIRECTS) {
            validateHttpsUrl(current.toString())
            val conn = (current.toURL().openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = CONNECT_TIMEOUT_MS
                readTimeout = READ_TIMEOUT_MS
                requestMethod = "GET"
                setRequestProperty("Accept", "application/x-pem-file, application/x-pkcs12, application/octet-stream, text/plain, */*")
            }
            try {
                val code = conn.responseCode
                if (code in 301..308 && code != 304) {
                    val location = conn.getHeaderField("Location")
                        ?: throw IOException("HTTP $code redirect missing Location header")
                    if (hop == MAX_REDIRECTS) {
                        throw IOException("Too many redirects (max $MAX_REDIRECTS)")
                    }
                    current = current.resolve(location)
                    continue
                }
                if (code != HttpURLConnection.HTTP_OK) {
                    throw IOException("HTTP $code from ${current.host}")
                }
                val contentLength = conn.contentLengthLong
                if (contentLength > MAX_DOWNLOAD_BYTES) {
                    throw IOException("File too large ($contentLength bytes; max $MAX_DOWNLOAD_BYTES bytes)")
                }
                return conn.inputStream.use { readBounded(it, MAX_DOWNLOAD_BYTES) }
            } finally {
                conn.disconnect()
            }
        }
        throw IOException("Too many redirects (max $MAX_REDIRECTS)")
    }

    internal fun readBounded(input: InputStream, maxBytes: Int = MAX_DOWNLOAD_BYTES): ByteArray {
        val out = ByteArrayOutputStream()
        val buf = ByteArray(8192)
        var total = 0
        while (true) {
            val n = input.read(buf)
            if (n < 0) break
            total += n
            if (total > maxBytes) {
                throw IOException("Download exceeded maximum allowed size ($maxBytes bytes)")
            }
            out.write(buf, 0, n)
        }
        require(total > 0) { "Downloaded file is empty" }
        return out.toByteArray()
    }
}
