package com.carclock.auto.cert

import android.content.Context
import android.os.Build
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.cert.SelfSignedCertificate
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.security.KeyFactory
import java.security.KeyStore
import java.security.MessageDigest
import java.security.PrivateKey
import java.security.Signature
import java.security.cert.CertificateFactory
import java.security.cert.X509Certificate
import java.security.spec.PKCS8EncodedKeySpec
import java.text.SimpleDateFormat
import java.util.Base64
import java.util.Date
import java.util.Locale

/**
 * Manages the phone's TLS server identity for AAP sessions.
 *
 * By default generates and persists a self-signed RSA certificate (works immediately with the
 * included desktop head unit, OpenAuto, Crankshaft, etc.). Also supports importing user-supplied
 * TLS credentials in standard formats—copied into app-private storage as normalized PEM:
 * - Combined PEM bundle (certificate chain + PKCS#8 or PKCS#1 RSA private key in one file)
 * - Separate certificate file (PEM or DER) + private key file (PKCS#8 PEM, PKCS#1 RSA PEM, or DER)
 * - PKCS#12 archive (`.p12` / `.pfx`, with or without password)
 */
class CertificateStore internal constructor(baseDir: File) {

    constructor(context: Context) : this(File(context.filesDir, "certs"))

    data class ActiveCertInfo(
        val label: String,
        val subject: String,
        val issuer: String = "",
        val validUntil: String = "",
        val chainLength: Int = 1,
        val sha256Fingerprint: String = "",
        val isCustom: Boolean,
    )

    private val dir = baseDir.apply { mkdirs() }
    private val customDir = File(dir, "custom")
    private val generatedDir = File(dir, "generated")

    @Synchronized
    fun activeIdentity(): PhoneIdentity {
        load(customDir)?.let { return it }
        load(generatedDir)?.let { return it }
        val generated = SelfSignedCertificate.generate("Rumbo Auto ${Build.MODEL}")
        save(generatedDir, listOf(generated.certificate), generated.keyPair.private)
        return PhoneIdentity(generated.certificate, generated.keyPair.private)
    }

    @Synchronized
    fun activeInfo(): ActiveCertInfo {
        load(customDir)?.let { return infoFor("Imported certificate", it, isCustom = true) }
        return infoFor("Generated (self-signed)", activeIdentity(), isCustom = false)
    }

    /** Returns the active certificate chain encoded as PEM (public certificates only). */
    @Synchronized
    fun exportActiveCertPem(): String {
        val id = activeIdentity()
        val fullChain = listOf(id.certificate) + id.chain
        return fullChain.joinToString("") { pem("CERTIFICATE", it.encoded) }
    }

    /**
     * Imports a single combined PEM file containing both X.509 certificate(s) and a private key
     * (PKCS#8 or PKCS#1 RSA), copying the normalized files into app-private storage.
     */
    @Synchronized
    fun importCombinedPem(pemText: String): ActiveCertInfo {
        val certs = parseCertificates(pemText.toByteArray(Charsets.UTF_8))
        val key = parsePrivateKey(pemText.toByteArray(Charsets.UTF_8))
        verifyKeyMatchesCert(certs.first(), key)
        save(customDir, certs, key)
        return activeInfo()
    }

    /**
     * Imports separate certificate (PEM or DER) and private key (PKCS#8 PEM, PKCS#1 RSA PEM, or DER)
     * byte arrays, verifying the key matches the leaf certificate before persisting a local copy.
     */
    @Synchronized
    fun importCertAndKey(certBytes: ByteArray, keyBytes: ByteArray): ActiveCertInfo {
        val certs = parseCertificates(certBytes)
        val key = parsePrivateKey(keyBytes)
        verifyKeyMatchesCert(certs.first(), key)
        save(customDir, certs, key)
        return activeInfo()
    }

    /** Convenience overload for PEM strings. */
    @Synchronized
    fun importPem(certPem: String, keyPem: String): ActiveCertInfo =
        importCertAndKey(certPem.toByteArray(Charsets.UTF_8), keyPem.toByteArray(Charsets.UTF_8))

    /**
     * Imports a PKCS#12 (`.p12` / `.pfx`) bundle, copying the extracted certificate chain and
     * private key into app-private storage.
     */
    @Synchronized
    fun importPkcs12(p12Bytes: ByteArray, password: CharArray = CharArray(0)): ActiveCertInfo {
        val (chain, key) = parsePkcs12(p12Bytes, password)
        verifyKeyMatchesCert(chain.first(), key)
        save(customDir, chain, key)
        return activeInfo()
    }

    @Synchronized
    fun clearCustom(): ActiveCertInfo {
        customDir.deleteRecursively()
        return activeInfo()
    }

