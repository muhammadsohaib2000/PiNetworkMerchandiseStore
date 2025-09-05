const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const mysql = require('mysql2');
const nodemailer = require("nodemailer");
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/piapp/uploads', express.static(path.join(__dirname, 'uploads')));

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect(err => {
  if (err) console.error('❌ Errore connessione DB:', err.message);
  else console.log('✅ Connesso al DB:', process.env.DB_NAME);
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const piAuth = (req, res, next) => {
  req.piUser = (req.headers['x-pi-username'] || '').replace(/^@/, '');
  next();
};

const onlyAdmin = (req, res, next) => {
  const auth = (req.headers['authorization'] || '').replace(/^@/, '');
  if (auth !== 'erpizzaolo') {
    return res.status(403).json({ success: false, error: 'Access denied (admin only)' });
  }
  next();
};

const getUsernameVariants = (username) => [username, '@' + username];

app.post('/api/upload-image', onlyAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded or file too large' });
  const imageUrl = `/piapp/uploads/${req.file.filename}`;
  res.status(200).json({ success: true, imageUrl });
});

app.post('/api/products', onlyAdmin, (req, res) => {
  const { name, description, price_usd, category, image_url } = req.body;
  const sql = `
    INSERT INTO products (name, description, price_usd, category, image_url, created_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;
  db.query(sql, [name, description, price_usd, category, image_url], (err, result) => {
    if (err) return res.status(500).json({ success: false, error: 'DB error' });
    res.status(200).json({ success: true, id: result.insertId });
  });
});

app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ success: false, error: 'Errore DB' });
    res.status(200).json(results);
  });
});

app.delete('/api/products/:id', onlyAdmin, (req, res) => {
  db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, error: 'DB error' });
    res.status(200).json({ success: true });
  });
});

app.post('/api/shipment', piAuth, (req, res) => {
  const {
    pi_username, full_name, address, city,
    zip, country, contact_method, contact_value
  } = req.body;

  const cleanUsername = pi_username.replace(/^@/, '');
  if (req.piUser !== cleanUsername) {
    return res.status(403).json({ success: false, error: 'Access denied (self only)' });
  }

  if (!cleanUsername || !full_name || !address || !city || !zip || !country || !contact_method || !contact_value) {
    return res.status(400).json({ success: false, error: 'Missing fields' });
  }

  db.query('SELECT id FROM shipment_info WHERE pi_username = ?', [cleanUsername], (err, result) => {
    if (err) return res.status(500).json({ success: false, error: 'DB SELECT error' });

    if (result.length > 0) {
      const sqlUpdate = `
        UPDATE shipment_info
        SET full_name = ?, address = ?, city = ?, zip = ?, country = ?, contact_method = ?, contact_value = ?, updated_at = CURRENT_TIMESTAMP
        WHERE pi_username = ?
      `;
      db.query(sqlUpdate, [full_name, address, city, zip, country, contact_method, contact_value, cleanUsername], (err) => {
        if (err) return res.status(500).json({ success: false, error: 'DB UPDATE error' });
        res.status(200).json({ success: true, message: 'Updated' });
      });
    } else {
      const sqlInsert = `
        INSERT INTO shipment_info (pi_username, full_name, address, city, zip, country, contact_method, contact_value)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(sqlInsert, [cleanUsername, full_name, address, city, zip, country, contact_method, contact_value], (err) => {
        if (err) return res.status(500).json({ success: false, error: 'DB INSERT error' });
        res.status(200).json({ success: true, message: 'Inserted' });
      });
    }
  });
});

app.get('/api/shipment/:username', piAuth, (req, res) => {
  const { username } = req.params;
  const cleanUsername = username.replace(/^@/, '');
  if (req.piUser !== cleanUsername) {
    return res.status(403).json({ success: false, error: 'Access denied (self only)' });
  }

  db.query('SELECT * FROM shipment_info WHERE pi_username = ?', [cleanUsername], (err, results) => {
    if (err) return res.status(500).json({ success: false, error: 'DB error' });
    if (results.length === 0) return res.status(404).json({ success: false, message: 'No shipment info found' });
    res.status(200).json(results[0]);
  });
});

