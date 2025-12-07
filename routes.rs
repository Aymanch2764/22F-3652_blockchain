use actix_web::web;
use super::handlers;

pub fn configure_routes(cfg: &mut web::ServiceConfig) {
    cfg
        // Health check
        .route("/health", web::get().to(handlers::health_check))
        
        // Wallet endpoints
        .service(
            web::scope("/api/wallet")
                .route("/create", web::post().to(handlers::create_wallet))
                .route("/{wallet_id}/balance", web::get().to(handlers::get_balance))
                .route("/{wallet_id}/utxos", web::get().to(handlers::get_utxos))
                .route("/{wallet_id}", web::get().to(handlers::get_wallet_details))
        )
        
        // Transaction endpoints
        .service(
            web::scope("/api/transaction")
                .route("/create", web::post().to(handlers::create_transaction))
                .route("/{tx_id}", web::get().to(handlers::get_transaction))
                .route("/history/{wallet_id}", web::get().to(handlers::get_transaction_history))
                .route("/pending", web::get().to(handlers::get_pending_transactions))
        )
        
        // Blockchain endpoints
        .service(
            web::scope("/api/blockchain")
                .route("/mine", web::post().to(handlers::mine_block))
                .route("/blocks", web::get().to(handlers::get_all_blocks))
                .route("/block/{index}", web::get().to(handlers::get_block_by_index))
                .route("/validate", web::get().to(handlers::validate_chain))
                .route("/stats", web::get().to(handlers::get_blockchain_stats))
        )
        
        // Zakat endpoints
        .service(
            web::scope("/api/zakat")
                .route("/history/{wallet_id}", web::get().to(handlers::get_zakat_history))
                .route("/calculate/{wallet_id}", web::get().to(handlers::calculate_zakat))
        );

    // Auth / OTP endpoints
    cfg.service(
        web::scope("/api/auth")
            .route("/send_otp", web::post().to(handlers::send_otp))
            .route("/verify_otp", web::post().to(handlers::verify_otp))
            .route("/register", web::post().to(handlers::register_and_send_otp))
            .route("/debug_otp", web::get().to(handlers::debug_get_otp))
    );
}