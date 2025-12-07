#![allow(dead_code)]

use rsa::{RsaPrivateKey, RsaPublicKey, pkcs8::{EncodePrivateKey, EncodePublicKey}};
use sha2::{Digest, Sha256};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyPair {
    pub public_key: String,
    pub private_key: String,
}

impl KeyPair {
    pub fn generate() -> Result<Self, Box<dyn std::error::Error>> {
        let mut rng = rand::thread_rng();
        let bits = 2048;
        
        log::info!("🔑 Generating RSA-{} keypair...", bits);
        
        let private_key = RsaPrivateKey::new(&mut rng, bits)?;
        let public_key = RsaPublicKey::from(&private_key);

        let private_pem = private_key.to_pkcs8_pem(rsa::pkcs8::LineEnding::LF)?;
        let public_pem = public_key.to_public_key_pem(rsa::pkcs8::LineEnding::LF)?;

        log::info!("✅ Keypair generated successfully");

        Ok(KeyPair {
            public_key: public_pem,
            private_key: private_pem.to_string(),
        })
    }

    pub fn from_pem(public_pem: String, private_pem: String) -> Self {
        KeyPair {
            public_key: public_pem,
            private_key: private_pem,
        }
    }
}

pub fn generate_wallet_id(public_key: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(public_key.as_bytes());
    let result = hasher.finalize();
    let hex_hash = hex::encode(result);
    
    // Take first 16 characters and prefix with W
    let wallet_id = format!("W{}", &hex_hash[..16].to_uppercase());
    
    log::info!("💰 Generated wallet ID: {}", wallet_id);
    wallet_id
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_keypair_generation() {
        let keypair = KeyPair::generate().unwrap();
        assert!(keypair.public_key.contains("BEGIN PUBLIC KEY"));
        assert!(keypair.private_key.contains("BEGIN PRIVATE KEY"));
    }

    #[test]
    fn test_wallet_id_generation() {
        let test_public_key = "test_public_key";
        let wallet_id = generate_wallet_id(test_public_key);
        assert!(wallet_id.starts_with("W"));
        assert_eq!(wallet_id.len(), 17); // W + 16 hex chars
    }
}