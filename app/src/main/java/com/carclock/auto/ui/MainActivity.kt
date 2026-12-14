package com.carclock.auto.ui

import android.Manifest
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.media.projection.MediaProjectionManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.carclock.auto.AppLog
import com.carclock.auto.BuildConfig
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.cert.CertificateStore
import com.carclock.auto.cert.CertificateUrlImporter
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.CarMediaNotificationListener
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.nav.CarLocationProvider
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.service.ProjectionService
import com.carclock.auto.speech.GemmaModelManager
import com.carclock.auto.speech.GemmaSpeechRecognizer
import com.carclock.auto.speech.VoiceRecorder
import com.carclock.auto.transport.HeadUnitServer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Phone companion UI for managing the AAP head-unit server, TLS certificate, car speaker audio,
 * media apps & session access, SMS/WhatsApp local Gemma voice recognition, web apps / PWAs,
 * live sensor status, and protocol logs.
 */
class MainActivity : ComponentActivity() {

    private lateinit var certStore: CertificateStore
    private val incomingSharedUrl = mutableStateOf<String?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        PhoneAudioMuter.recover(this)
        certStore = CertificateStore(this)
        requestNotificationsIfNeeded()

        setContent {
            MaterialTheme(colorScheme = darkColorScheme(primary = Color(0xFF38BDF8))) {
                CompanionScreen(
                    certStore = certStore,
                    incomingSharedUrl = incomingSharedUrl.value,
                    onConsumeSharedUrl = { incomingSharedUrl.value = null },
                    onOpenPreview = {
                        startActivity(Intent(this, CarPreviewActivity::class.java))
                    },
                )
            }
        }

