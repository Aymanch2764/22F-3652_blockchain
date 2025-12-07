use super::block::{Block, Transaction};
use std::sync::{Arc, Mutex};

pub struct Blockchain {
    pub chain: Arc<Mutex<Vec<Block>>>,
    pub pending_transactions: Arc<Mutex<Vec<Transaction>>>,
    pub difficulty: u32,
}

impl Blockchain {
    pub fn new() -> Self {
        let genesis = Block::genesis_block();
        
        Blockchain {
            chain: Arc::new(Mutex::new(vec![genesis])),
            pending_transactions: Arc::new(Mutex::new(Vec::new())),
            difficulty: 4,
        }
    }

    pub fn get_latest_block(&self) -> Block {
        let chain = self.chain.lock().unwrap();
        chain.last().unwrap().clone()
    }

    pub fn add_transaction(&self, transaction: Transaction) -> Result<String, String> {
        let mut pending = self.pending_transactions.lock().unwrap();
        let tx_id = transaction.tx_id.clone();
        pending.push(transaction);
        log::info!("📝 Transaction {} added to pending pool", tx_id);
        Ok(tx_id)
    }

    pub fn mine_pending_transactions(&self, miner_wallet_id: Option<String>) -> Result<Block, String> {
        let mut pending = self.pending_transactions.lock().unwrap();
        
        if pending.is_empty() {
            return Err("No transactions to mine".to_string());
        }

        let latest_block = self.get_latest_block();
        let mut new_block = Block::new(
            latest_block.index + 1,
            pending.clone(),
            latest_block.hash.clone(),
            self.difficulty,
            miner_wallet_id,
        );

        new_block.mine_block(self.difficulty);

        let mut chain = self.chain.lock().unwrap();
        chain.push(new_block.clone());
        
        pending.clear();
        log::info!("🎉 Block {} added to blockchain", new_block.index);

        Ok(new_block)
    }

    pub fn is_chain_valid(&self) -> bool {
        let chain = self.chain.lock().unwrap();
        
        for i in 1..chain.len() {
            let current_block = &chain[i];
            let previous_block = &chain[i - 1];

            // Verify hash integrity
            if current_block.hash != current_block.calculate_hash() {
                log::error!("❌ Block {} has invalid hash", current_block.index);
                return false;
            }

            // Verify chain linkage
            if current_block.previous_hash != previous_block.hash {
                log::error!("❌ Block {} has invalid previous_hash", current_block.index);
                return false;
            }

            // Verify Proof of Work
            let required_prefix = "0".repeat(current_block.difficulty as usize);
            if !current_block.hash.starts_with(&required_prefix) {
                log::error!("❌ Block {} doesn't meet PoW difficulty", current_block.index);
                return false;
            }
        }

        log::info!("✅ Blockchain validation successful");
        true
    }

    pub fn get_all_blocks(&self) -> Vec<Block> {
        self.chain.lock().unwrap().clone()
    }

    pub fn get_block_by_index(&self, index: u64) -> Option<Block> {
        let chain = self.chain.lock().unwrap();
        chain.get(index as usize).cloned()
    }

    pub fn get_pending_transactions(&self) -> Vec<Transaction> {
        self.pending_transactions.lock().unwrap().clone()
    }
}