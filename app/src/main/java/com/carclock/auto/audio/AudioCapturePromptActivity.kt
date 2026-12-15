package com.carclock.auto.audio

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.media.projection.MediaProjectionConfig
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import com.carclock.auto.AppLog
import com.carclock.auto.service.ProjectionService

/**
 * Lightweight translucent activity launched from the notification action or Cielo Settings
 * to request Android's `MediaProjection` consent for USB car speaker audio capture in 1 tap.
 */
class AudioCapturePromptActivity : ComponentActivity() {

    private val captureLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val data = result.data
        if (result.resultCode == Activity.RESULT_OK && data != null) {
            ProjectionService.setAudioCapture(this, result.resultCode, data)
        } else {
            AppLog.i("Media capture prompt canceled")
        }
        finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val mpm = getSystemService(MediaProjectionManager::class.java)
        if (mpm == null) {
            finish()
            return
        }
        val captureIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            mpm.createScreenCaptureIntent(MediaProjectionConfig.createConfigForDefaultDisplay())
        } else {
            mpm.createScreenCaptureIntent()
        }
        runCatching {
            captureLauncher.launch(captureIntent)
        }.onFailure { e ->
            AppLog.w("Could not launch MediaProjection prompt: ${e.message}", e)
            finish()
        }
    }

    companion object {
        fun createIntent(context: Context): Intent =
            Intent(context, AudioCapturePromptActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION)
    }
}
