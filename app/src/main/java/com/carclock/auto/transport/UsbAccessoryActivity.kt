package com.carclock.auto.transport

import android.app.Activity
import android.content.Intent
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.os.Bundle
import androidx.core.content.IntentCompat
import com.carclock.auto.service.ProjectionService

/**
 * Transparent trampoline activity that receives USB_ACCESSORY_ATTACHED (with permission granted)
 * and forwards the accessory to [ProjectionService].
 */
class UsbAccessoryActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        forward(intent)
        finish()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        forward(intent)
        finish()
    }

    private fun forward(intent: Intent?) {
        val accessory = intent?.let {
            IntentCompat.getParcelableExtra(it, UsbManager.EXTRA_ACCESSORY, UsbAccessory::class.java)
        } ?: return
        ProjectionService.startUsb(this, accessory)
    }
}