    private fun save(target: File, chain: List<X509Certificate>, key: PrivateKey) {
        target.mkdirs()
        File(target, "chain.pem").writeText(chain.joinToString("") { pem("CERTIFICATE", it.encoded) })
        File(target, "key.pem").writeText(pem("PRIVATE KEY", key.encoded))
    }

    private fun load(target: File): PhoneIdentity? = runCatching {
        val chainFile = File(target, "chain.pem")
        val keyFile = File(target, "key.pem")
        if (!chainFile.exists() || !keyFile.exists()) return null
        val chain = parseCertificates(chainFile.readBytes())
        val key = parsePrivateKey(keyFile.readBytes())
        PhoneIdentity(chain.first(), key, chain.drop(1))
    }.getOrNull()

    private fun infoFor(label: String, id: PhoneIdentity, isCustom: Boolean): ActiveCertInfo {
        val cert = id.certificate
        val dateFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        return ActiveCertInfo(
            label = label,
            subject = cert.subjectX500Principal.name,
            issuer = cert.issuerX500Principal.name,
            validUntil = dateFmt.format(cert.notAfter ?: Date(0)),
            chainLength = 1 + id.chain.size,
            sha256Fingerprint = sha256Hex(cert.encoded),
            isCustom = isCustom,
        )
    }

