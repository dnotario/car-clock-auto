package com.carclock.auto.ui

import android.Manifest
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.media.projection.MediaProjectionConfig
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
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.carclock.auto.AppLog
import com.carclock.auto.BuildConfig
import com.carclock.auto.audio.CarAudioOutputMode
import com.carclock.auto.audio.CarAudioRoutingPrefs
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.audio.adb.WirelessAdbAudioManager
import com.carclock.auto.audio.adb.WirelessAdbPairingService
import com.carclock.auto.cert.CertificateStore
import com.carclock.auto.cert.CertificateUrlImporter
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.CarMediaNotificationListener
import com.carclock.auto.media.SpotifyAppRemoteConfig
import com.carclock.auto.media.SpotifyRemoteBridge
import com.carclock.auto.media.SpotifyWebApi
import com.carclock.auto.messaging.CarContactsStore
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarPhoneCaller
import com.carclock.auto.messaging.CarSmsSender
import com.carclock.auto.nav.CarLocationProvider
import com.carclock.auto.nav.CarNavAssets
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.service.ProjectionService
import com.carclock.auto.speech.CarMicBridge
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import com.carclock.auto.transport.HeadUnitServer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Phone companion UI for managing the AAP head-unit server, TLS certificate, car speaker audio,
 * media apps & session access, SMS/WhatsApp ML Kit GenAI (Gemini Nano) voice messaging,
 * web apps / PWAs, live sensor status, and protocol logs.
 */
class MainActivity : ComponentActivity() {

    private lateinit var certStore: CertificateStore
    private val incomingSharedUrl = mutableStateOf<String?>(null)
    private val incomingSpotifyCallback = mutableStateOf<Uri?>(null)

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
                    incomingSpotifyCallback = incomingSpotifyCallback.value,
                    onConsumeSpotifyCallback = { incomingSpotifyCallback.value = null },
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
        val dataUri = intent?.data
        if (intent?.action == Intent.ACTION_VIEW &&
            SpotifyWebApi.isAuthCallbackUri(dataUri, SpotifyAppRemoteConfig.ensureLoaded(this).redirectUri)
        ) {
            incomingSpotifyCallback.value = dataUri
            intent.data = null
            AppLog.i("Received Spotify browser OAuth callback")
            return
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
    incomingSpotifyCallback: Uri?,
    onConsumeSpotifyCallback: () -> Unit,
    onOpenPreview: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val serviceState by ProjectionService.state.collectAsState()
    val mediaApps by CarMediaHub.mediaApps.collectAsState()
    val spotifyConfig by SpotifyAppRemoteConfig.config.collectAsState()
    val spotifyBridgeState by SpotifyRemoteBridge.state.collectAsState()
    val listenerConnected by CarMediaNotificationListener.connected.collectAsState()
    val unreadThreads by CarMessageStore.conversations.collectAsState()
    val contactsSyncState by CarContactsStore.state.collectAsState()
    val speechStatus by GeminiNanoSpeechEngine.status.collectAsState()
    val micSource by GeminiNanoSpeechEngine.micSource.collectAsState()
    val carMicDiag by CarMicBridge.diagnostics.collectAsState()
    val voiceConfig by CarVoiceAssistant.config.collectAsState()
    val assistantPhase by CarVoiceAssistant.phase.collectAsState()
    val webApps by WebAppStore.apps.collectAsState()
    val installedPwas by WebAppStore.installedPwas.collectAsState()
    val activeCarWebApp by WebAppStore.activeCarWebApp.collectAsState()
    val logs by AppLog.lines.collectAsState()
    var lanEnabled by remember { mutableStateOf(false) }
    var appSigningSha1 by remember { mutableStateOf<String?>(null) }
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
        appSigningSha1 = withContext(Dispatchers.IO) { SpotifyAppRemoteConfig.getAppSigningSha1(context) }
        withContext(Dispatchers.IO) {
            WebAppStore.ensureLoaded(context)
            WebAppStore.discoverInstalledPwas(context)
            SpotifyAppRemoteConfig.ensureLoaded(context)
            CarVoiceAssistant.ensureLoaded(context)
            GeminiNanoSpeechEngine.getMicSource(context)
        }
        CarMediaHub.refresh(context)
        GeminiNanoSpeechEngine.prepareAsync(context)
    }

