use actix_web::{web, HttpResponse, Responder};
use serde::{Deserialize, Serialize};
use crate::blockchain::{Blockchain, Transaction, TransactionType};
use crate::wallet::{KeyPair, generate_wallet_id, UTXO};
use crate::transaction::{sign_transaction, verify_signature};
use std::sync::Arc;
use std::collections::HashMap;
use std::sync::Mutex;
use once_cell::sync::Lazy;
use rand::Rng;
use std::time::{SystemTime, Duration};
use lettre::Transport;

// ==================== REQUEST/RESPONSE MODELS ====================

#[derive(Deserialize)]
pub struct CreateWalletRequest {
    pub user_id: String,
}

#[derive(Serialize)]
pub struct CreateWalletResponse {
    pub wallet_id: String,
    pub public_key: String,
    pub private_key: String,
    pub balance: f64,
    pub message: String,
}

#[derive(Deserialize)]
pub struct RegisterRequest {
    pub full_name: String,
    pub email: String,
    pub password: String,
    pub confirm_password: String,
    pub cnic: String,
}

#[derive(Deserialize)]
pub struct CreateTransactionRequest {
    pub sender_wallet_id: String,
    pub receiver_wallet_id: String,
    pub amount: f64,
    pub note: Option<String>,
    pub private_key: String,
}

#[derive(Serialize)]
pub struct TransactionResponse {
    pub tx_id: String,
    pub status: String,
    pub message: String,
}

#[derive(Deserialize)]
pub struct MineBlockRequest {
    pub miner_wallet_id: Option<String>,
}

#[derive(Serialize)]
pub struct BalanceResponse {
    pub wallet_id: String,
    pub balance: f64,
    pub utxo_count: usize,
}

#[derive(Serialize)]
pub struct BlockchainStats {
    pub total_blocks: usize,
    pub total_transactions: usize,
    pub pending_transactions: usize,
    pub difficulty: u32,
    pub is_valid: bool,
}

#[derive(Serialize)]
pub struct ErrorResponse {
    pub error: String,
}

// ==================== HEALTH CHECK ====================

pub async fn health_check() -> impl Responder {
    HttpResponse::Ok().json(serde_json::json!({
        "status": "healthy",
        "service": "crypto-wallet-backend",
        "version": "1.0.0"
    }))
}

// ==================== WALLET HANDLERS ====================

pub async fn create_wallet(
    req: web::Json<CreateWalletRequest>,
) -> impl Responder {
    log::info!("🆕 Creating wallet for user: {}", req.user_id);
    
    match KeyPair::generate() {
        Ok(keypair) => {
            let wallet_id = generate_wallet_id(&keypair.public_key);
            
            log::info!("✅ Wallet created: {}", wallet_id);
            
            HttpResponse::Ok().json(CreateWalletResponse {
                wallet_id,
                public_key: keypair.public_key,
                private_key: keypair.private_key,
                balance: 0.0,
                message: "Wallet created successfully".to_string(),
            })
        }
        Err(e) => {
            log::error!("❌ Failed to create wallet: {}", e);
            HttpResponse::InternalServerError().json(ErrorResponse {
                error: format!("Failed to create wallet: {}", e),
            })
        }
    }
}

pub async fn get_balance(
    wallet_id: web::Path<String>,
) -> impl Responder {
    // In production: Calculate from UTXOs in database
    // For now, return mock data
    
    log::info!("💰 Fetching balance for wallet: {}", wallet_id);
    
    HttpResponse::Ok().json(BalanceResponse {
        wallet_id: wallet_id.to_string(),
        balance: 0.0,
        utxo_count: 0,
    })
}

pub async fn get_utxos(
    wallet_id: web::Path<String>,
) -> impl Responder {
    // In production: Fetch from database
    
    log::info!("📊 Fetching UTXOs for wallet: {}", wallet_id);
    
    let utxos: Vec<UTXO> = vec![];
    
    HttpResponse::Ok().json(serde_json::json!({
        "wallet_id": wallet_id.as_str(),
        "utxos": utxos,
        "total_balance": 0.0
    }))
}

pub async fn get_wallet_details(
    wallet_id: web::Path<String>,
) -> impl Responder {
    log::info!("🔍 Fetching wallet details: {}", wallet_id);
    
    HttpResponse::Ok().json(serde_json::json!({
        "wallet_id": wallet_id.as_str(),
        "balance": 0.0,
        "total_received": 0.0,
        "total_sent": 0.0,
        "transaction_count": 0
    }))
}

