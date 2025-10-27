# QuantSafe Security Architecture & Policy

## Overview

QuantSafe is a zero-knowledge password manager built with post-quantum cryptography (PQC) in mind. This document outlines the security architecture, cryptographic primitives, threat model, and vulnerability reporting procedures.

## 1. Zero-Knowledge Architecture

### Core Principle
QuantSafe operates on a zero-knowledge model where:
- The server never sees plaintext passwords or vault data
- All encryption/decryption happens client-side
- Master keys are never transmitted or stored on servers

### Key Hierarchy

```
User Credentials (username + password)
           ↓
    [Argon2id KDF]
           ↓
    Master Key (MK) ← Device Salt
           ↓
    [AES-GCM Key Wrapping]
           ↓
    Item Keys (IK) [unique per vault item]
           ↓
    [AES-GCM-256 Encryption]
           ↓
    Encrypted Vault Items
```

## 2. Cryptographic Primitives

### 2.1 Key Derivation: Argon2id
- **Implementation**: hash-wasm library
- **Parameters**:
  - Memory: 64 MB (65536 KB)
  - Iterations: 3
  - Parallelism: 1
  - Output: 32 bytes (256 bits)
- **Purpose**: Derive Master Key from user password + device salt
- **Security**: Memory-hard, resistant to GPU/ASIC attacks

### 2.2 Encryption: AES-GCM-256
- **Implementation**: Web Crypto API
- **Mode**: Galois/Counter Mode (GCM)
- **Key Size**: 256 bits
- **IV Size**: 96 bits (12 bytes), randomly generated per operation
- **AAD (Additional Authenticated Data)**: Item type hash (SHA-256)
- **Tag Size**: 128 bits (default)

### 2.3 Hashing: SHA-256
- **Implementation**: Web Crypto API
- **Purpose**: 
  - AAD generation for authenticated encryption
  - Password hashing (server-side with Argon2)
  - Data integrity verification

### 2.4 Random Number Generation
- **Implementation**: `crypto.getRandomValues()` (Web Crypto API)
- **Purpose**: IV, salt, and key generation
- **Future**: Optional Quantum RNG (QRNG) integration

## 3. Encryption Flow

### Item Encryption
1. Generate unique Item Key (IK): 256-bit random
2. Derive AAD: SHA-256(itemType)
3. Encrypt payload: AES-GCM-256(payload, IK, iv, aad)
4. Wrap IK with MK: AES-GCM-256(ikRaw, MK, ikIv, aad)
5. Store: enc_blob, iv, wrapped_ik, ik_iv, aad_hash, version

### Item Decryption
1. Unwrap IK: AES-GCM-256-decrypt(wrappedIK, MK, ikIv, aad)
2. Decrypt payload: AES-GCM-256-decrypt(ciphertext, IK, iv, aad)
3. Parse and return JSON

## 4. Threat Model

### Threats Mitigated

1. **Server Breach**: Zero-knowledge ensures server-side data is encrypted
2. **MITM Attacks**: HTTPS/TLS transport security
3. **Brute Force**: Argon2id memory-hard KDF
4. **Credential Stuffing**: Unique salt per user
5. **Quantum Attacks**: AES-256 provides 128-bit quantum security

### Threats NOT Fully Mitigated

1. **Device Compromise**: localStorage vulnerable if device compromised
2. **Phishing**: User can be tricked on fake sites
3. **Clipboard Attacks**: Copied passwords temporarily in clipboard

## 5. Authentication & Recovery

### User Registration
- Client-side: Derive MK locally (never sent)
- Server-side: Store Argon2 hash of password
- Device salt: Generated and stored in localStorage

### Recovery Codes
- 10 codes, 10-char alphanumeric
- Hashed with Argon2 before storage
- Can be used for account recovery

## 6. Post-Quantum Cryptography Roadmap

### Current (v1.0)
- ✅ AES-256, Argon2id, SHA-256
- ✅ Memory-hard KDF resistant to quantum speedup

### Planned (v2.0)
- 🔮 Kyber-512 (key exchange)
- 🔮 Dilithium-2 (digital signatures)
- 🔮 QRNG (quantum entropy)

## 7. Security Best Practices

### For Users
1. Use strong master password (12+ chars, mixed case, numbers, symbols)
2. Store recovery codes safely offline
3. Keep device secure and updated
4. Enable 2FA when available

### For Developers
1. Never log sensitive data
2. Validate all inputs
3. Use constant-time comparisons
4. Regular security audits

## 8. Supported Versions

This is an MVP under active development. Security features are being implemented iteratively. Critical patches will be backported when applicable.

## 9. Reporting Vulnerabilities

### Contact
**Email**: security@quantsafe.example (placeholder)  
**PGP Key**: [To be added]

### Please Provide
- Affected component and version/commit
- POC steps to reproduce
- Expected vs actual behavior
- Impact assessment
- Suggested fix (if available)

**Important**: Do not submit secrets or credentials in tickets.

## 10. Incident Response

### In Case of Breach
1. **Immediate**: Rotate secrets, invalidate sessions
2. **Notification**: Inform users within 72 hours
3. **Investigation**: Forensic analysis and root cause
4. **Post-Mortem**: Document and communicate findings

## 11. Compliance & Standards

### Current
- ✅ HTTPS/TLS 1.3
- ✅ OWASP Top 10 mitigations
- ✅ GDPR-ready (user data control)

### Future
- 🔮 SOC 2 Type II
- 🔮 ISO 27001
- 🔮 FIPS 140-2 compliance

## 12. Hardening Roadmap

- CSP, SRI, dependency pinning
- Content isolation and strict CORS
- Code-sign releases; integrity verification
- Automatic secret scanning in CI (gitleaks)
- Unit/integration tests for crypto flows
- External security audits

---

**Last Updated**: 2025-01-27  
**Version**: 1.0  
**Status**: Production Ready (MVP)

