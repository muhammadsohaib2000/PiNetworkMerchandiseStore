# LoveOnPi - Checkout System

This project implements a complete checkout system for the LoveOnPi platform with Pi Network integration.

## Features

- User authentication via Pi Network SDK
- Shopping cart management
- User profile and shipping information management
- Checkout process with two payment options:
  - Email Order (Pay Later): Order is sent via email for manual payment processing
  - Pi Payment: Direct payment using Pi cryptocurrency

## Setup Instructions

### Database Setup

1. Create the necessary database tables by running the SQL commands in `create_order_tables.sql`:
   ```
   mysql -u your_username -p your_database_name < create_order_tables.sql
   ```

2. Make sure your `.env` file contains the following:
   ```
   DB_HOST=your_db_host
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   MAIL_USER=support@loveonpi.com
   MAIL_PASS=your_email_password
   ```

### Frontend Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm start
   ```

### Backend Setup

1. Start the server:
   ```
   node server.js
   ```

## Checkout Flow

1. **User Authentication**: Users must log in using Pi Browser to access the checkout process.
2. **Profile Information**: Users must complete their shipping information in the Profile page before checkout.
3. **Checkout Process**:
   - The system retrieves the user's profile data from the database
   - The user selects a payment method (Email Order or Pi Payment)
   - For Email Order: The order is sent to the admin via email for manual processing
   - For Pi Payment: The Pi SDK is used to process the payment directly

## Pi Payment Integration

The Pi payment integration uses the Pi SDK to:
1. Create a payment request with order details
2. Process the payment transaction
3. Update the order status in the database
4. Send a confirmation email to the admin

## Troubleshooting

- **Login Issues**: Make sure you're using Pi Browser for authentication
- **Checkout Problems**: Verify that:
  - User is properly logged in (check localStorage for pi_username)
  - User has completed their profile information
  - The cart contains valid items

## API Endpoints

- `/api/checkout`: Process checkout and create order
- `/api/shipment`: Save user shipping information
- `/api/shipment/:username`: Get user shipping information
- `/api/payment/complete`: Update order status after successful payment
- `/api/order/update-payment`: Update order with payment ID