// ==================== TRANSACTION HANDLERS ====================

pub async fn create_transaction(
    blockchain: web::Data<Arc<Blockchain>>,
    req: web::Json<CreateTransactionRequest>,
) -> impl Responder {
    log::info!(
        "💸 Creating transaction: {} -> {} ({})",
        req.sender_wallet_id,
        req.receiver_wallet_id,
        req.amount
    );
    
    // Validate amount
    if req.amount <= 0.0 {
        return HttpResponse::BadRequest().json(ErrorResponse {
            error: "Amount must be greater than 0".to_string(),
        });
    }
    
    // In production: Fetch sender's public key from database
    // For now, derive from private key
    let sender_public_key = match derive_public_key_from_private(&req.private_key) {
        Ok(pk) => pk,
        Err(e) => {
            return HttpResponse::BadRequest().json(ErrorResponse {
                error: format!("Invalid private key: {}", e),
            });
        }
    };
    
    // Create transaction data to sign
    let data_to_sign = format!(
        "{}{}{}{}",
        req.sender_wallet_id,
        req.receiver_wallet_id,
        req.amount,
        req.note.as_ref().unwrap_or(&String::new())
    );
    
    // Sign the transaction
    match sign_transaction(&data_to_sign, &req.private_key) {
        Ok(signature) => {
            // Verify signature immediately
            match verify_signature(&data_to_sign, &signature, &sender_public_key) {
                Ok(true) => {
                    let transaction = Transaction::new(
                        req.sender_wallet_id.clone(),
                        req.receiver_wallet_id.clone(),
                        req.amount,
                        req.note.clone(),
                        sender_public_key,
                        signature,
                        vec![], // In production: fetch actual UTXOs
                        uuid::Uuid::new_v4().to_string(),
                        None,
                        TransactionType::Transfer,
                    );
                    
                    match blockchain.add_transaction(transaction.clone()) {
                        Ok(tx_id) => {
                            log::info!("✅ Transaction created: {}", tx_id);
                            HttpResponse::Ok().json(TransactionResponse {
                                tx_id,
                                status: "pending".to_string(),
                                message: "Transaction added to pending pool".to_string(),
                            })
                        }
                        Err(e) => {
                            HttpResponse::BadRequest().json(ErrorResponse {
                                error: e,
                            })
                        }
                    }
                }
                Ok(false) => {
                    HttpResponse::BadRequest().json(ErrorResponse {
                        error: "Invalid signature".to_string(),
                    })
                }
                Err(e) => {
                    HttpResponse::InternalServerError().json(ErrorResponse {
                        error: format!("Signature verification error: {}", e),
                    })
                }
            }
        }
        Err(e) => {
            HttpResponse::InternalServerError().json(ErrorResponse {
                error: format!("Failed to sign transaction: {}", e),
            })
        }
    }
}

pub async fn get_transaction(
    tx_id: web::Path<String>,
) -> impl Responder {
    log::info!("🔍 Fetching transaction: {}", tx_id);
    
    // In production: Fetch from database
    HttpResponse::Ok().json(serde_json::json!({
        "tx_id": tx_id.as_str(),
        "message": "Connect database to fetch transaction details"
    }))
}

pub async fn get_transaction_history(
    wallet_id: web::Path<String>,
) -> impl Responder {
    log::info!("📜 Fetching transaction history for: {}", wallet_id);
    
    // In production: Fetch from database
    let transactions: Vec<Transaction> = vec![];
    
    HttpResponse::Ok().json(serde_json::json!({
        "wallet_id": wallet_id.as_str(),
        "transactions": transactions
    }))
}

pub async fn get_pending_transactions(
    blockchain: web::Data<Arc<Blockchain>>,
) -> impl Responder {
    log::info!("📋 Fetching pending transactions");
    
    let pending = blockchain.get_pending_transactions();
    
    HttpResponse::Ok().json(serde_json::json!({
        "count": pending.len(),
        "transactions": pending
    }))
}

// ==================== BLOCKCHAIN HANDLERS ====================

pub async fn mine_block(
    blockchain: web::Data<Arc<Blockchain>>,
    req: web::Json<MineBlockRequest>,
) -> impl Responder {
    log::info!("⛏️  Mining block request received");
    
    match blockchain.mine_pending_transactions(req.miner_wallet_id.clone()) {
        Ok(block) => {
            log::info!("✅ Block mined successfully: {}", block.index);
            HttpResponse::Ok().json(block)
        }
        Err(e) => {
            log::error!("❌ Mining failed: {}", e);
            HttpResponse::BadRequest().json(ErrorResponse {
                error: e,
            })
        }
    }
}

