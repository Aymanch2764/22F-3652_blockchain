#![allow(dead_code)]

use chrono::Local;
use std::io::Write;

pub fn init_logger() {
    env_logger::Builder::from_default_env()
        .format(|buf, record| {
            writeln!(
                buf,
                "[{} {} {}] {}",
                Local::now().format("%Y-%m-%d %H:%M:%S"),
                record.level(),
                record.target(),
                record.args()
            )
        })
        .init();
}

pub fn log_transaction(tx_id: &str, action: &str) {
    log::info!("📝 [TX:{}] {}", tx_id, action);
}

pub fn log_block_mined(block_index: u64, hash: &str) {
    log::info!("⛏️  [BLOCK:{}] Mined - Hash: {}", block_index, hash);
}

pub fn log_error(context: &str, error: &str) {
    log::error!("❌ [{}] Error: {}", context, error);
}