app.post("/api/checkout", piAuth, async (req, res) => {
  const { cart, total_usd, total_pi, payment_type, payment_id } = req.body;
  const username = req.piUser;

  if (!cart || cart.length === 0) {
    return res.status(400).json({ success: false, error: "Cart is empty" });
  }

  db.query('SELECT * FROM shipment_info WHERE pi_username = ?', [username], async (err, results) => {
    if (err) return res.status(500).json({ success: false, error: "DB error" });
    if (results.length === 0) return res.status(400).json({ success: false, error: "Missing shipment info" });

    const info = results[0];

    // Save order to database
    const orderSql = `
      INSERT INTO orders 
      (pi_username, total_usd, total_pi, payment_type, payment_id, order_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const paymentTypeValue = payment_type || 'email';
    const orderStatus = paymentTypeValue === 'pi_payment' ? 'pending_payment' : 'pending';
    
    db.query(orderSql, [username, total_usd, total_pi, paymentTypeValue, payment_id, orderStatus], async (orderErr, orderResult) => {
      if (orderErr) {
        console.error("DB order insert error:", orderErr);
        return res.status(500).json({ success: false, error: "Failed to save order" });
      }
      
      const orderId = orderResult.insertId;
      
      // Save order items
      const orderItemPromises = cart.map(item => {
        return new Promise((resolve, reject) => {
          const itemSql = `
            INSERT INTO order_items 
            (order_id, product_name, price_usd, size)
            VALUES (?, ?, ?, ?)
          `;
          db.query(itemSql, [orderId, item.name, item.price_usd, item.size || null], (itemErr) => {
            if (itemErr) reject(itemErr);
            else resolve();
          });
        });
      });
      
      try {
        await Promise.all(orderItemPromises);
      } catch (itemErr) {
        console.error("DB order items insert error:", itemErr);
        return res.status(500).json({ success: false, error: "Failed to save order items" });
      }

      const transporter = nodemailer.createTransport({
        host: "loveonpi.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASS,
        },
        tls: { rejectUnauthorized: false }
      });

      const itemsHTML = cart.map(p => `<li>${p.name}${p.size ? ` (${p.size})` : ""} - $${p.price_usd}</li>`).join("");
      
      const paymentInfo = payment_type === 'pi_payment' 
        ? `<p><strong>Payment Method:</strong> Pi Payment (ID: ${payment_id || 'N/A'})</p>` 
        : '<p><strong>Payment Method:</strong> Email Order (Pay Later)</p>';

      const html = `
        <h2>🛒 Nuovo ordine #${orderId} da ${username}</h2>
        <p><strong>Totale:</strong> $${total_usd} ≈ ${total_pi} Pi</p>
        ${paymentInfo}
        <ul>${itemsHTML}</ul>
        <h3>🚞 Info spedizione</h3>
        <p>
          ${info.full_name}<br>
          ${info.address}<br>
          ${info.zip} ${info.city}, ${info.country}<br>
          Contatto: ${info.contact_method} → ${info.contact_value}
        </p>
      `;

      try {
        await transporter.sendMail({
          from: `"LoveOnPi" <support@loveonpi.com>`,
          to: "support@loveonpi.com",
          subject: `🛒 Nuovo Ordine #${orderId}`,
          html
        });

        res.status(200).json({ success: true, message: "Ordine inviato", order_id: orderId });
      } catch (emailErr) {
        console.error("Errore invio email:", emailErr.message);
        // Still return success since the order was saved in DB
        res.status(200).json({ success: true, message: "Ordine salvato ma email non inviata", order_id: orderId });
      }
    });
  });
});

// Endpoint to update payment status
app.post("/api/payment/complete", piAuth, async (req, res) => {
  const { order_id, payment_id, transaction_id } = req.body;
  const username = req.piUser;

  if (!order_id || !payment_id) {
    return res.status(400).json({ success: false, error: "Missing order_id or payment_id" });
  }

  // Verify order belongs to user
  db.query('SELECT * FROM orders WHERE id = ? AND pi_username = ?', [order_id, username], async (err, results) => {
    if (err) return res.status(500).json({ success: false, error: "DB error" });
    if (results.length === 0) return res.status(404).json({ success: false, error: "Order not found or not authorized" });

    // Update order status
    const updateSql = `
      UPDATE orders 
      SET order_status = 'paid', transaction_id = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(updateSql, [transaction_id, order_id], async (updateErr) => {
      if (updateErr) {
        console.error("DB order update error:", updateErr);
        return res.status(500).json({ success: false, error: "Failed to update order status" });
      }
      
      // Send payment confirmation email
      const transporter = nodemailer.createTransport({
        host: "loveonpi.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASS,
        },
        tls: { rejectUnauthorized: false }
      });

      try {
        await transporter.sendMail({
          from: `"LoveOnPi" <support@loveonpi.com>`,
          to: "support@loveonpi.com",
          subject: `💰 Payment Received for Order #${order_id}`,
          html: `
            <h2>💰 Payment Received</h2>
            <p><strong>Order ID:</strong> ${order_id}</p>
            <p><strong>Username:</strong> ${username}</p>
            <p><strong>Payment ID:</strong> ${payment_id}</p>
            <p><strong>Transaction ID:</strong> ${transaction_id || 'N/A'}</p>
          `
        });
      } catch (emailErr) {
        console.error("Payment confirmation email error:", emailErr.message);
        // Continue anyway as the payment was recorded
      }

      res.status(200).json({ success: true, message: "Payment completed" });
    });
  });
});

// Endpoint to update order payment ID
app.post("/api/order/update-payment", piAuth, async (req, res) => {
  const { order_id, payment_id } = req.body;
  const username = req.piUser;

  if (!order_id || !payment_id) {
    return res.status(400).json({ success: false, error: "Missing order_id or payment_id" });
  }

  // Verify order belongs to user
  db.query('SELECT * FROM orders WHERE id = ? AND pi_username = ?', [order_id, username], async (err, results) => {
    if (err) return res.status(500).json({ success: false, error: "DB error" });
    if (results.length === 0) return res.status(404).json({ success: false, error: "Order not found or not authorized" });

    // Update order with payment ID
    const updateSql = `
      UPDATE orders 
      SET payment_id = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(updateSql, [payment_id, order_id], (updateErr) => {
      if (updateErr) {
        console.error("DB order update error:", updateErr);
        return res.status(500).json({ success: false, error: "Failed to update order payment ID" });
      }
      
      res.status(200).json({ success: true, message: "Order payment ID updated" });
    });
  });
});

app.listen(PORT, () => {
  console.log(`✅ API attiva su http://localhost:${PORT}`);
}); 