pub async fn get_all_blocks(
    blockchain: web::Data<Arc<Blockchain>>,
) -> impl Responder {
    log::info!("📚 Fetching all blocks");
    
    let blocks = blockchain.get_all_blocks();
    
    HttpResponse::Ok().json(serde_json::json!({
        "total_blocks": blocks.len(),
        "blocks": blocks
    }))
}

pub async fn get_block_by_index(
    blockchain: web::Data<Arc<Blockchain>>,
    index: web::Path<u64>,
) -> impl Responder {
    log::info!("🔍 Fetching block: {}", index);
    
    match blockchain.get_block_by_index(*index) {
        Some(block) => HttpResponse::Ok().json(block),
        None => HttpResponse::NotFound().json(ErrorResponse {
            error: format!("Block {} not found", index),
        }),
    }
}

pub async fn validate_chain(
    blockchain: web::Data<Arc<Blockchain>>,
) -> impl Responder {
    log::info!("🔐 Validating blockchain");
    
    let is_valid = blockchain.is_chain_valid();
    
    HttpResponse::Ok().json(serde_json::json!({
        "is_valid": is_valid,
        "message": if is_valid {
            "Blockchain is valid"
        } else {
            "Blockchain validation failed"
        }
    }))
}

pub async fn get_blockchain_stats(
    blockchain: web::Data<Arc<Blockchain>>,
) -> impl Responder {
    log::info!("📊 Fetching blockchain statistics");
    
    let blocks = blockchain.get_all_blocks();
    let pending = blockchain.get_pending_transactions();
    let is_valid = blockchain.is_chain_valid();
    
    let total_transactions: usize = blocks.iter()
        .map(|block| block.transactions.len())
        .sum();
    
    HttpResponse::Ok().json(BlockchainStats {
        total_blocks: blocks.len(),
        total_transactions,
        pending_transactions: pending.len(),
        difficulty: blockchain.difficulty,
        is_valid,
    })
}

// ==================== ZAKAT HANDLERS ====================

pub async fn get_zakat_history(
    wallet_id: web::Path<String>,
) -> impl Responder {
    log::info!("📿 Fetching Zakat history for: {}", wallet_id);
    
    // In production: Fetch from database
    HttpResponse::Ok().json(serde_json::json!({
        "wallet_id": wallet_id.as_str(),
        "zakat_history": [],
        "total_zakat_paid": 0.0
    }))
}

pub async fn calculate_zakat(
    wallet_id: web::Path<String>,
) -> impl Responder {
    log::info!("🧮 Calculating Zakat for: {}", wallet_id);
    
    // In production: Calculate from actual balance
    let balance = 0.0;
    let zakat_percentage = 2.5;
    let annual_zakat = balance * (zakat_percentage / 100.0);
    let monthly_zakat = annual_zakat / 12.0;
    
    HttpResponse::Ok().json(serde_json::json!({
        "wallet_id": wallet_id.as_str(),
        "current_balance": balance,
        "annual_zakat": annual_zakat,
        "monthly_zakat": monthly_zakat,
        "zakat_percentage": zakat_percentage
    }))
}

// ==================== HELPER FUNCTIONS ====================

fn derive_public_key_from_private(private_key_pem: &str) -> Result<String, String> {
    use rsa::{RsaPrivateKey, RsaPublicKey};
    use rsa::pkcs8::{DecodePrivateKey, EncodePublicKey};
    
    let private_key = RsaPrivateKey::from_pkcs8_pem(private_key_pem)
        .map_err(|e| format!("Invalid private key: {}", e))?;
    
    let public_key = RsaPublicKey::from(&private_key);
    
    let public_pem = public_key.to_public_key_pem(rsa::pkcs8::LineEnding::LF)
        .map_err(|e| format!("Failed to encode public key: {}", e))?;
    
    Ok(public_pem)
}

// -------------------- OTP Store (in-memory for dev) --------------------
static OTP_STORE: Lazy<Mutex<HashMap<String, (String, SystemTime)>>> = Lazy::new(|| Mutex::new(HashMap::new()));

#[derive(Deserialize)]
pub struct SendOtpRequest {
    pub email: String,
    pub wallet_id: Option<String>,
}

#[derive(Deserialize)]
pub struct VerifyOtpRequest {
    pub email: String,
    pub otp: String,
}

