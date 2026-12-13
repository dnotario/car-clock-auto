package com.carclock.auto

import com.carclock.auto.cert.CertificateStore
import net.prototux.aare.aap.cert.SelfSignedCertificate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayOutputStream
import java.security.KeyStore
import java.security.interfaces.RSAPrivateCrtKey

/**
 * Verifies generic TLS certificate & private key parsing across standard formats:
 * PKCS#8 PEM, PKCS#1 RSA PEM, combined PEM bundles, raw DER, PKCS#12, and mismatched-key rejection.
 */
class CertificateStoreTest {

    @Test
    fun parsesPkcs8PemAndVerifiesKeyMatch() {
        val gen = SelfSignedCertificate.generate("Test PKCS8")
        val certPem = CertificateStore.pem("CERTIFICATE", gen.certificate.encoded)
        val keyPem = CertificateStore.pem("PRIVATE KEY", gen.keyPair.private.encoded)

        val certs = CertificateStore.parseCertificates(certPem.toByteArray())
        val key = CertificateStore.parsePrivateKey(keyPem.toByteArray())

        assertEquals(1, certs.size)
        assertEquals(gen.certificate.subjectX500Principal, certs.first().subjectX500Principal)
        CertificateStore.verifyKeyMatchesCert(certs.first(), key)
    }

    @Test
    fun parsesPkcs1RsaPemByWrappingIntoPkcs8() {
        val gen = SelfSignedCertificate.generate("Test PKCS1")
        val rsaKey = gen.keyPair.private as RSAPrivateCrtKey
        val pkcs1Der = extractPkcs1FromPkcs8(rsaKey.encoded)
        val pkcs1Pem = CertificateStore.pem("RSA PRIVATE KEY", pkcs1Der)

        val parsed = CertificateStore.parsePrivateKey(pkcs1Pem.toByteArray())
        CertificateStore.verifyKeyMatchesCert(gen.certificate, parsed)
    }

    @Test
    fun detectsAndParsesCombinedPemBundle() {
        val leaf = SelfSignedCertificate.generate("Test Leaf")
        val ca = SelfSignedCertificate.generate("Test Root")
        val combined = CertificateStore.pem("CERTIFICATE", leaf.certificate.encoded) +
            CertificateStore.pem("CERTIFICATE", ca.certificate.encoded) +
            CertificateStore.pem("PRIVATE KEY", leaf.keyPair.private.encoded)
        val bytes = combined.toByteArray()

        assertTrue(CertificateStore.hasCertAndKeyPem(bytes))
        val certs = CertificateStore.parseCertificates(bytes)
        val key = CertificateStore.parsePrivateKey(bytes)
        assertEquals(2, certs.size)
        CertificateStore.verifyKeyMatchesCert(certs.first(), key)
    }

    @Test
    fun parsesRawDerCertAndKey() {
        val gen = SelfSignedCertificate.generate("Test DER")
        assertFalse(CertificateStore.hasCertAndKeyPem(gen.certificate.encoded))

        val certs = CertificateStore.parseCertificates(gen.certificate.encoded)
        val key = CertificateStore.parsePrivateKey(gen.keyPair.private.encoded)
        assertEquals(1, certs.size)
        CertificateStore.verifyKeyMatchesCert(certs.first(), key)
    }

    @Test
    fun parsesPkcs12Bundle() {
        val gen = SelfSignedCertificate.generate("Test P12")
        val pw = "test-pass".toCharArray()
        val ks = KeyStore.getInstance("PKCS12").apply {
            load(null, null)
            setKeyEntry("carclock", gen.keyPair.private, pw, arrayOf(gen.certificate))
        }
        val p12Bytes = ByteArrayOutputStream().also { ks.store(it, pw) }.toByteArray()

        val (chain, key) = CertificateStore.parsePkcs12(p12Bytes, pw)
        assertEquals(1, chain.size)
        CertificateStore.verifyKeyMatchesCert(chain.first(), key)
    }

    @Test(expected = IllegalArgumentException::class)
    fun rejectsMismatchedKeyAndCert() {
        val a = SelfSignedCertificate.generate("Cert A")
        val b = SelfSignedCertificate.generate("Cert B")
        CertificateStore.verifyKeyMatchesCert(a.certificate, b.keyPair.private)
    }

    /** Extracts the inner PKCS#1 OCTET STRING from a PKCS#8 RSA PrivateKeyInfo DER sequence. */
    private fun extractPkcs1FromPkcs8(pkcs8: ByteArray): ByteArray {
        var i = 0
        fun skipTagLen(): Int {
            i++ // tag
            val b = pkcs8[i++].toInt() and 0xff
            return if (b < 0x80) b else {
                val n = b and 0x7f
                var len = 0
                repeat(n) { len = (len shl 8) or (pkcs8[i++].toInt() and 0xff) }
                len
            }
        }
        skipTagLen() // outer SEQUENCE
        val verLen = skipTagLen()
        i += verLen // version INTEGER
        val algLen = skipTagLen()
        i += algLen // AlgorithmIdentifier SEQUENCE
        val octLen = skipTagLen() // privateKey OCTET STRING
        return pkcs8.copyOfRange(i, i + octLen)
    }
}
