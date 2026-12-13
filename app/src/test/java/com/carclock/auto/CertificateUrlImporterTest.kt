package com.carclock.auto

import com.carclock.auto.cert.CertificateStore
import com.carclock.auto.cert.CertificateUrlImporter
import net.prototux.aare.aap.cert.SelfSignedCertificate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.URI
import java.security.KeyStore

/**
 * Unit tests for [CertificateUrlImporter]: HTTPS URL validation, bounded downloads,
 * and automatic format detection across combined PEM, separate cert+key, and PKCS#12.
 */
class CertificateUrlImporterTest {

    @get:Rule
    val tempFolder = TemporaryFolder()

    @Test(expected = IllegalArgumentException::class)
    fun rejectsBlankUrl() {
        CertificateUrlImporter.validateHttpsUrl("   ")
    }

    @Test(expected = IllegalArgumentException::class)
    fun rejectsHttpUrl() {
        CertificateUrlImporter.validateHttpsUrl("http://example.com/cert.pem")
    }

    @Test(expected = IllegalArgumentException::class)
    fun rejectsFileUrl() {
        CertificateUrlImporter.validateHttpsUrl("file:///etc/passwd")
    }

    @Test
    fun acceptsHttpsUrl() {
        val uri = CertificateUrlImporter.validateHttpsUrl("  https://example.com/certs/device.pem  ")
        assertEquals("https", uri.scheme)
        assertEquals("example.com", uri.host)
    }

    @Test
    fun importsCombinedPemFromSingleHttpsUrl() {
        val gen = SelfSignedCertificate.generate("URL Combined")
        val combined = (
            CertificateStore.pem("CERTIFICATE", gen.certificate.encoded) +
                CertificateStore.pem("PRIVATE KEY", gen.keyPair.private.encoded)
            ).toByteArray(Charsets.UTF_8)

        val store = CertificateStore(tempFolder.newFolder("store-combined"))
        val info = CertificateUrlImporter.importFromUrls(
            certStore = store,
            certUrl = "https://example.com/bundle.pem",
            fetcher = { uri ->
                assertEquals(URI("https://example.com/bundle.pem"), uri)
                combined
            },
        )

        assertTrue(info.isCustom)
        assertEquals(1, info.chainLength)
        assertTrue(info.subject.contains("URL Combined"))
    }

    @Test
    fun importsSeparateCertAndKeyFromTwoHttpsUrls() {
        val gen = SelfSignedCertificate.generate("URL Split")
        val certBytes = CertificateStore.pem("CERTIFICATE", gen.certificate.encoded).toByteArray()
        val keyBytes = CertificateStore.pem("PRIVATE KEY", gen.keyPair.private.encoded).toByteArray()

        val store = CertificateStore(tempFolder.newFolder("store-split"))
        val info = CertificateUrlImporter.importFromUrls(
            certStore = store,
            certUrl = "https://example.com/cert.pem",
            keyUrl = "https://example.com/key.pem",
            fetcher = { uri ->
                when (uri.path) {
                    "/cert.pem" -> certBytes
                    "/key.pem" -> keyBytes
                    else -> error("Unexpected URI: $uri")
                }
            },
        )

        assertTrue(info.isCustom)
        assertTrue(info.subject.contains("URL Split"))
    }

    @Test
    fun importsPkcs12BundleFromSingleHttpsUrl() {
        val gen = SelfSignedCertificate.generate("URL P12")
        val pw = "secret123".toCharArray()
        val ks = KeyStore.getInstance("PKCS12").apply {
            load(null, null)
            setKeyEntry("dev", gen.keyPair.private, pw, arrayOf(gen.certificate))
        }
        val p12Bytes = ByteArrayOutputStream().also { ks.store(it, pw) }.toByteArray()

        val store = CertificateStore(tempFolder.newFolder("store-p12"))
        val info = CertificateUrlImporter.importFromUrls(
            certStore = store,
            certUrl = "https://example.com/device.p12",
            pkcs12Password = pw,
            fetcher = { p12Bytes },
        )

        assertTrue(info.isCustom)
        assertTrue(info.subject.contains("URL P12"))
    }

    @Test(expected = IllegalArgumentException::class)
    fun explainsWhenSingleUrlHasOnlyCertificate() {
        val gen = SelfSignedCertificate.generate("Cert Only")
        val certBytes = CertificateStore.pem("CERTIFICATE", gen.certificate.encoded).toByteArray()

        val store = CertificateStore(tempFolder.newFolder("store-cert-only"))
        CertificateUrlImporter.importFromUrls(
            certStore = store,
            certUrl = "https://example.com/only-cert.pem",
            fetcher = { certBytes },
        )
    }

    @Test(expected = IOException::class)
    fun readBoundedRejectsOversizedPayload() {
        val oversized = ByteArray(1025) { 0x41 }
        CertificateUrlImporter.readBounded(ByteArrayInputStream(oversized), maxBytes = 1024)
    }
}
