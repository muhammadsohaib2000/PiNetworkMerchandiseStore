const mysql = require('mysql2');
require('dotenv').config();

// Log environment variables (without passwords)
console.log('Environment variables:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('PORT:', process.env.PORT);

// Create connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Connect
db.connect(err => {
  if (err) {
    console.error('❌ Error connecting to database:', err);
    process.exit(1);
  }
  console.log('✅ Connected to database');
  
  // Create tables
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      price_usd DECIMAL(10, 2) NOT NULL,
      category VARCHAR(100),
      image_url VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  const createShipmentInfoTable = `
    CREATE TABLE IF NOT EXISTS shipment_info (
      id INT AUTO_INCREMENT PRIMARY KEY,
      pi_username VARCHAR(100) NOT NULL UNIQUE,
      full_name VARCHAR(255) NOT NULL,
      address TEXT NOT NULL,
      city VARCHAR(100) NOT NULL,
      zip VARCHAR(20) NOT NULL,
      country VARCHAR(100) NOT NULL,
      contact_method VARCHAR(50) NOT NULL,
      contact_value VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;
  
  // Execute queries
  db.query(createProductsTable, (err, result) => {
    if (err) {
      console.error('❌ Error creating products table:', err);
    } else {
      console.log('✅ Products table created or already exists');
    }
    
    db.query(createShipmentInfoTable, (err, result) => {
      if (err) {
        console.error('❌ Error creating shipment_info table:', err);
      } else {
        console.log('✅ Shipment_info table created or already exists');
      }
      
      console.log('✅ Database setup complete');
      process.exit(0);
    });
  });
}); 