        window.decorView.post { handleLaunchExtras(intent) }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleLaunchExtras(intent)
    }

    private fun handleLaunchExtras(intent: Intent?) {
        if (BuildConfig.DEBUG && intent?.getBooleanExtra("hu_server", false) == true) {
            ProjectionService.startServer(this, lan = false)
        }
        if (intent?.action == Intent.ACTION_SEND && intent.type?.startsWith("text/") == true) {
            val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT)
            val url = WebAppStore.extractUrlFromSharedText(sharedText)
            if (url != null) {
                incomingSharedUrl.value = url
                AppLog.i("Received shared URL: $url")
                if (ProjectionService.state.value.connected) {
                    val app = WebAppStore.createValidated(name = "", rawUrl = url, fullScreen = true)
                    WebAppStore.openOnCarScreen(app)
                }
            }
        }
    }

    private fun requestNotificationsIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 100)
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun CompanionScreen(
    certStore: CertificateStore,
    incomingSharedUrl: String?,
    onConsumeSharedUrl: () -> Unit,
    onOpenPreview: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val serviceState by ProjectionService.state.collectAsState()
    val mediaApps by CarMediaHub.mediaApps.collectAsState()
    val listenerConnected by CarMediaNotificationListener.connected.collectAsState()
    val unreadThreads by CarMessageStore.conversations.collectAsState()
    val gemmaModels by GemmaModelManager.models.collectAsState()
    val selectedGemma by GemmaModelManager.selected.collectAsState()
    val gemmaTransfer by GemmaModelManager.transfer.collectAsState()
    val gemmaStatus by GemmaSpeechRecognizer.status.collectAsState()
    val webApps by WebAppStore.apps.collectAsState()
    val installedPwas by WebAppStore.installedPwas.collectAsState()
    val activeCarWebApp by WebAppStore.activeCarWebApp.collectAsState()
    val logs by AppLog.lines.collectAsState()
    var lanEnabled by remember { mutableStateOf(false) }
    var certInfo by remember {
        mutableStateOf(
            CertificateStore.ActiveCertInfo(
                label = "Loading certificate…",
                subject = "",
                isCustom = false,
            ),
        )
    }
    LaunchedEffect(certStore) {
        certInfo = withContext(Dispatchers.IO) { certStore.activeInfo() }
        withContext(Dispatchers.IO) {
            WebAppStore.ensureLoaded(context)
            WebAppStore.discoverInstalledPwas(context)
            GemmaModelManager.scan(context)
        }
        CarMediaHub.refresh(context)
        GemmaSpeechRecognizer.ensureLoadedAsync(context)
    }

    var recordAudioGranted by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED,
        )
    }
    var btConnectGranted by remember {
        mutableStateOf(CarBluetoothMediaManager.hasBluetoothConnectPermission(context))
    }
    var locationGranted by remember {
        mutableStateOf(CarLocationProvider.hasLocationPermission(context))
    }
    var navDestinationInput by remember { mutableStateOf("") }
    var navStatusMessage by remember { mutableStateOf<String?>(null) }
    val latestGpsFix by CarNavHub.gpsFix.collectAsState()
    val btMediaStatus by CarBluetoothMediaManager.status.collectAsState()

    val locationPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { grants ->
        val granted = grants[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true ||
            CarLocationProvider.hasLocationPermission(context)
        locationGranted = granted
        AppLog.i(if (granted) "Navigation GPS location permission granted" else "Navigation GPS location permission denied")
    }

    val audioPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        recordAudioGranted = granted
        if (granted) {
            AppLog.i("Car Audio permission (RECORD_AUDIO) granted")
            ProjectionService.refreshAudioCapture(context)
        } else {
            AppLog.i("Car Audio permission (RECORD_AUDIO) denied")
        }
    }

    val bluetoothPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        btConnectGranted = granted
        if (granted) {
            AppLog.i("Nearby Devices permission (BLUETOOTH_CONNECT) granted")
            ProjectionService.refreshPhoneMutePolicy(context)
        } else {
            AppLog.i("Nearby Devices permission (BLUETOOTH_CONNECT) denied")
        }
    }

    val audioCaptureLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val data = result.data
        if (result.resultCode == Activity.RESULT_OK && data != null) {
            ProjectionService.setAudioCapture(context, result.resultCode, data)
        } else {
            AppLog.i("Media capture permission canceled")
        }
    }

    var gemmaMessage by remember { mutableStateOf<String?>(null) }
    val gemmaFilePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        gemmaMessage = "Importing Gemma .litertlm model…"
        scope.launch {
            runCatching {
                withContext(Dispatchers.IO) { GemmaModelManager.importFromDocument(context, uri) }
            }.onSuccess { installed ->
                gemmaMessage = "Imported ${installed.name} (${installed.sizeMb} MB). Loading engine…"
                GemmaSpeechRecognizer.loadModelAsync(context, installed.file, forceReload = true)
            }.onFailure { e ->
                gemmaMessage = "Import failed: ${e.message}"
                AppLog.w("Gemma model import failed", e)
            }
        }
    }

    var pendingCertBytes by remember { mutableStateOf<ByteArray?>(null) }
    var pendingP12Bytes by remember { mutableStateOf<ByteArray?>(null) }
    var p12Password by remember { mutableStateOf("") }
    var certMessage by remember { mutableStateOf<String?>(null) }

    val keyPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val certBytes = pendingCertBytes
        pendingCertBytes = null
        if (uri == null || certBytes == null) return@rememberLauncherForActivityResult
        scope.launch {
            runCatching {
                val keyBytes = withContext(Dispatchers.IO) {
                    context.contentResolver.openInputStream(uri)!!.use { it.readBytes() }
                }
                withContext(Dispatchers.IO) { certStore.importCertAndKey(certBytes, keyBytes) }
            }.onSuccess { info ->
                certInfo = info
                certMessage = "Imported & copied certificate (${info.chainLength} cert(s)) + private key."
                AppLog.i("Imported custom certificate: ${info.subject}")
            }.onFailure { e ->
                certMessage = "Import failed: ${e.message}"
                AppLog.w("Certificate import failed", e)
            }
        }
    }

    val certPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            runCatching {
                val bytes = withContext(Dispatchers.IO) {
                    context.contentResolver.openInputStream(uri)!!.use { it.readBytes() }
                }
                if (CertificateStore.hasCertAndKeyPem(bytes)) {
                    val info = withContext(Dispatchers.IO) {
                        certStore.importCombinedPem(bytes.toString(Charsets.UTF_8))
                    }
                    certInfo = info
                    certMessage = "Imported & copied combined PEM (${info.chainLength} cert(s) + key)."
                    AppLog.i("Imported combined PEM certificate: ${info.subject}")
                } else {
                    pendingCertBytes = bytes
                    certMessage = "Certificate selected. Now pick the matching private key (PKCS#8 or PKCS#1 PEM/DER)…"
                    keyPicker.launch(arrayOf("*/*"))
                }
            }.onFailure { e ->
                certMessage = "Failed to read certificate: ${e.message}"
                AppLog.w("Certificate read failed", e)
            }
        }
    }

    val p12Picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            runCatching {
                val bytes = withContext(Dispatchers.IO) {
                    context.contentResolver.openInputStream(uri)!!.use { it.readBytes() }
                }
                runCatching {
                    withContext(Dispatchers.IO) { certStore.importPkcs12(bytes, CharArray(0)) }
                }.onSuccess { info ->
                    certInfo = info
                    certMessage = "Imported & copied PKCS#12 bundle (${info.chainLength} cert(s))."
                    AppLog.i("Imported PKCS#12 certificate: ${info.subject}")
                }.onFailure {
                    pendingP12Bytes = bytes
                    p12Password = ""
                }
            }.onFailure { e ->
                certMessage = "Failed to read PKCS#12 file: ${e.message}"
            }
        }
    }

    val p12ToUnlock = pendingP12Bytes
    if (p12ToUnlock != null) {
        AlertDialog(
            onDismissRequest = { pendingP12Bytes = null },
            title = { Text("PKCS#12 Password") },
            text = {
                OutlinedTextField(
                    value = p12Password,
                    onValueChange = { p12Password = it },
                    label = { Text("Password") },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    val pw = p12Password.toCharArray()
                    pendingP12Bytes = null
                    scope.launch {
                        runCatching {
                            withContext(Dispatchers.IO) { certStore.importPkcs12(p12ToUnlock, pw) }
                        }.onSuccess { info ->
                            certInfo = info
                            certMessage = "Imported & copied PKCS#12 bundle (${info.chainLength} cert(s))."
                            AppLog.i("Imported PKCS#12 certificate: ${info.subject}")
                        }.onFailure { e ->
                            certMessage = "PKCS#12 import failed: ${e.message}"
                            AppLog.w("PKCS#12 import failed", e)
                        }
                    }
                }) {
                    Text("Import")
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingP12Bytes = null }) {
                    Text("Cancel")
                }
            },
        )
    }

    var showUrlDialog by remember { mutableStateOf(false) }
    var certUrlInput by remember { mutableStateOf("") }
    var keyUrlInput by remember { mutableStateOf("") }
    var urlPasswordInput by remember { mutableStateOf("") }
    var urlImporting by remember { mutableStateOf(false) }
    var urlDialogError by remember { mutableStateOf<String?>(null) }

    if (showUrlDialog) {
        AlertDialog(
            onDismissRequest = {
                if (!urlImporting) showUrlDialog = false
            },
            title = { Text("Import Certificate from URL") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "Enter an HTTPS URL to a combined PEM, PKCS#12 (.p12/.pfx), or certificate file (PEM/DER).",
                        fontSize = 12.sp,
                        color = Color(0xFF94A3B8),
                    )
                    OutlinedTextField(
                        value = certUrlInput,
                        onValueChange = {
                            certUrlInput = it
                            urlDialogError = null
                        },
                        label = { Text("Certificate / Bundle URL") },
                        placeholder = { Text("https://example.com/cert.pem") },
                        singleLine = true,
                        enabled = !urlImporting,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = keyUrlInput,
                        onValueChange = {
                            keyUrlInput = it
                            urlDialogError = null
                        },
                        label = { Text("Private Key URL (optional)") },
                        placeholder = { Text("https://example.com/key.pem") },
                        singleLine = true,
                        enabled = !urlImporting,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = urlPasswordInput,
                        onValueChange = {
                            urlPasswordInput = it
                            urlDialogError = null
                        },
                        label = { Text("PKCS#12 Password (optional)") },
                        singleLine = true,
                        enabled = !urlImporting,
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    urlDialogError?.let {
                        Text(it, color = Color(0xFFF87171), fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                TextButton(
                    enabled = !urlImporting && certUrlInput.isNotBlank(),
                    onClick = {
                        val cUrl = certUrlInput
                        val kUrl = keyUrlInput
                        val pw = urlPasswordInput.toCharArray()
                        urlImporting = true
                        urlDialogError = null
                        scope.launch {
                            runCatching {
                                withContext(Dispatchers.IO) {
                                    CertificateUrlImporter.importFromUrls(
                                        certStore = certStore,
                                        certUrl = cUrl,
                                        keyUrl = kUrl,
                                        pkcs12Password = pw,
                                    )
                                }
                            }.onSuccess { info ->
                                certInfo = info
                                certMessage = "Downloaded & copied certificate (${info.chainLength} cert(s)) from URL."
                                AppLog.i("Imported certificate from URL: ${info.subject}")
                                urlImporting = false
                                urlPasswordInput = ""
                                showUrlDialog = false
                            }.onFailure { e ->
                                urlImporting = false
                                urlDialogError = e.message ?: "Download failed"
                                AppLog.w("URL certificate import failed", e)
                            }
                        }
                    },
                ) {
                    Text(if (urlImporting) "Downloading…" else "Download & Import")
                }
            },
            dismissButton = {
                TextButton(
                    enabled = !urlImporting,
                    onClick = { showUrlDialog = false },
                ) {
                    Text("Cancel")
                }
            },
        )
    }

    var showAddWebAppDialog by remember { mutableStateOf(false) }
    var webAppNameInput by remember { mutableStateOf("") }
    var webAppUrlInput by remember { mutableStateOf("") }
    var webAppDesktopMode by remember { mutableStateOf(false) }
    var webAppDialogError by remember { mutableStateOf<String?>(null) }

    if (showAddWebAppDialog) {
        AlertDialog(
            onDismissRequest = { showAddWebAppDialog = false },
            title = { Text("Add Web App / PWA") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "Web apps run natively inside the car display (independent of your phone screen).",
                        fontSize = 12.sp,
                        color = Color(0xFF94A3B8),
                    )
                    OutlinedTextField(
                        value = webAppNameInput,
                        onValueChange = {
                            webAppNameInput = it
                            webAppDialogError = null
                        },
                        label = { Text("App Name (optional)") },
                        placeholder = { Text("Home Assistant") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = webAppUrlInput,
                        onValueChange = {
                            webAppUrlInput = it
                            webAppDialogError = null
                        },
                        label = { Text("Web App / PWA URL") },
                        placeholder = { Text("https://app.plex.tv") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("Request desktop site", fontSize = 13.sp)
                        Switch(
                            checked = webAppDesktopMode,
                            onCheckedChange = { webAppDesktopMode = it },
                        )
                    }
                    webAppDialogError?.let {
                        Text(it, color = Color(0xFFF87171), fontSize = 12.sp)
                    }
                }
            },
            confirmButton = {
                TextButton(
                    enabled = webAppUrlInput.isNotBlank(),
                    onClick = {
                        val n = webAppNameInput
                        val u = webAppUrlInput
                        val d = webAppDesktopMode
                        scope.launch {
                            runCatching {
                                withContext(Dispatchers.IO) {
                                    WebAppStore.add(context, name = n, rawUrl = u, desktopMode = d)
                                }
                            }.onSuccess { added ->
                                AppLog.i("Added web app '${added.name}' (${added.url})")
                                webAppNameInput = ""
                                webAppUrlInput = ""
                                webAppDesktopMode = false
                                showAddWebAppDialog = false
                            }.onFailure { e ->
                                webAppDialogError = e.message ?: "Invalid URL"
                            }
                        }
                    },
                ) {
                    Text("Add")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddWebAppDialog = false }) {
                    Text("Cancel")
                }
            },
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0B101A))
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(
            text = "CarClock Auto",
            style = MaterialTheme.typography.headlineMedium,
            color = Color(0xFFF8FAFC),
            fontWeight = FontWeight.Bold,
        )
        Text(
            text = "Standalone Android Auto Protocol (AAP) app with Parked Clock, Drive3D Navigation, in-display Web Apps / PWAs, Android Media Hub, and SMS/WhatsApp local Gemma voice messaging.",
            color = Color(0xFF94A3B8),
            fontSize = 14.sp,
        )

        // Connection Status Card
        SectionCard(title = "Connection & Car Sensors") {
            Text(
                text = serviceState.status,
                color = if (serviceState.connected) Color(0xFF4ADE80) else Color(0xFFE2E8F0),
                fontWeight = FontWeight.SemiBold,
                fontSize = 15.sp,
            )
            if (serviceState.connected) {
                Spacer(Modifier.height(6.dp))
                val ui = serviceState.carUi
                val driveLabel = if (ui.drivingRestricted) "DRIVING (Nav Allowed)" else "PARKED (All Tabs Active)"
                val lightLabel = if (ui.nightMode) "Night" else "Day"
                Text("State: $driveLabel  •  Theme: $lightLabel", color = Color(0xFFCBD5E1), fontSize = 13.sp)
                if (ui.videoInfo.isNotBlank()) {
                    Text("Video: ${ui.videoInfo}", color = Color(0xFF94A3B8), fontSize = 13.sp)
                }
                Text(
                    "Audio: ${serviceState.audioStatus}",
                    color = if (serviceState.audioStatus.startsWith("Streaming") || serviceState.audioStatus.startsWith("Ready")) {
                        Color(0xFF4ADE80)
                    } else {
                        Color(0xFFFBBF24)
                    },
                    fontSize = 13.sp,
                )
                Spacer(Modifier.height(8.dp))
                OutlinedButton(onClick = { ProjectionService.disconnect(context) }) {
                    Text("Disconnect")
                }
            }
            Spacer(Modifier.height(8.dp))
            Button(onClick = onOpenPreview, modifier = Modifier.fillMaxWidth()) {
                Text("Preview Car Clock, Nav, Web, Media & Messages")
            }
        }

        // 3D Navigation (Car Nav Tab) Card
        SectionCard(title = "3D Navigation (Car Nav Tab)") {
            Text(
                "Projects the bundled Drive3D Three.js map directly onto the car screen (Nav tab, stays active while driving) with live phone GPS, Day/Night sync, and Satellite Hybrid mode.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(8.dp))
            if (locationGranted) {
                val gpsText = latestGpsFix?.let { fix ->
                    String.format(java.util.Locale.US, "GPS Ready (%.4f, %.4f)", fix.lat, fix.lon)
                } ?: "GPS Location Permission: Granted"
                Text(gpsText, color = Color(0xFF4ADE80), fontSize = 13.sp, fontWeight = FontWeight.Medium)
            } else {
                Button(
                    onClick = {
                        locationPermissionLauncher.launch(
                            arrayOf(
                                Manifest.permission.ACCESS_FINE_LOCATION,
                                Manifest.permission.ACCESS_COARSE_LOCATION,
                            ),
                        )
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Grant GPS Location Permission")
                }
            }
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = navDestinationInput,
                onValueChange = { navDestinationInput = it },
                label = { Text("Send destination to Car Nav") },
                placeholder = { Text("Address, landmark, coffee, gas…") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Button(
                    onClick = {
                        if (CarNavHub.sendSearchDestination(navDestinationInput, autoPreview = true)) {
                            navStatusMessage = "Sent \"${navDestinationInput.trim()}\" to Car Nav"
                            navDestinationInput = ""
                        }
                    },
                    enabled = navDestinationInput.isNotBlank(),
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Route on Car")
                }
                OutlinedButton(
                    onClick = {
                        CarNavHub.requestNavTab()
                        navStatusMessage = "Switched Car display to Nav tab"
                    },
                ) {
                    Text("Open Nav Tab")
                }
            }
            if (navStatusMessage != null) {
                Spacer(Modifier.height(6.dp))
                Text(navStatusMessage!!, color = Color(0xFF38BDF8), fontSize = 12.sp)
            }
        }

        // SMS & WhatsApp + Local Gemma Speech Recognition Card
        SectionCard(title = "SMS & WhatsApp (Local Gemma Speech Recognition)") {
            Text(
                "Reads incoming text messages & WhatsApp notifications aloud over car audio and transcribes your spoken replies locally on-device using Gemma (.litertlm via LiteRT-LM) — zero cloud audio.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(8.dp))

            val gemmaColor = when (gemmaStatus.phase) {
                GemmaSpeechRecognizer.EnginePhase.READY -> Color(0xFF4ADE80)
                GemmaSpeechRecognizer.EnginePhase.LOADING -> Color(0xFF38BDF8)
                GemmaSpeechRecognizer.EnginePhase.NO_MODEL -> Color(0xFFFBBF24)
                GemmaSpeechRecognizer.EnginePhase.ERROR -> Color(0xFFF87171)
            }
            Text(
                text = "Gemma ASR: ${gemmaStatus.detail}",
                color = gemmaColor,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
            )
            Text(
                text = "Active SMS / WhatsApp threads: ${unreadThreads.size} (uses Notification Access below)",
                color = Color(0xFFCBD5E1),
                fontSize = 12.sp,
            )

            var customModelUrl by remember { mutableStateOf(GemmaModelManager.CATALOG.first().defaultUrl) }
            var hfTokenInput by remember { mutableStateOf("") }
            var showDownloadDialog by remember { mutableStateOf(false) }

            val testRecorder = remember { VoiceRecorder() }
            var testingMic by remember { mutableStateOf(false) }
            var testTranscript by remember { mutableStateOf<String?>(null) }

            DisposableEffect(Unit) {
                onDispose { testRecorder.cancel() }
            }

            if (showDownloadDialog) {
                AlertDialog(
                    onDismissRequest = { if (!gemmaTransfer.active) showDownloadDialog = false },
                    title = { Text("Download Local Gemma Audio Model") },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                "Pick a Gemma 4 multimodal .litertlm bundle or enter any HTTPS URL. Stored outside the APK in app external storage.",
                                fontSize = 12.sp,
                                color = Color(0xFF94A3B8),
                            )
                            GemmaModelManager.CATALOG.forEach { preset ->
                                OutlinedButton(
                                    onClick = { customModelUrl = preset.defaultUrl },
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Text("${preset.displayName} (${preset.approxSize})", fontSize = 12.sp)
                                }
                            }
                            OutlinedTextField(
                                value = customModelUrl,
                                onValueChange = { customModelUrl = it },
                                label = { Text(".litertlm HTTPS URL") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )
                            OutlinedTextField(
                                value = hfTokenInput,
                                onValueChange = { hfTokenInput = it },
                                label = { Text("Hugging Face Token (optional, for gated models)") },
                                singleLine = true,
                                visualTransformation = PasswordVisualTransformation(),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    },
                    confirmButton = {
                        TextButton(
                            enabled = customModelUrl.isNotBlank() && !gemmaTransfer.active,
                            onClick = {
                                val url = customModelUrl
                                val tok = hfTokenInput
                                showDownloadDialog = false
                                gemmaMessage = null
                                scope.launch {
                                    runCatching {
                                        withContext(Dispatchers.IO) {
                                            GemmaModelManager.download(context, url, token = tok)
                                        }
                                    }.onSuccess { installed ->
                                        gemmaMessage = "Downloaded ${installed.name} (${installed.sizeMb} MB). Loading engine…"
                                        GemmaSpeechRecognizer.loadModelAsync(context, installed.file, forceReload = true)
                                    }.onFailure { e ->
                                        gemmaMessage = e.message ?: "Download failed"
                                    }
                                }
                            },
                        ) {
                            Text("Download")
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showDownloadDialog = false }) { Text("Cancel") }
                    },
                )
            }

            if (gemmaTransfer.active) {
                Spacer(Modifier.height(8.dp))
                val recvMb = gemmaTransfer.bytesReceived / (1024L * 1024L)
                val totalMb = if (gemmaTransfer.totalBytes > 0L) gemmaTransfer.totalBytes / (1024L * 1024L) else -1L
                val pctText = if (totalMb > 0L) "$recvMb / $totalMb MB" else "$recvMb MB"
                Text(
                    text = "Downloading ${gemmaTransfer.fileName}: $pctText",
                    color = Color(0xFF38BDF8),
                    fontSize = 12.sp,
                )
                Spacer(Modifier.height(4.dp))
                val p = gemmaTransfer.progress
                if (p != null) {
                    LinearProgressIndicator(progress = { p }, modifier = Modifier.fillMaxWidth())
                } else {
                    LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
                }
                TextButton(onClick = { GemmaModelManager.cancelDownload() }) {
                    Text("Cancel Download")
                }
            }

            if (gemmaModels.isNotEmpty()) {
                Spacer(Modifier.height(8.dp))
                gemmaModels.forEach { model ->
                    val isSelected = selectedGemma?.file?.absolutePath == model.file.absolutePath
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = (if (isSelected) "● " else "○ ") + "${model.name} (${model.sizeMb} MB)",
                            color = if (isSelected) Color(0xFF4ADE80) else Color(0xFFCBD5E1),
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f),
                        )
                        if (!isSelected) {
                            TextButton(
                                onClick = {
                                    GemmaModelManager.select(context, model)
                                    GemmaSpeechRecognizer.loadModelAsync(context, model.file, forceReload = true)
                                },
                            ) { Text("Use", fontSize = 12.sp) }
                        }
                        TextButton(
                            onClick = {
                                if (isSelected) GemmaSpeechRecognizer.unloadAsync()
                                GemmaModelManager.remove(context, model)
                            },
                        ) { Text("Delete", fontSize = 12.sp) }
                    }
                }
            }

            gemmaMessage?.let {
                Text(it, color = Color(0xFF38BDF8), fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
            }
            testTranscript?.let {
                Text(it, color = Color(0xFF4ADE80), fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp))
            }

            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Button(
                    enabled = !gemmaTransfer.active,
                    onClick = { showDownloadDialog = true },
                ) {
                    Text("Download Gemma 4 Model")
                }
                OutlinedButton(
                    enabled = !gemmaTransfer.active,
                    onClick = { gemmaFilePicker.launch(arrayOf("*/*")) },
                ) {
                    Text("Import .litertlm File")
                }
                OutlinedButton(
                    enabled = gemmaStatus.phase == GemmaSpeechRecognizer.EnginePhase.READY,
                    onClick = {
                        if (testingMic) {
                            testRecorder.finishEarly()
                            testingMic = false
                        } else {
                            testingMic = true
                            testTranscript = "Listening… tap again when finished speaking"
                            testRecorder.start(
                                context = context,
                                onLevel = {},
                                onStarted = {},
                                onComplete = { capture ->
                                    testingMic = false
                                    testTranscript = "Transcribing with local Gemma…"
                                    GemmaSpeechRecognizer.transcribeWavAsync(
                                        context = context,
                                        wavBytes = capture.wavBytes,
                                        onResult = { res ->
                                            testTranscript = "Gemma heard (${res.latencyMs}ms): \"${res.text}\""
                                        },
                                        onFailure = { err ->
                                            testTranscript = "Error: $err"
                                        },
                                    )
                                },
                                onError = { err ->
                                    testingMic = false
                                    testTranscript = "Mic error: $err"
                                },
                            )
                        }
                    },
                ) {
                    Text(if (testingMic) "Stop & Transcribe" else "Test Gemma Voice")
                }
            }
        }

        // Media Apps & Controls Card (MediaBrowserService / MediaLibraryService + MediaSessionManager)
        SectionCard(title = "Media Apps & Controls (Car Media Tab)") {
            Text(
                "Lists apps that expose Android's MediaBrowserService / MediaLibraryService (library browsing) or active MediaSession controls—never launching apps on your phone screen.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(10.dp))

            val lifecycleOwner = LocalLifecycleOwner.current
            var sessionAccessEnabled by remember { mutableStateOf(CarMediaNotificationListener.isEnabled(context)) }
            DisposableEffect(lifecycleOwner) {
                val obs = LifecycleEventObserver { _, event ->
                    if (event == Lifecycle.Event.ON_RESUME) {
                        val enabledNow = CarMediaNotificationListener.isEnabled(context)
                        sessionAccessEnabled = enabledNow
                        CarMediaHub.refresh(context)
                        val grantedNow = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                            PackageManager.PERMISSION_GRANTED
                        if (grantedNow && !recordAudioGranted) {
                            ProjectionService.refreshAudioCapture(context)
                        }
                        recordAudioGranted = grantedNow
                    }
                }
                lifecycleOwner.lifecycle.addObserver(obs)
                onDispose { lifecycleOwner.lifecycle.removeObserver(obs) }
            }

            if (sessionAccessEnabled || listenerConnected) {
                Text(
                    "Active Media Session Access: Enabled (all active players controllable)",
                    color = Color(0xFF4ADE80),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                )
            } else {
                OutlinedButton(
                    onClick = {
                        runCatching { context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Enable Active Media Session Access (Notification Access)")
                }
            }

            Spacer(Modifier.height(8.dp))
            Text(
                text = "Discovered Media Apps (${mediaApps.size}):",
                color = Color(0xFFCBD5E1),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
            )
            if (mediaApps.isEmpty()) {
                Text(
                    text = "No MediaBrowser apps or active sessions found yet.",
                    color = Color(0xFF64748B),
                    fontSize = 12.sp,
                )
            } else {
                mediaApps.take(8).forEach { app ->
                    val caps = listOfNotNull(
                        "Browse".takeIf { app.canBrowse },
                        "Playing".takeIf { app.isPlaying } ?: "Session".takeIf { app.hasActiveSession },
                    ).joinToString(" • ")
                    Text(
                        text = "• ${app.label} ($caps)",
                        color = Color(0xFFCBD5E1),
                        fontSize = 12.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                if (mediaApps.size > 8) {
                    Text(
                        text = "…and ${mediaApps.size - 8} more in the car Media tab",
                        color = Color(0xFF94A3B8),
                        fontSize = 12.sp,
                    )
                }
            }
        }

        // Car Audio Card (streams Media & Web App audio through car speakers over AAP)
        SectionCard(title = "Car Audio (Play Through Car Speakers)") {
            Text(
                "Streams media audio from Media apps and in-display Web Apps to your car's speakers over the Android Auto audio channel (48 kHz PCM). Phone speaker volume is muted automatically while connected and restored on disconnect.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(10.dp))

            if (recordAudioGranted) {
                Text(
                    "1. Audio Capture Permission: Granted",
                    color = Color(0xFF4ADE80),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                )
            } else {
                Button(
                    onClick = { audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO) },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("1. Grant Car Audio Capture Permission")
                }
            }

            Spacer(Modifier.height(8.dp))
            if (serviceState.audioCaptureAuthorized) {
                Text(
                    "2. Media Capture (AudioPlaybackCapture): Authorized",
                    color = Color(0xFF4ADE80),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                )
                Spacer(Modifier.height(6.dp))
                OutlinedButton(
                    onClick = { ProjectionService.clearAudioCapture(context) },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Revoke Media Capture")
                }
            } else {
                Button(
                    onClick = {
                        val mpm = context.getSystemService(MediaProjectionManager::class.java)
                        audioCaptureLauncher.launch(mpm.createScreenCaptureIntent())
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("2. Grant Media Capture (Required for Car Audio)")
                }
            }

            if (recordAudioGranted && serviceState.audioCaptureAuthorized) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = if (serviceState.connected) "Status: ${serviceState.audioStatus}" else "Ready — audio will route through car speakers as soon as you connect.",
                    color = Color(0xFFCBD5E1),
                    fontSize = 12.sp,
                )
            }

            Spacer(Modifier.height(10.dp))
            var stopCarBtMedia by remember { mutableStateOf(CarBluetoothMediaManager.isStopBtMediaEnabled(context)) }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text("Stop car Bluetooth media while projecting", color = Color(0xFFF8FAFC), fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Text(
                        "Stops car Bluetooth A2DP so media players route cleanly over USB car audio (keeps Bluetooth phone calls on) and restores A2DP on disconnect.",
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                    )
                }
                Switch(
                    checked = stopCarBtMedia,
                    onCheckedChange = { enabled ->
                        stopCarBtMedia = enabled
                        CarBluetoothMediaManager.setStopBtMediaEnabled(context, enabled)
                        ProjectionService.refreshPhoneMutePolicy(context)
                    },
                )
            }

            if (stopCarBtMedia) {
                Spacer(Modifier.height(6.dp))
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !btConnectGranted) {
                    Button(
                        onClick = { bluetoothPermissionLauncher.launch(Manifest.permission.BLUETOOTH_CONNECT) },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("3. Grant Nearby Devices Permission (Stop Car BT Media)")
                    }
                } else {
                    Text(
                        text = if (serviceState.connected) "Car Bluetooth Media: $btMediaStatus" else "3. Nearby Devices Permission: Granted (will stop car BT media on connect)",
                        color = if (btMediaStatus.contains("blocked", ignoreCase = true)) Color(0xFFFBBF24) else Color(0xFF4ADE80),
                        fontSize = 12.sp,
                    )
                }
                Spacer(Modifier.height(4.dp))
                OutlinedButton(
                    onClick = {
                        runCatching { context.startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS)) }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Open Bluetooth Settings (Manual Media Audio Toggle)")
                }
            }

            Spacer(Modifier.height(10.dp))
            var mutePhoneSpeaker by remember { mutableStateOf(PhoneAudioMuter.isMuteSpeakerEnabled(context)) }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text("Mute phone speaker while streaming", color = Color(0xFFF8FAFC), fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Text(
                        "Skips Bluetooth A2DP automatically and auto-unmutes if an app blocks USB playback capture.",
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                    )
                }
                Switch(
                    checked = mutePhoneSpeaker,
                    onCheckedChange = { enabled ->
                        mutePhoneSpeaker = enabled
                        PhoneAudioMuter.setMuteSpeakerEnabled(context, enabled)
                        ProjectionService.refreshPhoneMutePolicy(context)
                    },
                )
            }
        }

        // First-Class In-Display Web Apps / PWAs Card
        SectionCard(title = "Web Apps / PWAs (Full-Screen on Car Display)") {
            Text(
                "Runs natively inside the car screen (no Screen Capture needed, independent of your phone). Installed Chrome PWAs (WebAPKs) are auto-discovered; or paste / Share any URL below to launch full-screen.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )

            var quickUrl by remember { mutableStateOf("") }
            var quickError by remember { mutableStateOf<String?>(null) }
            LaunchedEffect(incomingSharedUrl) {
                if (!incomingSharedUrl.isNullOrBlank()) {
                    quickUrl = incomingSharedUrl
                    quickError = null
                    onConsumeSharedUrl()
                }
            }

            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = quickUrl,
                onValueChange = {
                    quickUrl = it
                    quickError = null
                },
                label = { Text("Paste URL for full-screen web app") },
                placeholder = { Text("https://app.plex.tv or youtube.com") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            quickError?.let {
                Text(it, color = Color(0xFFF87171), fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp))
            }
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = {
                        val cm = context.getSystemService(ClipboardManager::class.java)
                        val clip = cm?.primaryClip?.getItemAt(0)?.coerceToText(context)?.toString()
                        val extracted = WebAppStore.extractUrlFromSharedText(clip)
                        if (extracted != null) {
                            quickUrl = extracted
                            quickError = null
                        } else if (!clip.isNullOrBlank()) {
                            quickUrl = clip.trim()
                            quickError = null
                        } else {
                            quickError = "Clipboard is empty"
                        }
                    },
                ) {
                    Text("Paste")
                }
                Button(
                    enabled = quickUrl.isNotBlank(),
                    onClick = {
                        runCatching {
                            WebAppStore.createValidated(
                                name = "",
                                rawUrl = quickUrl,
                                desktopMode = false,
                                fullScreen = true,
                            )
                        }.onSuccess { app ->
                            quickError = null
                            WebAppStore.openOnCarScreen(app)
                            AppLog.i("Launched full-screen web app: ${app.url}")
                            if (!serviceState.connected) {
                                onOpenPreview()
                            }
                        }.onFailure { e ->
                            quickError = e.message ?: "Invalid URL"
                        }
                    },
                ) {
                    Text(if (serviceState.connected) "Open Full-Screen on Car" else "Open Full-Screen")
                }
                OutlinedButton(
                    enabled = quickUrl.isNotBlank(),
                    onClick = {
                        val u = quickUrl
                        scope.launch {
                            runCatching {
                                withContext(Dispatchers.IO) {
                                    WebAppStore.add(context, name = "", rawUrl = u, desktopMode = false, fullScreen = true)
                                }
                            }.onSuccess { saved ->
                                quickError = null
                                quickUrl = ""
                                WebAppStore.openOnCarScreen(saved)
                                AppLog.i("Saved & launched full-screen web app: ${saved.url}")
                                if (!serviceState.connected) {
                                    onOpenPreview()
                                }
                            }.onFailure { e ->
                                quickError = e.message ?: "Invalid URL"
                            }
                        }
                    },
                ) {
                    Text("Save & Open")
                }
            }

            if (activeCarWebApp != null) {
                Spacer(Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Open on car: ${activeCarWebApp?.name}",
                        color = Color(0xFF38BDF8),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.weight(1f),
                    )
                    TextButton(onClick = { WebAppStore.closeCarWebApp() }) {
                        Text("Close Web App")
                    }
                }
            }

            if (installedPwas.isNotEmpty()) {
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Auto-discovered from Launcher (${installedPwas.size} installed PWA${if (installedPwas.size == 1) "" else "s"}):",
                    color = Color(0xFF4ADE80),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                )
                installedPwas.forEach { pwa ->
                    Text(
                        text = "• ${pwa.name} (${pwa.hostLabel})",
                        color = Color(0xFFCBD5E1),
                        fontSize = 12.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Spacer(Modifier.height(10.dp))
            webApps.forEach { app ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 3.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            text = app.name,
                            color = Color(0xFFF8FAFC),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = app.url + if (app.desktopMode) "  (Desktop)" else "",
                            color = Color(0xFF64748B),
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    TextButton(
                        onClick = {
                            scope.launch {
                                withContext(Dispatchers.IO) { WebAppStore.remove(context, app.id) }
                            }
                        },
                    ) {
                        Text("Remove", fontSize = 12.sp)
                    }
                }
            }
            Spacer(Modifier.height(6.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = {
                        webAppDialogError = null
                        showAddWebAppDialog = true
                    },
                ) {
                    Text("Add Custom PWA…")
                }
                TextButton(
                    onClick = {
                        scope.launch {
                            withContext(Dispatchers.IO) { WebAppStore.resetDefaults(context) }
                        }
                    },
                ) {
                    Text("Reset Defaults")
                }
            }
        }

        // Developer Head-Unit Server Card
        SectionCard(title = "Head Unit Server (Desktop / OpenAuto)") {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f)) {
                    Text("Listen for head units", color = Color(0xFFF8FAFC), fontWeight = FontWeight.Medium)
                    Text(
                        "ADB socket @${HeadUnitServer.LOCAL_NAME} (use ./headunit.sh on laptop)",
                        color = Color(0xFF94A3B8),
                        fontSize = 12.sp,
                    )
                }
                Switch(
                    checked = serviceState.serverRunning,
                    onCheckedChange = { on ->
                        if (on) ProjectionService.startServer(context, lan = lanEnabled)
                        else ProjectionService.stopServer(context)
                    },
                )
            }
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f)) {
                    Text("Also listen on LAN TCP :${HeadUnitServer.PORT}", color = Color(0xFFF8FAFC), fontSize = 14.sp)
                    Text("For OpenAuto / Crankshaft on the same Wi-Fi", color = Color(0xFF94A3B8), fontSize = 12.sp)
                }
                Switch(
                    checked = lanEnabled,
                    onCheckedChange = { lan ->
                        lanEnabled = lan
                        if (serviceState.serverRunning) {
                            ProjectionService.startServer(context, lan = lan)
                        }
                    },
                )
            }
        }

        // TLS Certificate Card
        SectionCard(title = "TLS Certificate") {
            Text(certInfo.label, color = Color(0xFFF8FAFC), fontWeight = FontWeight.Medium, fontSize = 14.sp)
            if (certInfo.subject.isNotBlank()) {
                Text("Subject: ${certInfo.subject}", color = Color(0xFF94A3B8), fontSize = 12.sp, fontFamily = FontFamily.Monospace)
            }
            if (certInfo.issuer.isNotBlank()) {
                Text(
                    "Issuer: ${certInfo.issuer}  •  Valid until: ${certInfo.validUntil}  •  Chain: ${certInfo.chainLength}",
                    color = Color(0xFF94A3B8),
                    fontSize = 12.sp,
                )
            }
            if (certInfo.sha256Fingerprint.isNotBlank()) {
                Text(
                    "SHA-256: ${certInfo.sha256Fingerprint.take(47)}…",
                    color = Color(0xFF64748B),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace,
                )
            }
            Text(
                "Supports combined PEM, separate cert + key (PKCS#8 or PKCS#1 RSA, PEM/DER), or PKCS#12 (.p12/.pfx). Imported files are copied into app storage.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
                modifier = Modifier.padding(top = 6.dp),
            )
            certMessage?.let {
                Text(it, color = Color(0xFF38BDF8), fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
            }
            FlowRow(
                modifier = Modifier.padding(top = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(onClick = { certPicker.launch(arrayOf("*/*")) }) {
                    Text("Import PEM / DER")
                }
                OutlinedButton(onClick = { p12Picker.launch(arrayOf("*/*")) }) {
                    Text("Import PKCS#12")
                }
                OutlinedButton(onClick = {
                    urlDialogError = null
                    showUrlDialog = true
                }) {
                    Text("Import from URL")
                }
                OutlinedButton(onClick = {
                    scope.launch {
                        val pem = withContext(Dispatchers.IO) { certStore.exportActiveCertPem() }
                        val cm = context.getSystemService(ClipboardManager::class.java)
                        cm.setPrimaryClip(ClipData.newPlainText("CarClock TLS Certificate PEM", pem))
                        certMessage = "Copied active certificate PEM to clipboard."
                    }
                }) {
                    Text("Copy Cert PEM")
                }
                if (certInfo.isCustom) {
                    TextButton(onClick = {
                        scope.launch {
                            certInfo = withContext(Dispatchers.IO) { certStore.clearCustom() }
                            certMessage = "Reverted to generated self-signed certificate."
                        }
                    }) {
                        Text("Reset")
                    }
                }
            }
        }

        // Protocol Log Card
        SectionCard(title = "Protocol Log") {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
            ) {
                TextButton(
                    enabled = logs.isNotEmpty(),
                    onClick = {
                        val cm = context.getSystemService(ClipboardManager::class.java)
                        cm.setPrimaryClip(ClipData.newPlainText("CarClock Auto Log", logs.joinToString("\n")))
                    },
                ) {
                    Text("Copy Log")
                }
                TextButton(onClick = { AppLog.clear() }) {
                    Text("Clear")
                }
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF060911), RoundedCornerShape(8.dp))
                    .padding(10.dp),
            ) {
                val text = if (logs.isEmpty()) "No events yet. Plug into USB or start the Head Unit Server."
                else logs.takeLast(30).joinToString("\n")
                Text(
                    text = text,
                    color = Color(0xFFCBD5E1),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace,
                    lineHeight = 15.sp,
                )
            }
        }
    }
}

@Composable
private fun SectionCard(
    title: String,
    content: @Composable () -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF121A2B)),
        shape = RoundedCornerShape(16.dp),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = title,
                color = Color(0xFF38BDF8),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(bottom = 8.dp),
            )
            content()
        }
    }
}
