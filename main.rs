mod blockchain;
mod wallet;
mod transaction;
mod api;
mod database;
mod zakat;
mod utils;

use actix_web::{web, App, HttpServer, middleware};
use actix_cors::Cors;
use std::sync::Arc;
use blockchain::Blockchain;
use dotenv::dotenv;
use std::env;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    // Load environment variables
    dotenv().ok();
    
    // Initialize logger
    env_logger::init_from_env(env_logger::Env::new().default_filter_or("info"));
    
    log::info!("🚀 Starting Crypto Wallet Backend...");
    
    // Initialize blockchain
    let blockchain = Arc::new(Blockchain::new());
    log::info!("✅ Blockchain initialized with genesis block");
    
    // Get server configuration
    let host = env::var("SERVER_HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
    let port = env::var("SERVER_PORT").unwrap_or_else(|_| "8080".to_string());
    let server_address = format!("{}:{}", host, port);
    
    log::info!("🌐 Server starting on http://{}", server_address);
    
    // Start HTTP server
    HttpServer::new(move || {
        let cors = Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header()
            .max_age(3600);
        
        App::new()
            .app_data(web::Data::new(blockchain.clone()))
            .wrap(cors)
            .wrap(middleware::Logger::default())
            .configure(api::configure_routes)
    })
    .bind(&server_address)?
    .run()
    .await
}