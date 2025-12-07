#![allow(dead_code)]

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Block {
    pub index: u64,
    pub timestamp: DateTime<Utc>,
    pub transactions: Vec<Transaction>,
    pub previous_hash: String,
    pub nonce: u64,
    pub hash: String,
    pub miner_wallet_id: Option<String>,
    pub difficulty: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transaction {
    pub tx_id: String,
    pub sender_wallet_id: String,
    pub receiver_wallet_id: String,
    pub amount: f64,
    pub timestamp: DateTime<Utc>,
    pub note: Option<String>,
    pub sender_public_key: String,
    pub signature: String,
    pub utxos_spent: Vec<String>,
    pub new_utxo_id: String,
    pub change_utxo_id: Option<String>,
    pub tx_type: TransactionType,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum TransactionType {
    Transfer,
    ZakatDeduction,
    MiningReward,
}

impl Block {
    pub fn new(
        index: u64,
        transactions: Vec<Transaction>,
        previous_hash: String,
        difficulty: u32,
        miner_wallet_id: Option<String>,
    ) -> Self {
        let mut block = Block {
            index,
            timestamp: Utc::now(),
            transactions,
            previous_hash,
            nonce: 0,
            hash: String::new(),
            miner_wallet_id,
            difficulty,
        };
        block.hash = block.calculate_hash();
        block
    }

    pub fn calculate_hash(&self) -> String {
        let block_data = format!(
            "{}{}{}{}{}",
            self.index,
            self.timestamp.to_rfc3339(),
            serde_json::to_string(&self.transactions).unwrap_or_default(),
            self.previous_hash,
            self.nonce
        );
        
        let mut hasher = Sha256::new();
        hasher.update(block_data.as_bytes());
        format!("{:x}", hasher.finalize())
    }

    pub fn mine_block(&mut self, difficulty: u32) {
        let target = "0".repeat(difficulty as usize);
        
        log::info!("⛏️  Mining block {}...", self.index);
        let start = std::time::Instant::now();
        
        while &self.hash[..difficulty as usize] != target {
            self.nonce += 1;
            self.hash = self.calculate_hash();
        }
        
        let duration = start.elapsed();
        log::info!(
            "✅ Block {} mined! Hash: {}, Nonce: {}, Time: {:?}",
            self.index,
            self.hash,
            self.nonce,
            duration
        );
    }

    pub fn genesis_block() -> Self {
        let mut genesis = Block {
            index: 0,
            timestamp: Utc::now(),
            transactions: vec![],
            previous_hash: "0".to_string(),
            nonce: 0,
            hash: String::new(),
            miner_wallet_id: None,
            difficulty: 4,
        };
        genesis.hash = genesis.calculate_hash();
        genesis.mine_block(4);
        genesis
    }
}

impl Transaction {
    pub fn new(
        sender_wallet_id: String,
        receiver_wallet_id: String,
        amount: f64,
        note: Option<String>,
        sender_public_key: String,
        signature: String,
        utxos_spent: Vec<String>,
        new_utxo_id: String,
        change_utxo_id: Option<String>,
        tx_type: TransactionType,
    ) -> Self {
        let tx_id = uuid::Uuid::new_v4().to_string();
        
        Transaction {
            tx_id,
            sender_wallet_id,
            receiver_wallet_id,
            amount,
            timestamp: Utc::now(),
            note,
            sender_public_key,
            signature,
            utxos_spent,
            new_utxo_id,
            change_utxo_id,
            tx_type,
        }
    }

    pub fn get_signable_data(&self) -> String {
        format!(
            "{}{}{}{}{}",
            self.sender_wallet_id,
            self.receiver_wallet_id,
            self.amount,
            self.timestamp.to_rfc3339(),
            self.note.as_ref().unwrap_or(&String::new())
        )
    }
}