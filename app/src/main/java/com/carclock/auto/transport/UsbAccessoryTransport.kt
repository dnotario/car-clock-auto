package com.carclock.auto.transport

import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.os.ParcelFileDescriptor
import net.prototux.aare.aap.AapException
import net.prototux.aare.aap.Transport
import java.io.BufferedOutputStream
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Wired Android Open Accessory (AOA) transport for a car head unit connected over USB.
 */
class UsbAccessoryTransport(usb: UsbManager, val accessory: UsbAccessory) : Transport {
    private val fd: ParcelFileDescriptor = usb.openAccessory(accessory)
        ?: throw AapException("Cannot open USB accessory ${accessory.model} (permission denied?)")

    override val name = "USB (${accessory.manufacturer} ${accessory.model})"

    // FrameReader reads in 64 kB chunks (larger than the 16 kB USB bulk transfer limit).
    override val input: InputStream = FileInputStream(fd.fileDescriptor)

    // Joins frame header + payload into a single bulk transfer on each FrameWriter flush.
    override val output: OutputStream = BufferedOutputStream(FileOutputStream(fd.fileDescriptor), 64 * 1024)

    private val closed = AtomicBoolean(false)

    override fun close() {
        if (!closed.compareAndSet(false, true)) return
        runCatching { fd.close() }
        runCatching { input.close() }
        runCatching { output.close() }
    }

    companion object {
        private val MODELS = setOf("Android Auto", "Android Open Automotive Protocol")

        fun isAndroidAuto(accessory: UsbAccessory): Boolean = accessory.model in MODELS
    }
}