pub async fn send_otp(req: web::Json<SendOtpRequest>) -> impl Responder {
    log::info!("✉️  OTP requested for email: {}", req.email);
    if let Some(wid) = &req.wallet_id {
        log::info!("🔖 OTP requested for wallet_id: {}", wid);
    }

    // Generate 6-digit code
    let mut rng = rand::thread_rng();
    let code: u32 = rng.gen_range(0..1_000_000);
    let otp = format!("{:06}", code);

    // Store with timestamp (valid 5 minutes)
    let expiry = SystemTime::now() + Duration::from_secs(300);
    {
        let mut store = OTP_STORE.lock().unwrap();
        store.insert(req.email.clone(), (otp.clone(), expiry));
    }

    // Try to send OTP via SMTP using lettre. If SMTP isn't configured or DEV_MODE=1, return OTP in response (dev fallback).
    let dev_mode = std::env::var("DEV_MODE").unwrap_or_else(|_| "1".to_string()) == "1";

    if dev_mode {
        log::info!("DEV_MODE enabled - returning OTP in response for {}", req.email);
        return HttpResponse::Ok().json(serde_json::json!({"success": true, "otp": otp, "message": "OTP generated (dev mode)"}));
    }

    // If not dev mode, attempt to read SMTP configuration. If missing, return helpful error.
    let smtp_server = std::env::var("SMTP_SERVER").unwrap_or_else(|_| "smtp.gmail.com".to_string());
    let smtp_username = match std::env::var("SMTP_USERNAME") {
        Ok(v) => v,
        Err(_) => {
            log::error!("SMTP_USERNAME not set; cannot send OTP email");
            return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP not configured on server"}));
        }
    };
    let smtp_password = match std::env::var("SMTP_PASSWORD") {
        Ok(v) => v,
        Err(_) => {
            log::error!("SMTP_PASSWORD not set; cannot send OTP email");
            return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP not configured on server"}));
        }
    };
    let from_email = std::env::var("FROM_EMAIL").unwrap_or_else(|_| smtp_username.clone());

    let email = match lettre::Message::builder()
        .from(from_email.parse().unwrap())
        .to(req.email.parse().unwrap())
        .subject("Your OTP Code")
        .body(format!("Your OTP code is: {}", otp))
    {
        Ok(m) => m,
        Err(e) => {
            log::error!("Failed to build OTP email: {}", e);
            return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "Failed to build email"}));
        }
    };

    let creds = lettre::transport::smtp::authentication::Credentials::new(smtp_username, smtp_password);
    let mailer = match lettre::SmtpTransport::relay(&smtp_server) {
        Ok(builder) => builder.credentials(creds).build(),
        Err(e) => {
            log::error!("Failed to create SMTP relay: {}", e);
            return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP configuration invalid"}));
        }
    };

    match mailer.send(&email) {
        Ok(_) => {
            log::info!("OTP email sent to {}", req.email);
            HttpResponse::Ok().json(serde_json::json!({"success": true, "message": "OTP sent to email"}))
        },
        Err(e) => {
            log::error!("Failed to send OTP email: {}", e);
            HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "Failed to send OTP email"}))
        }
    }
}

pub async fn verify_otp(req: web::Json<VerifyOtpRequest>) -> impl Responder {
    log::info!("🔐 Verifying OTP for: {}", req.email);

    let mut store = OTP_STORE.lock().unwrap();
    if let Some((code, expiry)) = store.get(&req.email) {
        if &req.otp == code {
            if SystemTime::now() <= *expiry {
                // remove entry
                store.remove(&req.email);
                return HttpResponse::Ok().json(serde_json::json!({"success": true, "message": "OTP verified"}));
            } else {
                store.remove(&req.email);
                return HttpResponse::BadRequest().json(serde_json::json!({"success": false, "error": "OTP expired"}));
            }
        } else {
            return HttpResponse::BadRequest().json(serde_json::json!({"success": false, "error": "Invalid OTP"}));
        }
    }

    HttpResponse::BadRequest().json(serde_json::json!({"success": false, "error": "No OTP found for this email"}))
}

