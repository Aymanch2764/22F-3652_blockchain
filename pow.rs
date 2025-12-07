#![allow(dead_code)]

use sha2::{Digest, Sha256};

pub struct ProofOfWork {
    pub difficulty: u32,
}

impl ProofOfWork {
    pub fn new(difficulty: u32) -> Self {
        ProofOfWork { difficulty }
    }

    pub fn mine(&self, data: &str, mut nonce: u64) -> (String, u64) {
        let target = "0".repeat(self.difficulty as usize);
        
        loop {
            let hash = self.calculate_hash(data, nonce);
            if hash.starts_with(&target) {
                return (hash, nonce);
            }
            nonce += 1;
            
            if nonce % 100000 == 0 {
                log::debug!("Mining... tried {} nonces", nonce);
            }
        }
    }

    fn calculate_hash(&self, data: &str, nonce: u64) -> String {
        let combined = format!("{}{}", data, nonce);
        let mut hasher = Sha256::new();
        hasher.update(combined.as_bytes());
        format!("{:x}", hasher.finalize())
    }

    pub fn validate_hash(&self, hash: &str) -> bool {
        let target = "0".repeat(self.difficulty as usize);
        hash.starts_with(&target)
    }

    pub fn get_difficulty(&self) -> u32 {
        self.difficulty
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_proof_of_work() {
        let pow = ProofOfWork::new(2);
        let data = "test_block_data";
        let (hash, nonce) = pow.mine(data, 0);
        
        assert!(hash.starts_with("00"));
        assert!(nonce > 0);
    }

    #[test]
    fn test_validate_hash() {
        let pow = ProofOfWork::new(3);
        assert!(pow.validate_hash("000abc123"));
        assert!(!pow.validate_hash("00abc123"));
    }
}