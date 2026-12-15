package com.carclock.auto.speech

import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.sqrt

/**
 * Pure PCM-16 / WAV audio helpers for preparing 16 kHz mono WAV payloads required by
 * LiteRT-LM Gemma multimodal audio input (`Content.AudioBytes`).
 */
object WavEncoder {

    const val TARGET_SAMPLE_RATE = 16_000
    const val TARGET_CHANNELS = 1
    const val WAV_HEADER_BYTES = 44

    /** Wraps 16-bit signed little-endian PCM bytes in a standard 44-byte RIFF/WAVE header. */
    fun encodePcm16ToWav(
        pcm: ByteArray,
        sampleRate: Int = TARGET_SAMPLE_RATE,
        channels: Int = TARGET_CHANNELS,
    ): ByteArray {
        val bitsPerSample = 16
        val byteRate = sampleRate * channels * bitsPerSample / 8
        val blockAlign = channels * bitsPerSample / 8
        val dataSize = pcm.size
        val chunkSize = 36 + dataSize

        val out = ByteArray(WAV_HEADER_BYTES + dataSize)
        val bb = ByteBuffer.wrap(out).order(ByteOrder.LITTLE_ENDIAN)

        bb.put('R'.code.toByte()).put('I'.code.toByte()).put('F'.code.toByte()).put('F'.code.toByte())
        bb.putInt(chunkSize)
        bb.put('W'.code.toByte()).put('A'.code.toByte()).put('V'.code.toByte()).put('E'.code.toByte())

        bb.put('f'.code.toByte()).put('m'.code.toByte()).put('t'.code.toByte()).put(' '.code.toByte())
        bb.putInt(16) // PCM subchunk1 size
        bb.putShort(1) // PCM format (uncompressed)
        bb.putShort(channels.toShort())
        bb.putInt(sampleRate)
        bb.putInt(byteRate)
        bb.putShort(blockAlign.toShort())
        bb.putShort(bitsPerSample.toShort())

        bb.put('d'.code.toByte()).put('a'.code.toByte()).put('t'.code.toByte()).put('a'.code.toByte())
        bb.putInt(dataSize)
        System.arraycopy(pcm, 0, out, WAV_HEADER_BYTES, dataSize)
        return out
    }

    /**
     * Converts interleaved 16-bit signed LE PCM with [channels] (>= 1) into mono 16-bit signed LE PCM.
     * For mono input (`channels <= 1`), returns an exact slice copy.
     */
    fun downmixToMonoPcm16(pcm: ByteArray, offset: Int, length: Int, channels: Int): ByteArray {
        val safeLen = length.coerceIn(0, (pcm.size - offset).coerceAtLeast(0))
        if (channels <= 1) {
            val aligned = safeLen - (safeLen % 2)
            return if (aligned <= 0) ByteArray(0) else pcm.copyOfRange(offset, offset + aligned)
        }
        val frameBytes = channels * 2
        val frames = safeLen / frameBytes
        if (frames <= 0) return ByteArray(0)
        val out = ByteArray(frames * 2)
        var inPos = offset
        var outPos = 0
        for (f in 0 until frames) {
            var sum = 0
            for (c in 0 until channels) {
                sum += readSampleLe(pcm, inPos)
                inPos += 2
            }
            val avg = (sum / channels).coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
            out[outPos++] = (avg and 0xFF).toByte()
            out[outPos++] = ((avg ushr 8) and 0xFF).toByte()
        }
        return out
    }

    /** Returns true if any 16-bit sample in the slice is non-zero (distinguishes real audio from digital zero-fill). */
    fun hasNonZeroSamples(pcm: ByteArray, offset: Int = 0, length: Int = pcm.size): Boolean {
        if (length < 2) return false
        var i = offset
        val end = (offset + length - 1).coerceAtMost(pcm.size - 1)
        while (i < end) {
            if (pcm[i].toInt() != 0 || pcm[i + 1].toInt() != 0) return true
            i += 2
        }
        return false
    }

    /** Linearly resamples mono 16-bit signed LE PCM from [fromRate] to [toRate]. */
    fun resampleMonoPcm16(pcm: ByteArray, fromRate: Int, toRate: Int): ByteArray {
        if (fromRate <= 0 || toRate <= 0 || fromRate == toRate || pcm.size < 4) return pcm
        val inSamples = pcm.size / 2
        val outSamples = ((inSamples.toLong() * toRate) / fromRate).toInt().coerceAtLeast(1)
        val out = ByteArray(outSamples * 2)
        val ratio = (inSamples - 1).toDouble() / (outSamples - 1).coerceAtLeast(1)

        for (i in 0 until outSamples) {
            val pos = i * ratio
            val idx = pos.toInt().coerceIn(0, inSamples - 1)
            val nextIdx = (idx + 1).coerceAtMost(inSamples - 1)
            val frac = pos - idx

            val s0 = readSampleLe(pcm, idx * 2)
            val s1 = readSampleLe(pcm, nextIdx * 2)
            val sample = (s0 + (s1 - s0) * frac).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
            out[i * 2] = (sample and 0xFF).toByte()
            out[i * 2 + 1] = ((sample ushr 8) and 0xFF).toByte()
        }
        return out
    }

    /** Computes normalized RMS amplitude in `0f..1f` for UI level metering and voice activity detection. */
    fun computeNormalizedLevel(pcm: ByteArray, offset: Int = 0, length: Int = pcm.size): Float {
        if (length < 2) return 0f
        var sumSq = 0.0
        var count = 0
        var i = offset
        val end = offset + length - 1
        while (i < end) {
            val s = readSampleLe(pcm, i) / 32768.0
            sumSq += s * s
            count++
            i += 2
        }
        if (count == 0) return 0f
        val rms = sqrt(sumSq / count)
        return (rms * 4.0).toFloat().coerceIn(0f, 1f)
    }

    private fun readSampleLe(buf: ByteArray, index: Int): Int =
        ((buf[index].toInt() and 0xFF) or (buf[index + 1].toInt() shl 8)).toShort().toInt()
}
