const mysql = require('mysql2');
require('dotenv').config();

console.log('Attempting to connect to database with these settings:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);

// Create connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 10000, // 10 seconds
});

// Connect
db.connect(err => {
  if (err) {
    console.error('❌ Error connecting to database:', err);
    process.exit(1);
  }
  
  console.log('✅ Successfully connected to database!');
  
  // Try a simple query
  db.query('SELECT 1 + 1 AS solution', (err, results) => {
    if (err) {
      console.error('❌ Error running query:', err);
    } else {
      console.log('✅ Query result:', results[0].solution);
    }
    
    // Close connection
    db.end();
    process.exit(0);
  });
}); 