const mysql = require('mysql2');
require('dotenv').config();

// Create connection to local MySQL server
const localDb = mysql.createConnection({
  host: 'localhost',
  user: 'root',  // Change to your local MySQL username
  password: '',  // Change to your local MySQL password
});

// Connect
localDb.connect(err => {
  if (err) {
    console.error('❌ Error connecting to local MySQL:', err);
    process.exit(1);
  }
  console.log('✅ Connected to local MySQL server');
  
  // Create database
  localDb.query(`CREATE DATABASE IF NOT EXISTS loveonpi_dev`, (err) => {
    if (err) {
      console.error('❌ Error creating database:', err);
      process.exit(1);
    }
    console.log('✅ Database created or already exists');
    
    // Use the new database
    localDb.query(`USE loveonpi_dev`, (err) => {
      if (err) {
        console.error('❌ Error selecting database:', err);
        process.exit(1);
      }
      
      // Create products table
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
      
      // Create shipment_info table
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
      
      // Create carts table
      const createCartsTable = `
        CREATE TABLE IF NOT EXISTS carts (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(100) NOT NULL,
          items LONGTEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `;
      
      // Create orders table
      const createOrdersTable = `
        CREATE TABLE IF NOT EXISTS orders (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(100),
          prodotti LONGTEXT,
          totale_pi DECIMAL(10, 2),
          totale_usd DECIMAL(10, 2),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      
      // Execute queries
      localDb.query(createProductsTable, (err) => {
        if (err) {
          console.error('❌ Error creating products table:', err);
        } else {
          console.log('✅ Products table created');
        }
        
        localDb.query(createShipmentInfoTable, (err) => {
          if (err) {
            console.error('❌ Error creating shipment_info table:', err);
          } else {
            console.log('✅ Shipment_info table created');
          }
          
          localDb.query(createCartsTable, (err) => {
            if (err) {
              console.error('❌ Error creating carts table:', err);
            } else {
              console.log('✅ Carts table created');
            }
            
            localDb.query(createOrdersTable, (err) => {
              if (err) {
                console.error('❌ Error creating orders table:', err);
              } else {
                console.log('✅ Orders table created');
              }
              
              console.log('✅ Local development database setup complete');
              console.log('');
              console.log('Now create a .env.local file with:');
              console.log('PORT=4000');
              console.log('DB_HOST=localhost');
              console.log('DB_USER=root  # Your local MySQL username');
              console.log('DB_PASSWORD=  # Your local MySQL password');
              console.log('DB_NAME=loveonpi_dev');
              console.log('MAIL_USER=test@example.com');
              console.log('MAIL_PASS=password');
              console.log('');
              console.log('Then run: NODE_ENV=development node server.js');
              
              localDb.end();
            });
          });
        });
      });
    });
  });
}); 