// Combined registration: create wallet and send OTP to provided email
pub async fn register_and_send_otp(req: web::Json<RegisterRequest>) -> impl Responder {
    log::info!("📝 Registration requested for email: {}", req.email);

    // Basic validation (passwords match and length)
    if req.password != req.confirm_password {
        return HttpResponse::BadRequest().json(serde_json::json!({"success": false, "error": "Passwords do not match"}));
    }
    if req.password.len() < 8 {
        return HttpResponse::BadRequest().json(serde_json::json!({"success": false, "error": "Password must be at least 8 characters"}));
    }

    // Generate keypair / wallet
    match KeyPair::generate() {
        Ok(keypair) => {
            let wallet_id = generate_wallet_id(&keypair.public_key);

            // Generate OTP
            let mut rng = rand::thread_rng();
            let code: u32 = rng.gen_range(0..1_000_000);
            let otp = format!("{:06}", code);
            let expiry = SystemTime::now() + Duration::from_secs(300);
            {
                let mut store = OTP_STORE.lock().unwrap();
                store.insert(req.email.clone(), (otp.clone(), expiry));
            }

            // Try to send OTP via SMTP (same logic as send_otp)
            let dev_mode = std::env::var("DEV_MODE").unwrap_or_else(|_| "1".to_string()) == "1";
            if dev_mode {
                log::info!("DEV_MODE enabled - returning OTP in response for {}", req.email);
                return HttpResponse::Ok().json(serde_json::json!({
                    "success": true,
                    "wallet_id": wallet_id,
                    "public_key": keypair.public_key,
                    "private_key": keypair.private_key,
                    "otp": otp,
                    "message": "Wallet created and OTP generated (dev mode)"
                }));
            }

            let smtp_server = std::env::var("SMTP_SERVER").unwrap_or_else(|_| "smtp.gmail.com".to_string());
            let smtp_username = match std::env::var("SMTP_USERNAME") {
                Ok(v) => v,
                Err(_) => {
                    log::error!("SMTP_USERNAME not set; cannot send OTP email");
                    return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP not configured on server"}));
                }
            };
            let smtp_password = match std::env::var("SMTP_PASSWORD") {
                Ok(v) => v,
                Err(_) => {
                    log::error!("SMTP_PASSWORD not set; cannot send OTP email");
                    return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP not configured on server"}));
                }
            };
            let from_email = std::env::var("FROM_EMAIL").unwrap_or_else(|_| smtp_username.clone());

            let email_msg = match lettre::Message::builder()
                .from(from_email.parse().unwrap())
                .to(req.email.parse().unwrap())
                .subject("Your OTP Code")
                .body(format!("Your OTP code is: {}", otp))
            {
                Ok(m) => m,
                Err(e) => {
                    log::error!("Failed to build OTP email: {}", e);
                    return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "Failed to build email"}));
                }
            };

            let creds = lettre::transport::smtp::authentication::Credentials::new(smtp_username, smtp_password);
            let mailer = match lettre::SmtpTransport::relay(&smtp_server) {
                Ok(builder) => builder.credentials(creds).build(),
                Err(e) => {
                    log::error!("Failed to create SMTP relay: {}", e);
                    return HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "SMTP configuration invalid"}));
                }
            };

            match mailer.send(&email_msg) {
                Ok(_) => {
                    log::info!("OTP email sent to {}", req.email);
                    HttpResponse::Ok().json(serde_json::json!({
                        "success": true,
                        "wallet_id": wallet_id,
                        "public_key": keypair.public_key,
                        "private_key": keypair.private_key,
                        "message": "Wallet created and OTP sent to email"
                    }))
                }
                Err(e) => {
                    log::error!("Failed to send OTP email: {}", e);
                    HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "message": "Failed to send OTP email"}))
                }
            }
        }
        Err(e) => {
            log::error!("❌ Failed to create wallet during registration: {}", e);
            HttpResponse::InternalServerError().json(serde_json::json!({"success": false, "error": format!("Failed to create wallet: {}", e)}))
        }
    }
}

// Debug endpoint: return stored OTP for an email (dev-only)
pub async fn debug_get_otp(query: web::Query<HashMap<String, String>>) -> impl Responder {
    let dev_mode = std::env::var("DEV_MODE").unwrap_or_else(|_| "1".to_string()) == "1";
    if !dev_mode {
        return HttpResponse::Forbidden().json(serde_json::json!({"success": false, "message": "Not allowed"}));
    }

    if let Some(email) = query.get("email") {
        let store = OTP_STORE.lock().unwrap();
        if let Some((code, expiry)) = store.get(email) {
            return HttpResponse::Ok().json(serde_json::json!({"success": true, "email": email, "otp": code, "expiry": format!("{:?}", expiry)}));
        } else {
            return HttpResponse::NotFound().json(serde_json::json!({"success": false, "message": "No OTP for that email"}));
        }
    }

    HttpResponse::BadRequest().json(serde_json::json!({"success": false, "message": "email query param required"}))
}