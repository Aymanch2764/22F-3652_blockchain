#![allow(dead_code)]

use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UTXO {
    pub utxo_id: String,
    pub wallet_id: String,
    pub amount: f64,
    pub tx_id: String,
    pub is_spent: bool,
    pub created_at: DateTime<Utc>,
}

impl UTXO {
    pub fn new(wallet_id: String, amount: f64, tx_id: String) -> Self {
        let utxo_id = uuid::Uuid::new_v4().to_string();
        
        UTXO {
            utxo_id,
            wallet_id,
            amount,
            tx_id,
            is_spent: false,
            created_at: Utc::now(),
        }
    }

    pub fn mark_as_spent(&mut self) {
        self.is_spent = true;
        log::info!("🔒 UTXO {} marked as spent", self.utxo_id);
    }

    pub fn is_valid_for_spending(&self) -> bool {
        !self.is_spent && self.amount > 0.0
    }
}

pub fn calculate_balance(utxos: &[UTXO]) -> f64 {
    utxos.iter()
        .filter(|utxo| !utxo.is_spent)
        .map(|utxo| utxo.amount)
        .sum()
}

pub fn select_utxos_for_amount(utxos: &[UTXO], required_amount: f64) -> Result<Vec<UTXO>, String> {
    let mut selected = Vec::new();
    let mut total = 0.0;

    for utxo in utxos.iter().filter(|u| u.is_valid_for_spending()) {
        selected.push(utxo.clone());
        total += utxo.amount;

        if total >= required_amount {
            return Ok(selected);
        }
    }

    Err(format!("Insufficient balance. Required: {}, Available: {}", required_amount, total))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_utxo_creation() {
        let utxo = UTXO::new("W123".to_string(), 100.0, "tx1".to_string());
        assert_eq!(utxo.wallet_id, "W123");
        assert_eq!(utxo.amount, 100.0);
        assert!(!utxo.is_spent);
    }

    #[test]
    fn test_balance_calculation() {
        let utxos = vec![
            UTXO::new("W123".to_string(), 50.0, "tx1".to_string()),
            UTXO::new("W123".to_string(), 75.0, "tx2".to_string()),
        ];
        assert_eq!(calculate_balance(&utxos), 125.0);
    }
}