    var recordAudioGranted by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED,
        )
    }
    var contactsGranted by remember { mutableStateOf(CarSmsSender.hasContactsPermission(context)) }
    var smsGranted by remember { mutableStateOf(CarSmsSender.hasSendSmsPermission(context)) }
    var callPhoneGranted by remember { mutableStateOf(CarPhoneCaller.hasCallPhonePermission(context)) }
    var btConnectGranted by remember {
        mutableStateOf(CarBluetoothMediaManager.hasBluetoothConnectPermission(context))
    }
    var locationGranted by remember {
        mutableStateOf(CarLocationProvider.hasLocationPermission(context))
    }
    remember(context) { CarNavHub.initPrefs(context) }
    var navDestinationInput by remember { mutableStateOf("") }
    var navStatusMessage by remember { mutableStateOf<String?>(null) }
    val latestGpsFix by CarNavHub.gpsFix.collectAsState()
    val navSourceUrl by CarNavHub.navSourceUrl.collectAsState()
    var customNavUrlInput by remember(navSourceUrl) { mutableStateOf(navSourceUrl.orEmpty()) }
    val btMediaStatus by CarBluetoothMediaManager.status.collectAsState()

    val locationPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { grants ->
        val granted = grants[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true ||
            CarLocationProvider.hasLocationPermission(context)
        locationGranted = granted
        if (granted) {
            ProjectionService.refreshLocationPermission(context)
        }
        AppLog.i(if (granted) "Navigation GPS location permission granted" else "Navigation GPS location permission denied")
    }

    val contactsSmsPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { grants ->
        contactsGranted = grants[Manifest.permission.READ_CONTACTS] == true || CarSmsSender.hasContactsPermission(context)
        smsGranted = grants[Manifest.permission.SEND_SMS] == true || CarSmsSender.hasSendSmsPermission(context)
        callPhoneGranted = grants[Manifest.permission.CALL_PHONE] == true || CarPhoneCaller.hasCallPhonePermission(context)
        AppLog.i("Voice communications permissions updated: contacts=$contactsGranted, sendSms=$smsGranted, callPhone=$callPhoneGranted")
        if (contactsGranted) {
            CarContactsStore.syncContactsAsync(context, force = true)
        }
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
            text = "Standalone Android Auto Protocol (AAP) app with Parked Clock, Drive3D Navigation, in-display Web Apps / PWAs, Android Media Hub & Spotify, and SMS/WhatsApp Gemini Nano voice messaging.",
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
                val driveLabel = if (ui.drivingRestricted) "DRIVING (Cielo)" else "PARKED (Cielo + Park Mode)"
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
                Text("Open Car UI / 3D Navigation Preview")
            }
        }

        // 3D Navigation (Default Car Tab) Card
        SectionCard(title = "3D Navigation (Default Car Tab)") {
            Text(
                "Opens directly on Drive3D Three.js maps (stays live while driving) with live phone GPS, Day/Night sync, Satellite Hybrid mode, and hands-free Car Mic + Gemini Nano voice destination search.",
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
                        CarNavHub.requestRecenterGps()
                        navStatusMessage = "Recentering Cielo map on live GPS"
                    },
                ) {
                    Text("Recenter GPS")
                }
            }
            if (navStatusMessage != null) {
                Spacer(Modifier.height(6.dp))
                Text(navStatusMessage!!, color = Color(0xFF38BDF8), fontSize = 12.sp)
            }

            Spacer(Modifier.height(12.dp))
            HorizontalDivider(color = Color(0xFF1E293B))
            Spacer(Modifier.height(10.dp))

            val activeSourceSummary = when (navSourceUrl) {
                null -> "Bundled in APK (offline • auto-synced from nav-web/)"
                CarNavAssets.LIVE_PAGES_URL -> "GitHub Pages (live standalone web)"
                CarNavAssets.LOCAL_DEV_URL -> "Local Vite Dev Server (127.0.0.1:5173)"
                else -> "Custom live URL: $navSourceUrl"
            }
            Text(
                "Drive3D Web Source",
                color = Color(0xFFE2E8F0),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
            )
            Text(
                activeSourceSummary,
                color = if (navSourceUrl == null) Color(0xFF4ADE80) else Color(0xFF38BDF8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                val isBundled = navSourceUrl == null
                val isPages = navSourceUrl == CarNavAssets.LIVE_PAGES_URL
                val isLocal = navSourceUrl == CarNavAssets.LOCAL_DEV_URL
                if (isBundled) {
                    Button(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, null)
                            navStatusMessage = "Using bundled APK Drive3D assets"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Bundled", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                } else {
                    OutlinedButton(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, null)
                            navStatusMessage = "Switched to bundled APK Drive3D assets"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Bundled", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
                if (isPages) {
                    Button(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, CarNavAssets.LIVE_PAGES_URL)
                            navStatusMessage = "Reloading GitHub Pages Drive3D"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("GH Pages", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                } else {
                    OutlinedButton(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, CarNavAssets.LIVE_PAGES_URL)
                            navStatusMessage = "Switched to live GitHub Pages Drive3D"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("GH Pages", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
                if (isLocal) {
                    Button(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, CarNavAssets.LOCAL_DEV_URL)
                            navStatusMessage = "Reloading local Vite dev server"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Vite Dev", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                } else {
                    OutlinedButton(
                        onClick = {
                            CarNavHub.setNavSourceUrl(context, CarNavAssets.LOCAL_DEV_URL)
                            navStatusMessage = "Switched to local Vite (run: adb reverse tcp:5173 tcp:5173)"
                        },
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Vite Dev", fontSize = 12.sp, maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                OutlinedTextField(
                    value = customNavUrlInput,
                    onValueChange = { customNavUrlInput = it },
                    label = { Text("Custom Drive3D URL (blank = Bundled)") },
                    placeholder = { Text("http://127.0.0.1:5173/ or https://…") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
                OutlinedButton(
                    onClick = {
                        val ok = CarNavHub.setNavSourceUrl(context, customNavUrlInput)
                        navStatusMessage = if (ok) {
                            if (customNavUrlInput.isBlank()) {
                                "Reverted to bundled APK assets"
                            } else {
                                "Loaded live URL: ${CarNavHub.navSourceUrl.value}"
                            }
                        } else {
                            "Invalid URL — use http:// or https://"
                        }
                    },
                ) {
                    Text("Use")
                }
            }
            if (navSourceUrl != null) {
                Spacer(Modifier.height(6.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        if (navSourceUrl == CarNavAssets.LOCAL_DEV_URL) {
                            "Tip: adb reverse tcp:5173 tcp:5173 && cd nav-web && npm run dev"
                        } else {
                            "Live web mode active (Chrome DevTools enabled)"
                        },
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                        modifier = Modifier.weight(1f),
                    )
                    Spacer(Modifier.width(8.dp))
                    OutlinedButton(
                        onClick = {
                            CarNavHub.requestNavReload()
                            navStatusMessage = "Reloading Drive3D map…"
                        },
                    ) {
                        Text("Reload", fontSize = 12.sp)
                    }
                }
            }
        }

        // Unified LLM Voice Assistant + SMS & WhatsApp Card
        SectionCard(title = "Voice Assistant (LLM — Navigate, Messages & Music)") {
            Text(
                "Tap the car mic button or press your steering-wheel voice button to navigate, reply to WhatsApp/SMS, start new SMS messages, or play music on Spotify / active media apps. Routes transcripts through on-device Gemini Nano (Android AICore), optional Cloud Gemini API, and an offline local fallback.",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(8.dp))

            val speechColor = when (speechStatus.phase) {
                GeminiNanoSpeechEngine.EnginePhase.READY -> Color(0xFF4ADE80)
                GeminiNanoSpeechEngine.EnginePhase.PREPARING,
                GeminiNanoSpeechEngine.EnginePhase.UNCHECKED,
                -> Color(0xFF38BDF8)
                GeminiNanoSpeechEngine.EnginePhase.UNAVAILABLE -> Color(0xFFFBBF24)
                GeminiNanoSpeechEngine.EnginePhase.ERROR -> Color(0xFFF87171)
            }
            Text(
                text = "Speech Engine: ${speechStatus.detail}",
                color = speechColor,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
            )
            Text(
                text = "Active LLM Router: ${CarVoiceAssistant.resolveActiveBackendLabel(context)}",
                color = Color(0xFF38BDF8),
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(top = 2.dp),
            )
            if (speechStatus.diagnostic.isNotBlank()) {
                Text(
                    text = speechStatus.diagnostic,
                    color = Color(0xFF94A3B8),
                    fontSize = 11.sp,
                    modifier = Modifier.padding(top = 2.dp),
                )
            }
            if (speechStatus.phase == GeminiNanoSpeechEngine.EnginePhase.PREPARING) {
                Spacer(Modifier.height(6.dp))
                LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
            }
            Text(
                text = "Active SMS / WhatsApp threads: ${unreadThreads.size} (uses Notification Access below)",
                color = Color(0xFFCBD5E1),
                fontSize = 12.sp,
                modifier = Modifier.padding(top = 4.dp),
            )

            // Contacts + Send SMS + Phone Call permissions for voice messaging & calling
            Spacer(Modifier.height(8.dp))
            val allCommGranted = contactsGranted && smsGranted && callPhoneGranted
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        "Voice Messaging & Calls (Contacts + SMS + Phone)",
                        color = Color(0xFFF8FAFC),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    Text(
                        text = when {
                            allCommGranted -> "Granted — say \"Call Mom\" or \"Text Alex I'm 5 minutes away\" (always confirms first)."
                            else -> "Needed to match contacts with the LLM, start new SMS messages, and place hands-free phone calls."
                        },
                        color = if (allCommGranted) Color(0xFF4ADE80) else Color(0xFF94A3B8),
                        fontSize = 11.sp,
                    )
                }
                if (!allCommGranted) {
                    OutlinedButton(
                        onClick = {
                            contactsSmsPermissionLauncher.launch(
                                arrayOf(
                                    Manifest.permission.READ_CONTACTS,
                                    Manifest.permission.SEND_SMS,
                                    Manifest.permission.CALL_PHONE,
                                ),
                            )
                        },
                    ) {
                        Text("Grant", fontSize = 12.sp)
                    }
                }
            }

            // Downloaded & cached contacts directory for LLM matching
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        "Contacts Index for LLM Matching",
                        color = Color(0xFFF8FAFC),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    val syncSummary = when {
                        contactsSyncState.syncing -> "Downloading contacts & nicknames…"
                        contactsSyncState.contacts.isNotEmpty() ->
                            "Synced ${contactsSyncState.contacts.size} contacts (${contactsSyncState.totalPhoneNumbers} numbers) for LLM & phonetic matching."
                        contactsSyncState.lastError != null -> "Sync error: ${contactsSyncState.lastError}"
                        contactsGranted -> "Not synced yet — tap Sync to download contacts locally."
                        else -> "Grant Contacts permission above to download contacts for LLM matching."
                    }
                    Text(
                        text = syncSummary,
                        color = when {
                            contactsSyncState.contacts.isNotEmpty() -> Color(0xFF4ADE80)
                            contactsSyncState.lastError != null -> Color(0xFFFBBF24)
                            else -> Color(0xFF94A3B8)
                        },
                        fontSize = 11.sp,
                    )
                }
                OutlinedButton(
                    enabled = !contactsSyncState.syncing,
                    onClick = {
                        if (!contactsGranted) {
                            contactsSmsPermissionLauncher.launch(
                                arrayOf(
                                    Manifest.permission.READ_CONTACTS,
                                    Manifest.permission.SEND_SMS,
                                    Manifest.permission.CALL_PHONE,
                                ),
                            )
                        } else {
                            CarContactsStore.syncContactsAsync(context, force = true)
                        }
                    },
                ) {
                    Text(if (contactsSyncState.syncing) "Syncing…" else "Sync Contacts", fontSize = 12.sp)
                }
            }

            // Microphone Input Source (Auto Car->Phone / Phone Mic / Car Mic) + Diagnostics
            Spacer(Modifier.height(10.dp))
            Text(
                "Microphone Input Source",
                color = Color(0xFFF8FAFC),
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
            )
            Text(
                micSource.description,
                color = Color(0xFF94A3B8),
                fontSize = 11.sp,
                modifier = Modifier.padding(bottom = 4.dp),
            )
            Text(
                text = if (carMicDiag.attached) {
                    "Car Mic: ${carMicDiag.lastSummary}"
                } else {
                    "Car Mic: Not connected (will use Phone Mic)"
                },
                color = when {
                    !carMicDiag.attached -> Color(0xFF94A3B8)
                    carMicDiag.lastHealthy -> Color(0xFF4ADE80)
                    else -> Color(0xFFFBBF24)
                },
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(bottom = 6.dp),
            )
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (sourceOption in GeminiNanoSpeechEngine.MicSourcePreference.entries) {
                    val selected = micSource == sourceOption
                    if (selected) {
                        Button(
                            onClick = { GeminiNanoSpeechEngine.setMicSource(context, sourceOption) },
                        ) {
                            Text(sourceOption.label, fontSize = 12.sp)
                        }
                    } else {
                        OutlinedButton(
                            onClick = {
                                GeminiNanoSpeechEngine.setMicSource(context, sourceOption)
                                if (sourceOption != GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY && !recordAudioGranted) {
                                    audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                                }
                            },
                        ) {
                            Text(sourceOption.label, fontSize = 12.sp)
                        }
                    }
                }
                if (serviceState.connected) {
                    OutlinedButton(
                        enabled = !carMicDiag.testing,
                        onClick = { ProjectionService.testCarMic(context) },
                    ) {
                        Text(if (carMicDiag.testing) "Testing Car Mic…" else "Test Car Mic", fontSize = 12.sp)
                    }
                }
                if (!recordAudioGranted && micSource != GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY) {
                    OutlinedButton(
                        onClick = { audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO) },
                    ) {
                        Text("Grant Phone Mic", fontSize = 12.sp)
                    }
                }
            }

            // LLM Backend Routing Mode
            Spacer(Modifier.height(10.dp))
            Text(
                "LLM Routing Mode",
                color = Color(0xFFF8FAFC),
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
            )
            Text(
                voiceConfig.backendMode.description,
                color = Color(0xFF94A3B8),
                fontSize = 11.sp,
                modifier = Modifier.padding(bottom = 6.dp),
            )
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (mode in CarVoiceAssistant.LlmBackendMode.entries) {
                    val selected = voiceConfig.backendMode == mode
                    if (selected) {
                        Button(
                            onClick = { CarVoiceAssistant.updateConfig(context, backendMode = mode) },
                        ) {
                            Text(mode.label, fontSize = 12.sp)
                        }
                    } else {
                        OutlinedButton(
                            onClick = { CarVoiceAssistant.updateConfig(context, backendMode = mode) },
                        ) {
                            Text(mode.label, fontSize = 12.sp)
                        }
                    }
                }
            }

            // Optional Cloud Gemini API settings
            var apiKeyInput by remember(voiceConfig.cloudApiKey) { mutableStateOf(voiceConfig.cloudApiKey) }
            var modelInput by remember(voiceConfig.cloudModel) { mutableStateOf(voiceConfig.cloudModel) }
            var showApiKey by remember { mutableStateOf(false) }
            var llmConfigFeedback by remember { mutableStateOf<String?>(null) }

            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = apiKeyInput,
                onValueChange = { apiKeyInput = it },
                label = { Text("Optional Cloud Gemini API Key (for non-AICore phones)") },
                singleLine = true,
                visualTransformation = if (showApiKey) VisualTransformation.None else PasswordVisualTransformation(),
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(6.dp))
            OutlinedTextField(
                value = modelInput,
                onValueChange = { modelInput = it },
                label = { Text("Cloud Gemini Model") },
                placeholder = { Text(CarVoiceAssistant.DEFAULT_CLOUD_MODEL) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(6.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Button(
                    onClick = {
                        CarVoiceAssistant.updateConfig(
                            context = context,
                            cloudApiKey = apiKeyInput,
                            cloudModel = modelInput,
                        )
                        llmConfigFeedback = if (apiKeyInput.isBlank()) {
                            "Cleared Cloud Gemini API key (using Gemini Nano + local parser)."
                        } else {
                            "Saved Cloud Gemini settings (${modelInput.trim().ifEmpty { CarVoiceAssistant.DEFAULT_CLOUD_MODEL }})."
                        }
                    },
                ) {
                    Text("Save Cloud LLM", fontSize = 12.sp)
                }
                OutlinedButton(onClick = { showApiKey = !showApiKey }) {
                    Text(if (showApiKey) "Hide Key" else "Show Key", fontSize = 12.sp)
                }
                if (voiceConfig.hasCloudApiKey) {
                    OutlinedButton(
                        onClick = {
                            apiKeyInput = ""
                            CarVoiceAssistant.updateConfig(context = context, cloudApiKey = "")
                            llmConfigFeedback = "Removed Cloud Gemini API key."
                        },
                    ) {
                        Text("Clear Key", fontSize = 12.sp)
                    }
                }
            }
            llmConfigFeedback?.let {
                Text(it, color = Color(0xFF4ADE80), fontSize = 11.sp, modifier = Modifier.padding(top = 4.dp))
            }

            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        "Read message confirmations aloud",
                        color = Color(0xFFF8FAFC),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    Text(
                        "Speaks recipient & message text over car audio before you tap Send.",
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                    )
                }
                Switch(
                    checked = voiceConfig.speakConfirmations,
                    onCheckedChange = { enabled ->
                        CarVoiceAssistant.updateConfig(context, speakConfirmations = enabled)
                    },
                )
            }

            Spacer(Modifier.height(6.dp))
            var cleanupEnabled by remember { mutableStateOf(GeminiNanoSpeechEngine.isCleanupEnabled(context)) }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        "Polish direct replies with Gemini Nano",
                        color = Color(0xFFF8FAFC),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    Text(
                        text = if (speechStatus.cleanupAvailable) {
                            "Removes filler words (\"um\", \"uh\") and cleans up punctuation locally on-device."
                        } else {
                            "Enabled — will run automatically whenever Gemini Nano Prompt API is available on AICore."
                        },
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                    )
                }
                Switch(
                    checked = cleanupEnabled,
                    onCheckedChange = { enabled ->
                        cleanupEnabled = enabled
                        GeminiNanoSpeechEngine.setCleanupEnabled(context, enabled)
                    },
                )
            }

            // Live Voice Assistant Tester (speak or type)
            Spacer(Modifier.height(8.dp))
            var testCommandInput by remember { mutableStateOf("") }
            OutlinedTextField(
                value = testCommandInput,
                onValueChange = { testCommandInput = it },
                label = { Text("Test command (e.g. \"Call Mom\", \"Text Jon on my way\", \"Play Daft Punk\")") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )

            val assistantStatusSummary = when (val p = assistantPhase) {
                CarVoiceAssistant.AssistantPhase.Idle -> null
                is CarVoiceAssistant.AssistantPhase.Listening ->
                    if (p.liveText.isNotBlank()) "Listening (${p.sourceLabel}): \"${p.liveText}\"" else "Listening (${p.sourceLabel} • ${p.modeLabel})…"
                is CarVoiceAssistant.AssistantPhase.Thinking ->
                    "Routing \"${p.transcript}\" via ${p.backendLabel}…"
                is CarVoiceAssistant.AssistantPhase.ConfirmMessage ->
                    "Confirm ${p.channelLabel} to ${p.recipientName} (${p.recipientDetail}): \"${p.messageBody}\""
                is CarVoiceAssistant.AssistantPhase.ConfirmCall ->
                    "Confirm Call to ${p.recipientName} (${p.recipientDetail.ifBlank { p.phoneNumber }})"
                is CarVoiceAssistant.AssistantPhase.Completed ->
                    "${p.title} (${p.subtitle})"
                is CarVoiceAssistant.AssistantPhase.Error ->
                    "Voice error: ${p.message}"
            }
            assistantStatusSummary?.let {
                Text(
                    text = it,
                    color = if (assistantPhase is CarVoiceAssistant.AssistantPhase.Error) Color(0xFFFBBF24) else Color(0xFF4ADE80),
                    fontSize = 12.sp,
                    modifier = Modifier.padding(top = 6.dp),
                )
            }
            when (val p = assistantPhase) {
                is CarVoiceAssistant.AssistantPhase.ConfirmMessage -> {
                    Spacer(Modifier.height(6.dp))
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { CarVoiceAssistant.confirmPendingAction(context) }) {
                            Text("Send Message")
                        }
                        if (p.alternates.isNotEmpty()) {
                            OutlinedButton(onClick = { CarVoiceAssistant.cyclePendingRecipient(context) }) {
                                Text("Switch Contact")
                            }
                        }
                        OutlinedButton(onClick = { CarVoiceAssistant.cancel() }) {
                            Text("Cancel")
                        }
                    }
                }
                is CarVoiceAssistant.AssistantPhase.ConfirmCall -> {
                    Spacer(Modifier.height(6.dp))
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { CarVoiceAssistant.confirmPendingAction(context) }) {
                            Text("Place Call")
                        }
                        if (p.alternates.isNotEmpty()) {
                            OutlinedButton(onClick = { CarVoiceAssistant.cyclePendingRecipient(context) }) {
                                Text("Switch Contact")
                            }
                        }
                        OutlinedButton(onClick = { CarVoiceAssistant.cancel() }) {
                            Text("Cancel")
                        }
                    }
                }
                else -> Unit
            }

            Spacer(Modifier.height(8.dp))
            val assistantListening = assistantPhase is CarVoiceAssistant.AssistantPhase.Listening
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Button(
                    enabled = speechStatus.phase != GeminiNanoSpeechEngine.EnginePhase.PREPARING,
                    onClick = { GeminiNanoSpeechEngine.prepareAsync(context, forceDownload = true) },
                ) {
                    Text(
                        if (speechStatus.phase == GeminiNanoSpeechEngine.EnginePhase.READY) {
                            "Refresh AICore"
                        } else {
                            "Prepare Gemini Nano"
                        },
                    )
                }
                OutlinedButton(
                    enabled = speechStatus.phase == GeminiNanoSpeechEngine.EnginePhase.READY || assistantListening,
                    onClick = {
                        if (assistantListening) {
                            CarVoiceAssistant.finishListening()
                        } else {
                            if (!recordAudioGranted &&
                                (micSource != GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY || !carMicDiag.attached)
                            ) {
                                audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                                return@OutlinedButton
                            }
                            CarVoiceAssistant.startListening(context)
                        }
                    },
                ) {
                    Text(if (assistantListening) "Stop & Run" else "Speak Command")
                }
                OutlinedButton(
                    enabled = testCommandInput.isNotBlank(),
                    onClick = {
                        CarVoiceAssistant.processTranscript(context, testCommandInput)
                    },
                ) {
                    Text("Run Typed Command")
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
                        try { context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) } catch (_: Throwable) {}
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
                    val isSpotify = SpotifyAppRemoteConfig.isSpotifyPackage(app.packageName)
                    val caps = listOfNotNull(
                        when {
                            isSpotify && spotifyConfig.isConfigured -> "Spotify SDK"
                            isSpotify -> "Setup SDK"
                            app.canBrowse -> "Browse"
                            else -> null
                        },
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
                        text = "…and ${mediaApps.size - 8} more in Cielo Media",
                        color = Color(0xFF94A3B8),
                        fontSize = 12.sp,
                    )
                }
            }
        }

        // Spotify Library Browse Setup Card (Browser PKCE Web API + optional App Remote SDK)
        SectionCard(title = "Spotify Browse (Web API + App Remote)") {
            var clientIdInput by remember(spotifyConfig.clientId) { mutableStateOf(spotifyConfig.clientId) }
            var redirectUriInput by remember(spotifyConfig.redirectUri) { mutableStateOf(spotifyConfig.redirectUri) }
            var spotifyFeedback by remember { mutableStateOf<String?>(null) }
            var spotifyBusy by remember { mutableStateOf(false) }
            val copyToClipboard: (String, String) -> Unit = { label, value ->
                val cm = context.getSystemService(ClipboardManager::class.java)
                cm?.setPrimaryClip(ClipData.newPlainText(label, value))
                spotifyFeedback = "Copied $label to clipboard."
            }

            LaunchedEffect(incomingSpotifyCallback) {
                val callbackUri = incomingSpotifyCallback ?: return@LaunchedEffect
                onConsumeSpotifyCallback()
                spotifyBusy = true
                spotifyFeedback = "Completing Spotify sign-in…"
                SpotifyWebApi.handleAuthCallback(context, callbackUri) { result ->
                    spotifyBusy = false
                    SpotifyRemoteBridge.refreshStatus(context)
                    spotifyFeedback = result.message
                    if (result.success && SpotifyRemoteBridge.isSpotifyInstalled(context)) {
                        // Also try connecting App Remote silently for instant local playback if Spotify allows it.
                        SpotifyRemoteBridge.connect(
                            context = context,
                            showAuthView = false,
                            onConnected = { SpotifyRemoteBridge.refreshStatus(context) },
                            onFailure = { _, _ -> SpotifyRemoteBridge.refreshStatus(context) },
                        )
                    }
                }
            }

            fun launchBrowserSpotifyLogin(cfg: SpotifyAppRemoteConfig.Config) {
                val activity = context as? Activity
                if (activity == null) {
                    spotifyFeedback = "Cannot launch Spotify login outside MainActivity."
                    return
                }
                SpotifyWebApi.launchBrowserLogin(
                    activity = activity,
                    clientId = cfg.clientId,
                    redirectUri = cfg.redirectUri,
                ).onSuccess {
                    spotifyFeedback = "Opened Spotify sign-in in your browser — approve access to return here."
                }.onFailure { e ->
                    spotifyFeedback = e.message ?: "Could not open Spotify browser login"
                }
            }

            Text(
                "Sign in directly in your browser using your Spotify Developer Dashboard Client ID to browse playlists, Liked Songs, Recently Played, albums, podcasts, Up Next Queue, and Voice/Keyboard Search on the car screen — plus 1-tap Like, Go to Episodes/Album, and ±15s/speed podcast controls. Upgrading from an earlier build? Tap Re-Sign In once so Spotify grants the Like/Save permission (user-library-modify).",
                color = Color(0xFF94A3B8),
                fontSize = 12.sp,
            )
            Spacer(Modifier.height(8.dp))

            val statusColor = when {
                spotifyBridgeState.webSignedIn || spotifyBridgeState.connected -> Color(0xFF4ADE80)
                spotifyBridgeState.authorized && spotifyConfig.isConfigured -> Color(0xFF38BDF8)
                spotifyBridgeState.lastError != null -> Color(0xFFF87171)
                else -> Color(0xFFFBBF24)
            }
            Text(
                text = "Status: ${spotifyBridgeState.statusText}",
                color = statusColor,
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
            )

            Spacer(Modifier.height(10.dp))
            Text(
                text = "Spotify Developer Dashboard Values (developer.spotify.com/dashboard):",
                color = Color(0xFFCBD5E1),
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
            )
            Spacer(Modifier.height(4.dp))

            val sha1 = appSigningSha1 ?: "Computing…"
            val effectiveRedirect = SpotifyAppRemoteConfig.normalizeRedirectUri(redirectUriInput)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF0B1120), RoundedCornerShape(8.dp))
                    .padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                        Text("Redirect URI (Required)", color = Color(0xFF94A3B8), fontSize = 11.sp)
                        Text(
                            effectiveRedirect,
                            color = Color(0xFFE2E8F0),
                            fontSize = 12.sp,
                            fontFamily = FontFamily.Monospace,
                        )
                    }
                    TextButton(onClick = { copyToClipboard("Redirect URI", effectiveRedirect) }) {
                        Text("Copy")
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                        Text("Android Package Name (Optional App Remote)", color = Color(0xFF94A3B8), fontSize = 11.sp)
                        Text(
                            context.packageName,
                            color = Color(0xFFE2E8F0),
                            fontSize = 12.sp,
                            fontFamily = FontFamily.Monospace,
                        )
                    }
                    TextButton(onClick = { copyToClipboard("Package Name", context.packageName) }) {
                        Text("Copy")
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                        Text("SHA-1 Fingerprint (Optional App Remote)", color = Color(0xFF94A3B8), fontSize = 11.sp)
                        Text(
                            sha1,
                            color = Color(0xFFE2E8F0),
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                        )
                    }
                    TextButton(
                        enabled = appSigningSha1 != null,
                        onClick = { appSigningSha1?.let { copyToClipboard("SHA-1 Fingerprint", it) } },
                    ) {
                        Text("Copy")
                    }
                }
            }

            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = clientIdInput,
                onValueChange = { clientIdInput = it },
                label = { Text("Spotify Client ID") },
                placeholder = { Text("e.g. 0123456789abcdef0123456789abcdef") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = redirectUriInput,
                onValueChange = { redirectUriInput = it },
                label = { Text("Redirect URI") },
                placeholder = { Text(SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(10.dp))

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Button(
                    enabled = !spotifyBusy,
                    onClick = {
                        val saved = runCatching {
                            SpotifyAppRemoteConfig.save(context, clientIdInput, redirectUriInput)
                        }
                        val cfg = saved.getOrNull()
                        if (cfg == null) {
                            spotifyFeedback = saved.exceptionOrNull()?.message ?: "Enter a valid Spotify Client ID first"
                            return@Button
                        }
                        SpotifyRemoteBridge.refreshStatus(context)
                        launchBrowserSpotifyLogin(cfg)
                    },
                ) {
                    Text(
                        when {
                            spotifyBusy -> "Signing in…"
                            spotifyConfig.hasWebSession -> "Re-Sign In with Spotify (Browser)"
                            else -> "Sign In with Spotify (Browser)"
                        },
                    )
                }

                if (spotifyConfig.hasWebSession) {
                    OutlinedButton(
                        enabled = !spotifyBusy,
                        onClick = {
                            spotifyBusy = true
                            spotifyFeedback = "Checking Spotify library…"
                            SpotifyWebApi.verifySession(context) { result ->
                                spotifyBusy = false
                                SpotifyRemoteBridge.refreshStatus(context)
                                spotifyFeedback = result.message
                            }
                        },
                    ) {
                        Text("Test Library")
                    }
                } else {
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                SpotifyAppRemoteConfig.save(context, clientIdInput, redirectUriInput)
                            }.onSuccess {
                                SpotifyRemoteBridge.refreshStatus(context)
                                spotifyFeedback = "Saved Spotify credentials. Tap 'Sign In with Spotify (Browser)' to authorize."
                                AppLog.i("Saved Spotify Client ID")
                            }.onFailure { e ->
                                spotifyFeedback = e.message ?: "Invalid Spotify credentials"
                            }
                        },
                    ) {
                        Text("Save")
                    }
                }

                if (spotifyConfig.hasWebSession || spotifyBridgeState.connected) {
                    OutlinedButton(
                        onClick = {
                            SpotifyRemoteBridge.disconnect(context)
                            SpotifyAppRemoteConfig.clearWebTokens(context)
                            SpotifyRemoteBridge.refreshStatus(context)
                            spotifyFeedback = "Signed out of Spotify (Client ID kept)."
                        },
                    ) {
                        Text("Sign Out")
                    }
                }

                if (spotifyConfig.isConfigured) {
                    TextButton(
                        onClick = {
                            SpotifyRemoteBridge.disconnect(context)
                            SpotifyAppRemoteConfig.clear(context)
                            SpotifyRemoteBridge.refreshStatus(context)
                            clientIdInput = ""
                            redirectUriInput = SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI
                            spotifyFeedback = "Cleared saved Spotify credentials."
                        },
                    ) {
                        Text("Clear")
                    }
                }
            }

            spotifyFeedback?.let { msg ->
                Spacer(Modifier.height(8.dp))
                Text(
                    text = msg,
                    color = if (msg.startsWith("Authorized") || msg.startsWith("Saved") || msg.startsWith("Copied")) {
                        Color(0xFF4ADE80)
                    } else {
                        Color(0xFFFBBF24)
                    },
                    fontSize = 12.sp,
                )
            }
        }

        // Car Audio Card (All-App USB REMOTE_SUBMIX, standard USB AAP, or Bluetooth A2DP)
        SectionCard(title = "Car Audio (Play Through Car Speakers)") {
            remember(context) { CarAudioRoutingPrefs.getOutputMode(context) }
            val audioOutputMode by CarAudioRoutingPrefs.outputMode.collectAsState()
            val wirelessAdbState by WirelessAdbAudioManager.state.collectAsState()
            LaunchedEffect(Unit) {
                WirelessAdbAudioManager.refreshStatus(context)
            }

            Text(
                text = "Audio Output Mode",
                color = Color(0xFFF8FAFC),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
            )
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (option in CarAudioOutputMode.entries) {
                    val selected = audioOutputMode == option
                    val buttonText = when (option) {
                        CarAudioOutputMode.USB_ALL_APPS -> "All Apps (USB)"
                        CarAudioOutputMode.USB_AAP -> "USB Audio"
                        CarAudioOutputMode.BLUETOOTH -> "Bluetooth"
                    }
                    if (selected) {
                        Button(
                            onClick = {
                                CarAudioRoutingPrefs.setOutputMode(context, option)
                                ProjectionService.refreshAudioOutputMode(context)
                                if (option == CarAudioOutputMode.USB_ALL_APPS) {
                                    WirelessAdbAudioManager.refreshStatus(context)
                                }
                            },
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(buttonText, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    } else {
                        OutlinedButton(
                            onClick = {
                                CarAudioRoutingPrefs.setOutputMode(context, option)
                                ProjectionService.refreshAudioOutputMode(context)
                                if (option == CarAudioOutputMode.USB_ALL_APPS) {
                                    WirelessAdbAudioManager.refreshStatus(context)
                                }
                            },
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(buttonText, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }

            Spacer(Modifier.height(8.dp))
            when (audioOutputMode) {
                CarAudioOutputMode.USB_ALL_APPS -> {
                    var showManualAdb by remember { mutableStateOf(false) }
                    var manualPairPort by remember { mutableStateOf("") }
                    var manualPairCode by remember { mutableStateOf("") }
                    var manualConnectPort by remember { mutableStateOf("") }
                    var adbFeedback by remember { mutableStateOf<String?>(null) }

                    Text(
                        "Captures ALL phone audio (Spotify, podcasts, YouTube, navigation TTS) over USB Android Auto using Android's built-in Wireless Debugging — no root, no Shizuku, no Media Capture popup, and automatically keeps your phone speaker silent while connected.",
                        color = Color(0xFF94A3B8),
                        fontSize = 12.sp,
                    )
                    Spacer(Modifier.height(8.dp))

                    Text(
                        text = if (wirelessAdbState.helperRunning) {
                            "Helper Status: Running — ready for Spotify & all apps"
                        } else {
                            "Helper Status: ${wirelessAdbState.statusMessage}"
                        },
                        color = if (wirelessAdbState.helperRunning) Color(0xFF4ADE80) else Color(0xFFFBBF24),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    if (serviceState.connected) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Car Audio: ${serviceState.audioStatus}",
                            color = Color(0xFFCBD5E1),
                            fontSize = 12.sp,
                        )
                    }
                    Spacer(Modifier.height(8.dp))

                    if (!wirelessAdbState.helperRunning) {
                        if (!wirelessAdbState.paired) {
                            Button(
                                onClick = {
                                    WirelessAdbPairingService.startPairing(context)
                                    adbFeedback = "Opened Developer Options — tap Wireless debugging → Pair device with pairing code, then enter the 6-digit code in the notification."
                                    try {
                                        context.startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
                                    } catch (_: Throwable) {
                                        try { context.startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: Throwable) {}
                                    }
                                },
                                enabled = !wirelessAdbState.busy,
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text("1. Pair Wireless Debugging (Opens Settings)")
                            }
                            Spacer(Modifier.height(6.dp))
                        }

                        Button(
                            onClick = {
                                adbFeedback = null
                                WirelessAdbAudioManager.startHelperAsync(context) { res ->
                                    adbFeedback = res.getOrElse { it.message ?: "Could not start helper" }
                                }
                            },
                            enabled = !wirelessAdbState.busy,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text(
                                if (wirelessAdbState.busy) {
                                    "Starting All-App Audio Helper…"
                                } else if (wirelessAdbState.paired) {
                                    "Start All-App Audio Helper (Requires Wi-Fi once per reboot)"
                                } else {
                                    "2. Already Paired? Start Helper Now"
                                },
                            )
                        }
                    } else {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            OutlinedButton(
                                onClick = { WirelessAdbAudioManager.refreshStatus(context) },
                                modifier = Modifier.weight(1f),
                            ) {
                                Text("Refresh Status")
                            }
                            OutlinedButton(
                                onClick = {
                                    WirelessAdbAudioManager.stopHelperAsync(context)
                                    adbFeedback = "Stopped All-App Audio helper."
                                },
                                modifier = Modifier.weight(1f),
                            ) {
                                Text("Stop Helper")
                            }
                        }
                    }

                    if (wirelessAdbState.paired && !wirelessAdbState.helperRunning) {
                        Spacer(Modifier.height(6.dp))
                        OutlinedButton(
                            onClick = {
                                WirelessAdbPairingService.startPairing(context)
                                adbFeedback = "Opened Developer Options — tap Wireless debugging → Pair device with pairing code."
                                try {
                                    context.startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
                                } catch (_: Throwable) {
                                    try { context.startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: Throwable) {}
                                }
                            },
                            enabled = !wirelessAdbState.busy,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Re-Pair Wireless Debugging")
                        }
                    }

                    if (serviceState.connected) {
                        Spacer(Modifier.height(6.dp))
                        OutlinedButton(
                            onClick = { ProjectionService.playTestCarAudio(context) },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Test Car Speakers (Direct USB Chime)")
                        }
                    }

                    Spacer(Modifier.height(8.dp))
                    var stopCarBtMediaAllApps by remember { mutableStateOf(CarBluetoothMediaManager.isStopBtMediaEnabled(context)) }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f).padding(end = 8.dp)) {
                            Text("Stop car Bluetooth media while projecting", color = Color(0xFFF8FAFC), fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Text(
                                "Recommended so Spotify routes into All-App USB capture instead of Bluetooth A2DP (keeps Bluetooth calls on).",
                                color = Color(0xFF94A3B8),
                                fontSize = 11.sp,
                            )
                        }
                        Switch(
                            checked = stopCarBtMediaAllApps,
                            onCheckedChange = { enabled ->
                                stopCarBtMediaAllApps = enabled
                                CarBluetoothMediaManager.setStopBtMediaEnabled(context, enabled)
                                ProjectionService.refreshPhoneMutePolicy(context)
                            },
                        )
                    }

                    if (stopCarBtMediaAllApps && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !btConnectGranted) {
                        Spacer(Modifier.height(6.dp))
                        Button(
                            onClick = { bluetoothPermissionLauncher.launch(Manifest.permission.BLUETOOTH_CONNECT) },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Grant Nearby Devices Permission (Stop Car BT Media)")
                        }
                    }

                    Spacer(Modifier.height(6.dp))
                    TextButton(
                        onClick = { showManualAdb = !showManualAdb },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(if (showManualAdb) "Hide Manual Port / PC ADB Fallback" else "Manual Port / PC ADB Fallback")
                    }

                    if (showManualAdb) {
                        Text(
                            "If auto-discovery is blocked on your Wi-Fi, open Wireless debugging in split-screen and enter the port + 6-digit code below, or run the 1-line PC ADB command:",
                            color = Color(0xFF94A3B8),
                            fontSize = 11.sp,
                        )
                        Spacer(Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            OutlinedTextField(
                                value = manualPairPort,
                                onValueChange = { manualPairPort = it.filter(Char::isDigit).take(5) },
                                label = { Text("Pair Port") },
                                singleLine = true,
                                modifier = Modifier.weight(1f),
                            )
                            OutlinedTextField(
                                value = manualPairCode,
                                onValueChange = { manualPairCode = it.filter(Char::isDigit).take(6) },
                                label = { Text("6-Digit Code") },
                                singleLine = true,
                                modifier = Modifier.weight(1f),
                            )
                        }
                        Spacer(Modifier.height(6.dp))
                        OutlinedButton(
                            onClick = {
                                val p = manualPairPort.toIntOrNull()
                                if (p == null || manualPairCode.length != 6) {
                                    adbFeedback = "Enter both the pairing port and 6-digit code."
                                } else {
                                    adbFeedback = null
                                    WirelessAdbAudioManager.pairAndStartAsync(context, "127.0.0.1", p, manualPairCode) { res ->
                                        adbFeedback = res.getOrElse { it.message ?: "Manual pairing failed" }
                                    }
                                }
                            },
                            enabled = !wirelessAdbState.busy,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Pair & Start Manually")
                        }

                        Spacer(Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            OutlinedTextField(
                                value = manualConnectPort,
                                onValueChange = { manualConnectPort = it.filter(Char::isDigit).take(5) },
                                label = { Text("Connect Port") },
                                singleLine = true,
                                modifier = Modifier.weight(1f),
                            )
                            OutlinedButton(
                                onClick = {
                                    val p = manualConnectPort.toIntOrNull()
                                    if (p == null) {
                                        adbFeedback = "Enter the Wireless debugging port number."
                                    } else {
                                        adbFeedback = null
                                        WirelessAdbAudioManager.startHelperAsync(context, "127.0.0.1", p) { res ->
                                            adbFeedback = res.getOrElse { it.message ?: "Connect failed" }
                                        }
                                    }
                                },
                                enabled = !wirelessAdbState.busy,
                            ) {
                                Text("Start")
                            }
                        }

                        Spacer(Modifier.height(6.dp))
                        OutlinedButton(
                            onClick = {
                                val cmd = WirelessAdbAudioManager.buildManualPcCommand(context)
                                val cm = context.getSystemService(ClipboardManager::class.java)
                                cm?.setPrimaryClip(ClipData.newPlainText("CarClock All-App Audio ADB", cmd))
                                adbFeedback = "Copied 1-line PC 'adb shell' start command to clipboard."
                            },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Copy 1-Line PC ADB Start Command")
                        }
                    }

                    adbFeedback?.let { msg ->
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = msg,
                            color = if (msg.contains("ready", ignoreCase = true) || msg.contains("Copied", ignoreCase = true)) {
                                Color(0xFF4ADE80)
                            } else {
                                Color(0xFFFBBF24)
                            },
                            fontSize = 12.sp,
                        )
                    }
                }

                CarAudioOutputMode.BLUETOOTH -> {
                    Text(
                        "Plays all device audio (including Spotify and DRM apps that block Android's AudioPlaybackCapture) directly over your car's Bluetooth A2DP connection while CarClock Auto projects on screen. No Media Capture permission needed.",
                        color = Color(0xFF94A3B8),
                        fontSize = 12.sp,
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = if (serviceState.connected) {
                            "Status: ${serviceState.audioStatus}"
                        } else {
                            "Bluetooth Audio Ready — keep your phone paired to car Bluetooth and select Bluetooth audio on your car stereo."
                        },
                        color = Color(0xFF4ADE80),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    if (btMediaStatus.isNotBlank() && btMediaStatus != "Idle") {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Car Bluetooth: $btMediaStatus",
                            color = Color(0xFFCBD5E1),
                            fontSize = 12.sp,
                        )
                    }
                    if (serviceState.connected) {
                        Spacer(Modifier.height(8.dp))
                        OutlinedButton(
                            onClick = { ProjectionService.playTestCarAudio(context) },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Test Bluetooth Audio (Car A2DP Chime)")
                        }
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !btConnectGranted) {
                        Spacer(Modifier.height(6.dp))
                        Button(
                            onClick = { bluetoothPermissionLauncher.launch(Manifest.permission.BLUETOOTH_CONNECT) },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Grant Nearby Devices Permission (Auto-Reconnect Car BT)")
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    OutlinedButton(
                        onClick = {
                            try { context.startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS)) } catch (_: Throwable) {}
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Open Bluetooth Settings")
                    }
                }

                CarAudioOutputMode.USB_AAP -> {
                    Text(
                        "Streams media audio from apps that allow AudioPlaybackCapture and in-display Web Apps to your car's speakers over USB AAP (48 kHz PCM). Note: Spotify blocks AudioPlaybackCapture — switch to All Apps (USB) above for Spotify over USB.",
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
                            val captureIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                                mpm.createScreenCaptureIntent(MediaProjectionConfig.createConfigForDefaultDisplay())
                            } else {
                                mpm.createScreenCaptureIntent()
                            }
                            audioCaptureLauncher.launch(captureIntent)
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("2. Grant Media Capture (Entire Screen — Car Audio)")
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
                if (serviceState.connected) {
                    Spacer(Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = { ProjectionService.playTestCarAudio(context) },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Test Car Speakers (Direct USB Chime)")
                    }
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
                            try { context.startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS)) } catch (_: Throwable) {}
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