    companion object {
        private val PEM_BLOCK_REGEX = Regex(
            "-----BEGIN ([A-Z0-9 ]+)-----\\s*([A-Za-z0-9+/=\\s]+?)-----END \\1-----",
            setOf(RegexOption.DOT_MATCHES_ALL),
        )

        fun pem(type: String, der: ByteArray): String =
            "-----BEGIN $type-----\n" +
                Base64.getEncoder().encodeToString(der).chunked(64).joinToString("\n") +
                "\n-----END $type-----\n"

        /** True if [bytes] looks like a combined PEM file containing both certificate and private key blocks. */
        fun hasCertAndKeyPem(bytes: ByteArray): Boolean {
            val text = runCatching { bytes.toString(Charsets.UTF_8) }.getOrNull() ?: return false
            val types = PEM_BLOCK_REGEX.findAll(text).map { it.groupValues[1].trim() }.toSet()
            val hasCert = "CERTIFICATE" in types || "X509 CERTIFICATE" in types
            val hasKey = "PRIVATE KEY" in types || "RSA PRIVATE KEY" in types
            return hasCert && hasKey
        }

        /** Parses one or more X.509 certificates from PEM (even if mixed with other PEM blocks) or raw DER. */
        fun parseCertificates(bytes: ByteArray): List<X509Certificate> {
            val cf = CertificateFactory.getInstance("X.509")
            val text = runCatching { bytes.toString(Charsets.UTF_8) }.getOrNull()
            if (text != null && text.contains("-----BEGIN")) {
                val certBlocks = PEM_BLOCK_REGEX.findAll(text)
                    .filter { it.groupValues[1].trim() in setOf("CERTIFICATE", "X509 CERTIFICATE") }
                    .map { match ->
                        val der = Base64.getMimeDecoder().decode(match.groupValues[2])
                        cf.generateCertificate(ByteArrayInputStream(der)) as X509Certificate
                    }
                    .toList()
                require(certBlocks.isNotEmpty()) { "No X.509 CERTIFICATE block found in PEM file" }
                return certBlocks
            }
            val derCerts = cf.generateCertificates(ByteArrayInputStream(bytes)).map { it as X509Certificate }
            require(derCerts.isNotEmpty()) { "No valid X.509 certificate found" }
            return derCerts
        }

        /**
         * Parses a private key from:
         * - PKCS#8 PEM (`BEGIN PRIVATE KEY`, RSA or EC)
         * - PKCS#1 RSA PEM (`BEGIN RSA PRIVATE KEY`)
         * - Raw PKCS#8 DER or PKCS#1 RSA DER
         */
        fun parsePrivateKey(bytes: ByteArray): PrivateKey {
            val text = runCatching { bytes.toString(Charsets.UTF_8) }.getOrNull()
            if (text != null && text.contains("-----BEGIN")) {
                val blocks = PEM_BLOCK_REGEX.findAll(text).toList()
                require(blocks.none { it.groupValues[1].trim() == "ENCRYPTED PRIVATE KEY" }) {
                    "Encrypted PEM keys are not supported; decrypt first or import as PKCS#12 (.p12)"
                }
                val pkcs8 = blocks.firstOrNull { it.groupValues[1].trim() == "PRIVATE KEY" }
                if (pkcs8 != null) {
                    return decodePkcs8(Base64.getMimeDecoder().decode(pkcs8.groupValues[2]))
                }
                val pkcs1 = blocks.firstOrNull { it.groupValues[1].trim() == "RSA PRIVATE KEY" }
                if (pkcs1 != null) {
                    val pkcs1Der = Base64.getMimeDecoder().decode(pkcs1.groupValues[2])
                    return decodePkcs8(wrapPkcs1RsaInPkcs8(pkcs1Der))
                }
                throw IllegalArgumentException("No PRIVATE KEY or RSA PRIVATE KEY block found in PEM file")
            }
            return runCatching { decodePkcs8(bytes) }
                .getOrElse { decodePkcs8(wrapPkcs1RsaInPkcs8(bytes)) }
        }

        /** Parses a PKCS#12 (`.p12` / `.pfx`) archive into `(certificateChain, privateKey)`. */
        fun parsePkcs12(bytes: ByteArray, password: CharArray = CharArray(0)): Pair<List<X509Certificate>, PrivateKey> {
            val ks = KeyStore.getInstance("PKCS12")
            ByteArrayInputStream(bytes).use { ks.load(it, password) }
            val alias = ks.aliases().toList().firstOrNull { ks.isKeyEntry(it) }
                ?: throw IllegalArgumentException("No private key entry found in PKCS#12 file")
            val key = ks.getKey(alias, password) as? PrivateKey
                ?: throw IllegalArgumentException("Entry '$alias' is not a PrivateKey")
            val chain = ks.getCertificateChain(alias)?.map { it as X509Certificate }.orEmpty()
            require(chain.isNotEmpty()) { "No certificate chain found for alias '$alias'" }
            return chain to key
        }

        /** Verifies that [key] corresponds to [cert]'s public key by signing and verifying a probe. */
        fun verifyKeyMatchesCert(cert: X509Certificate, key: PrivateKey) {
            val algo = when (key.algorithm.uppercase(Locale.US)) {
                "EC", "ECDSA" -> "SHA256withECDSA"
                else -> "SHA256withRSA"
            }
            val probe = "carclock-key-check".toByteArray(Charsets.UTF_8)
            val sigBytes = Signature.getInstance(algo).run {
                initSign(key)
                update(probe)
                sign()
            }
            val ok = Signature.getInstance(algo).run {
                initVerify(cert.publicKey)
                update(probe)
                verify(sigBytes)
            }
            require(ok) { "Private key does not match the leaf certificate's public key" }
        }

        private fun decodePkcs8(der: ByteArray): PrivateKey {
            val spec = PKCS8EncodedKeySpec(der)
            return runCatching { KeyFactory.getInstance("RSA").generatePrivate(spec) }
                .getOrElse { KeyFactory.getInstance("EC").generatePrivate(spec) }
        }

        /**
         * Wraps a PKCS#1 RSAPrivateKey DER sequence inside a standard RFC 5208 PKCS#8 PrivateKeyInfo
         * structure so `KeyFactory.getInstance("RSA")` can load it without external libraries.
         */
        internal fun wrapPkcs1RsaInPkcs8(pkcs1Der: ByteArray): ByteArray {
            // Version = 0 (INTEGER 0)
            val version = byteArrayOf(0x02, 0x01, 0x00)
            // AlgorithmIdentifier = SEQUENCE { OID 1.2.840.113549.1.1.1 (rsaEncryption), NULL }
            val rsaAlgId = byteArrayOf(
                0x30, 0x0d,
                0x06, 0x09, 0x2a, 0x86.toByte(), 0x48, 0x86.toByte(), 0xf7.toByte(), 0x0d, 0x01, 0x01, 0x01,
                0x05, 0x00,
            )
            val octetString = derTlv(0x04, pkcs1Der)
            val body = ByteArrayOutputStream().apply {
                write(version)
                write(rsaAlgId)
                write(octetString)
            }.toByteArray()
            return derTlv(0x30, body)
        }

        private fun derTlv(tag: Int, content: ByteArray): ByteArray {
            val out = ByteArrayOutputStream()
            out.write(tag)
            val len = content.size
            when {
                len < 0x80 -> out.write(len)
                len < 0x100 -> {
                    out.write(0x81)
                    out.write(len)
                }
                len < 0x10000 -> {
                    out.write(0x82)
                    out.write(len shr 8)
                    out.write(len and 0xff)
                }
                else -> {
                    out.write(0x83)
                    out.write(len shr 16)
                    out.write((len shr 8) and 0xff)
                    out.write(len and 0xff)
                }
            }
            out.write(content)
            return out.toByteArray()
        }

        private fun sha256Hex(der: ByteArray): String =
            MessageDigest.getInstance("SHA-256").digest(der)
                .joinToString(":") { "%02X".format(it) }
    }
}
