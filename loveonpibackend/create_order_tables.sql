-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pi_username VARCHAR(100) NOT NULL,
  total_usd DECIMAL(10, 2) NOT NULL,
  total_pi DECIMAL(10, 6) NOT NULL,
  payment_type ENUM('email', 'pi_payment') DEFAULT 'email',
  payment_id VARCHAR(255) NULL,
  transaction_id VARCHAR(255) NULL,
  order_status ENUM('pending', 'pending_payment', 'paid', 'shipped', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (pi_username),
  INDEX (payment_id)
);

-- Create order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  price_usd DECIMAL(10, 2) NOT NULL,
  size VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX (order_id)
);

-- Add this to your .env file:
-- MAIL_USER=support@loveonpi.com
-- MAIL_PASS=your_email_password 