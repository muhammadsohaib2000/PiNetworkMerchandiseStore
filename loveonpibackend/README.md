# LoveOnPi Backend

Backend server for the LoveOnPi application.

## Prerequisites

- Node.js (v14 or higher)
- MySQL database

## Setup

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=loveonpi
   MAIL_USER=support@loveonpi.com
   MAIL_PASS=your_mail_password
   ```
4. Create the MySQL database and tables:

   ```sql
   CREATE DATABASE loveonpi;
   USE loveonpi;
   
   CREATE TABLE products (
     id INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(255) NOT NULL,
     description TEXT,
     price_usd DECIMAL(10, 2) NOT NULL,
     category VARCHAR(100),
     image_url VARCHAR(255),
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   
   CREATE TABLE shipment_info (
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
   );
   ```

## Running the Project

1. Start the server:
   ```
   npm start
   ```
   
   Or for development with auto-reload:
   ```
   npm run dev
   ```

2. The server will be available at http://localhost:3000

## API Endpoints

- `GET /api/products` - Get all products
- `POST /api/products` - Add a product (admin only)
- `DELETE /api/products/:id` - Delete a product (admin only)
- `POST /api/upload-image` - Upload product image (admin only)
- `POST /api/shipment` - Save shipment information
- `GET /api/shipment/:username` - Get shipment information
- `POST /api/checkout` - Process checkout and send order email 