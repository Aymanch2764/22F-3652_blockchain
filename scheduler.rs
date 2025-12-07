#![allow(dead_code)]

use chrono::{Datelike, Utc};

pub struct ZakatScheduler {
    pub percentage: f64,
}

impl ZakatScheduler {
    pub fn new() -> Self {
        let percentage = std::env::var("ZAKAT_PERCENTAGE")
            .unwrap_or_else(|_| "2.5".to_string())
            .parse::<f64>()
            .unwrap_or(2.5);
        
        log::info!("📿 Zakat scheduler initialized with {}% rate", percentage);
        
        ZakatScheduler { percentage }
    }

    pub fn should_deduct_today(&self) -> bool {
        let today = Utc::now();
        today.day() == 1 // First day of month
    }

    pub fn calculate_zakat(&self, balance: f64) -> f64 {
        if balance <= 0.0 {
            return 0.0;
        }
        
        // Annual Zakat divided by 12 months
        let annual_zakat = balance * (self.percentage / 100.0);
        let monthly_zakat = annual_zakat / 12.0;
        
        log::info!(
            "💰 Calculated Zakat: Balance: {}, Monthly: {}",
            balance,
            monthly_zakat
        );
        
        monthly_zakat
    }
}

pub fn calculate_monthly_zakat(balance: f64, percentage: f64) -> f64 {
    if balance <= 0.0 {
        return 0.0;
    }
    
    let annual_zakat = balance * (percentage / 100.0);
    annual_zakat / 12.0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zakat_calculation() {
        let balance = 1000.0;
        let zakat = calculate_monthly_zakat(balance, 2.5);
        
        // 2.5% of 1000 = 25, divided by 12 months
        assert_eq!(zakat, 25.0 / 12.0);
    }

    #[test]
    fn test_zero_balance() {
        let zakat = calculate_monthly_zakat(0.0, 2.5);
        assert_eq!(zakat, 0.0);
    }
}