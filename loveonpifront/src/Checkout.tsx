import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const BASE_URL = 'https://loveonpi.com';

type CartItem = {
  name: string;
  price_usd: string;
  size?: string;
};

type ShipmentInfo = {
  full_name: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  contact_method: string;
  contact_value: string;
};

type PaymentType = 'email' | 'pi_payment';

export default function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [username, setUsername] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [shipmentInfo, setShipmentInfo] = useState<ShipmentInfo | null>(null);
  const piRate = parseFloat(localStorage.getItem('piRate') || '1');
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [paymentType, setPaymentType] = useState<PaymentType>('email');
  const [paymentId, setPaymentId] = useState<string | null>(null);

  useEffect(() => {
    // Load cart data
    function isCartItemArray(data: any): data is CartItem[] {
      return Array.isArray(data) && data.every(
        item => typeof item.name === 'string' && typeof item.price_usd === 'string'
      );
    }

    const rawCart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (isCartItemArray(rawCart)) {
      setCart(rawCart);
      console.log("🛒 Loaded cart:", rawCart);
    } else {
      console.warn("Invalid cart data");
      setCart([]);
    }

    // Try multiple sources for username
    const storedPiUsername = localStorage.getItem("pi_username");
    const storedUsername = localStorage.getItem("pi.username");
    
    if (storedPiUsername) {
      setUsername(storedPiUsername);
      console.log("👤 Username loaded from localStorage (pi_username):", storedPiUsername);
      fetchShipmentInfo(storedPiUsername);
    } else if (storedUsername) {
      setUsername(storedUsername);
      console.log("👤 Username loaded from localStorage (pi.username):", storedUsername);
      fetchShipmentInfo(storedUsername);
    }

    // Try Pi SDK as fallback
    if (window.Pi) {
      try {
        const possibleUser = window.Pi?.user || window.Pi?.authResult?.user;
        if (possibleUser?.username) {
          console.log("👤 Username loaded from Pi SDK:", possibleUser.username);
          localStorage.setItem("pi_username", possibleUser.username);
          setUsername(possibleUser.username);
          fetchShipmentInfo(possibleUser.username);
        }
      } catch (err: unknown) {
        console.warn("⚠️ Pi SDK: impossibile leggere username:", err);
      }
    }
  }, []);

  const fetchShipmentInfo = async (user: string) => {
    if (!user) {
      setLoadingProfile(false);
      return;
    }
    
    try {
      const res = await axios.get(`${BASE_URL}/api/shipment/${encodeURIComponent(user)}`, {
        headers: { 'X-PI-Username': user }
      });
      
      if (res.data && res.data.full_name) {
        setShipmentInfo(res.data);
        console.log("✅ Profile data loaded:", res.data);
      } else {
        console.warn("⚠️ No profile data found");
        setMessage("⚠️ Please complete your profile information before checkout");
      }
    } catch (error) {
      console.error("❌ Error loading profile:", error);
      setMessage("⚠️ Please complete your profile information before checkout");
    } finally {
      setLoadingProfile(false);
    }
  };

  const createPiPayment = useCallback(async (totalPi: number, orderId: string) => {
    if (!window.Pi) {
      alert("Pi SDK not available. Please open in Pi Browser.");
      return null;
    }

    try {
      // Create payment using Pi SDK
      const payment = await window.Pi.createPayment({
        amount: totalPi,
        memo: `LoveOnPi order - ${cart.length} items`,
        metadata: { cart: JSON.stringify(cart), order_id: orderId }
      });
      
      console.log("✅ Pi payment created:", payment);
      return payment.identifier;
    } catch (err) {
      console.error("❌ Pi payment creation error:", err);
      return null;
    }
  }, [cart]);

  const submitPiPayment = useCallback(async (paymentId: string) => {
    if (!window.Pi) {
      alert("Pi SDK not available. Please open in Pi Browser.");
      return false;
    }

    try {
      // Complete payment using Pi SDK
      const paymentData = await window.Pi.submitPayment(paymentId);
      console.log("✅ Pi payment submitted:", paymentData);
      
      // Notify server about completed payment
      if (paymentData && paymentData.transaction && username) {
        try {
          await axios.post(`${BASE_URL}/api/payment/complete`, {
            order_id: paymentData.metadata?.order_id,
            payment_id: paymentId,
            transaction_id: paymentData.transaction.txid
          }, {
            headers: {
              "x-pi-username": username,
            },
          });
          console.log("✅ Payment completion notified to server");
        } catch (err) {
          console.error("❌ Failed to notify server about payment:", err);
          // Continue anyway as the payment was successful
        }
      }
      
      return true;
    } catch (err) {
      console.error("❌ Pi payment submission error:", err);
      return false;
    }
  }, [username]);

  const handleSendOrder = useCallback(async () => {
    if (!username) {
      alert("❌ Devi prima effettuare il login con Pi.");
      return;
    }

    if (cart.length === 0) {
      alert("🛒 Il carrello è vuoto!");
      return;
    }

    if (!shipmentInfo) {
      alert("⚠️ Please complete your profile information before checkout");
      window.location.href = "/profile";
      return;
    }

    const totalUSD = cart.reduce((sum, p) => sum + (parseFloat(p.price_usd) || 0), 0);
    const totalPi = totalUSD / piRate;

    setLoading(true);
    try {
      // Send order to server first to get an order ID
      const res = await axios.post(`${BASE_URL}/api/checkout`, {
        cart,
        total_usd: totalUSD.toFixed(2),
        total_pi: totalPi.toFixed(2),
        payment_type: paymentType,
        payment_id: null // We'll update this later for Pi payments
      }, {
        headers: {
          "x-pi-username": username,
        },
      });

      console.log("✅ Server response:", res.data);

      if (res.data.success) {
        const orderId = res.data.order_id;
        
        // If using Pi payment, create payment with order ID in metadata
        if (paymentType === 'pi_payment') {
          // Create Pi payment with order ID in metadata
          const piPaymentId = await createPiPayment(totalPi, orderId);
          if (!piPaymentId) {
            setMessage("❌ Failed to create Pi payment");
            setLoading(false);
            return;
          }
          setPaymentId(piPaymentId);
          
          // Update order with payment ID
          try {
            await axios.post(`${BASE_URL}/api/order/update-payment`, {
              order_id: orderId,
              payment_id: piPaymentId
            }, {
              headers: {
                "x-pi-username": username,
              },
            });
          } catch (err) {
            console.error("❌ Failed to update order with payment ID:", err);
            // Continue anyway
          }
          
          // Complete the payment
          const paymentSuccess = await submitPiPayment(piPaymentId);
          if (!paymentSuccess) {
            setMessage("❌ Pi payment failed to complete");
            setLoading(false);
            return;
          }
        }
        
        localStorage.removeItem('cart');
        window.dispatchEvent(new Event("cartUpdated"));
        window.location.href = `/piapp/success.html?payment_type=${paymentType}&order_id=${orderId || ''}`;
      } else {
        setMessage("❌ Errore invio ordine: " + (res.data.error || "Unknown error"));
      }
    } catch (err: any) {
      console.error("❌ Axios error:", err);
      setMessage("❌ Errore invio ordine: " + (err.response?.data?.error || err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  }, [username, cart, piRate, shipmentInfo, paymentType, createPiPayment, submitPiPayment]);

  return (
    <div style={{ padding: '2rem', textAlign: 'center', color: 'white' }}>
      <h2>🧾 Checkout</h2>

      {loadingProfile ? (
        <p>⌛ Loading profile data...</p>
      ) : (
        <>
          {!username && (
            <p style={{ color: 'red' }}>
              ❌ Effettua il login dal <strong>Pi Browser</strong> per completare l'ordine.
            </p>
          )}

          {username && !shipmentInfo && (
            <div style={{ color: 'orange', marginBottom: '1rem' }}>
              ⚠️ Please complete your <a href="/profile" style={{ color: 'yellow' }}>profile information</a> before checkout
            </div>
          )}

          {shipmentInfo && (
            <div style={{ 
              marginBottom: '1rem', 
              border: '1px solid #00f0ff', 
              borderRadius: '8px', 
              padding: '10px',
              background: 'rgba(0,240,255,0.1)'
            }}>
              <h3>📦 Shipping Information</h3>
              <p><strong>{shipmentInfo.full_name}</strong></p>
              <p>{shipmentInfo.address}, {shipmentInfo.zip} {shipmentInfo.city}, {shipmentInfo.country}</p>
              <p>Contact: {shipmentInfo.contact_method} - {shipmentInfo.contact_value}</p>
            </div>
          )}

          <h3>🛒 Cart Items</h3>
          {cart.map((p, i) => (
            <div key={i} style={{
              marginBottom: "1rem", 
              border: "1px solid #00f0ff",
              borderRadius: "8px", 
              padding: "10px"
            }}>
              <strong>{p.name}</strong> – ${p.price_usd}
              {p.size && <div>👕 Size: {p.size}</div>}
            </div>
          ))}

          <p><strong>Total: ${cart.reduce((sum, p) => sum + parseFloat(p.price_usd), 0).toFixed(2)}</strong></p>

          {username && shipmentInfo && (
            <div style={{ marginBottom: '1rem' }}>
              <h3>💰 Payment Method</h3>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <button 
                  onClick={() => setPaymentType('email')}
                  style={{
                    background: paymentType === 'email' ? '#00f0ff' : '#333',
                    color: paymentType === 'email' ? 'black' : 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  📧 Email Order (Pay Later)
                </button>
                <button 
                  onClick={() => setPaymentType('pi_payment')}
                  style={{
                    background: paymentType === 'pi_payment' ? '#00f0ff' : '#333',
                    color: paymentType === 'pi_payment' ? 'black' : 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  💸 Pay with Pi
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleSendOrder}
            disabled={!username || loading || !shipmentInfo}
            style={{
              background: '#ffea00',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: (!username || loading || !shipmentInfo) ? 'not-allowed' : 'pointer',
              opacity: (!username || loading || !shipmentInfo) ? 0.6 : 1,
            }}
          >
            {loading ? '⌛ Processing...' : paymentType === 'pi_payment' ? '💸 Pay with Pi' : '📩 Send Order'}
          </button>

          {message && <p style={{ color: 'red', marginTop: '1rem' }}>{message}</p>}
        </>
      )}
    </div>
  );
}