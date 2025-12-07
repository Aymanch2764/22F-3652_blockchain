use rsa::{RsaPrivateKey, RsaPublicKey};
use rsa::pkcs1v15::{SigningKey, VerifyingKey, Signature};
use rsa::signature::{Signer, Verifier, SignatureEncoding};
use sha2::Sha256;
use rsa::pkcs8::{DecodePrivateKey, DecodePublicKey};
use base64::{Engine as _, engine::general_purpose};

pub fn sign_transaction(
    data: &str,
    private_key_pem: &str,
) -> Result<String, Box<dyn std::error::Error>> {
    log::debug!("✍️  Signing transaction data...");

    // Load RSA private key (PKCS8 PEM)
    let private_key = RsaPrivateKey::from_pkcs8_pem(private_key_pem)?;

    // FIX: use new_unprefixed instead of new()
    let signing_key = SigningKey::<Sha256>::new_unprefixed(private_key);

    // Sign data
    let signature = signing_key.sign(data.as_bytes());

    // Convert signature to base64
    let signature_base64 = general_purpose::STANDARD.encode(signature.to_bytes());

    log::debug!("✅ Transaction signed successfully");
    Ok(signature_base64)
}

pub fn verify_signature(
    data: &str,
    signature_base64: &str,
    public_key_pem: &str,
) -> Result<bool, Box<dyn std::error::Error>> {
    log::debug!("🔍 Verifying transaction signature...");

    // Load RSA public key (PKCS8 PEM)
    let public_key = RsaPublicKey::from_public_key_pem(public_key_pem)?;

    // FIX: use new_unprefixed instead of new()
    let verifying_key = VerifyingKey::<Sha256>::new_unprefixed(public_key);

    // Base64 decode the incoming signature
    let decoded = general_purpose::STANDARD.decode(signature_base64)?;
    let signature = Signature::try_from(decoded.as_slice())?;

    // Verify
    match verifying_key.verify(data.as_bytes(), &signature) {
        Ok(_) => {
            log::debug!("✅ Signature verified successfully");
            Ok(true)
        }
        Err(_) => {
            log::warn!("❌ Signature verification failed");
            Ok(false)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::wallet::KeyPair;

    #[test]
    fn test_sign_and_verify() {
        let keypair = KeyPair::generate().unwrap();
        let data = "test transaction data";

        let signature = sign_transaction(data, &keypair.private_key).unwrap();
        let is_valid = verify_signature(data, &signature, &keypair.public_key).unwrap();

        assert!(is_valid);
    }

    #[test]
    fn test_verify_invalid_signature() {
        let keypair = KeyPair::generate().unwrap();
        let data = "test transaction data";
        let wrong_data = "wrong data";

        let signature = sign_transaction(data, &keypair.private_key).unwrap();
        let is_valid = verify_signature(wrong_data, &signature, &keypair.public_key).unwrap();

        assert!(!is_valid);
    }
}
