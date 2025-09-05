import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const [cart, setCart] = useState<any[]>([]);
  const piRate = parseFloat(localStorage.getItem("piRate") || "1");
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(savedCart);
  }, []);

  const removeFromCart = (id: number, size: string | undefined) => {
    const updated = cart.filter(p => !(p.id === id && p.size === size));
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const totalUSD = cart.reduce((sum, p) => sum + parseFloat(p.price_usd), 0);
  const totalPi = totalUSD / piRate;

  return (
    <div style={styles.container}>
      <h2 style={{ color: "yellow" }}>Your Cart</h2>

      {cart.length === 0 ? (
        <p style={{ color: "white" }}>🛒 Your cart is empty.</p>
      ) : (
        <>
          <ul style={styles.list}>
            {cart.map((item, index) => (
              <li key={`${item.id}-${item.size || index}`} style={styles.item}>
                <img src={`https://loveonpi.com${item.image_url}`} style={styles.image} />
                <div style={styles.info}>
                  <p>
                    {item.name}
                    {item.size && (
                      <span style={{ color: "#0ff", marginLeft: "0.5rem" }}>({item.size})</span>
                    )}
                  </p>
                  <p>
                    ${parseFloat(item.price_usd).toFixed(2)} ≈ {(item.price_usd / piRate).toFixed(2)} Pi
                  </p>
                  <button onClick={() => removeFromCart(item.id, item.size)} style={styles.remove}>Remove</button>
                </div>
              </li>
            ))}
          </ul>

          <div style={styles.total}>
            <p><strong>Total: ${totalUSD.toFixed(2)}</strong></p>
            <p><strong>≈ {totalPi.toFixed(2)} Pi</strong></p>

            <button onClick={clearCart} style={styles.clear}>🧹 Delete</button>

            <button
              onClick={() => navigate("/checkout")}
              style={styles.checkout}
            >
              📩 Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '2rem',
    textAlign: 'center',
    color: 'white',
  },
  list: {
    listStyle: 'none',
    padding: 0,
  },
  item: {
    display: 'flex',
    background: '#001f3f',
    marginBottom: '1rem',
    borderRadius: '10px',
    padding: '1rem',
    boxShadow: '0 0 8px #00f0ff99',
  },
  image: {
    width: '80px',
    height: '80px',
    objectFit: 'cover',
    borderRadius: '8px',
    marginRight: '1rem',
  },
  info: {
    flex: 1,
    textAlign: 'left',
  },
  remove: {
    background: '#f00',
    border: 'none',
    padding: '6px 10px',
    borderRadius: '6px',
    color: 'white',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  clear: {
    marginTop: '1rem',
    background: '#00f0ff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    color: '#000',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginRight: '10px',
  },
  checkout: {
    marginTop: '1rem',
    background: '#ffea00',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  total: {
    marginTop: '2rem',
    fontSize: '1.2rem',
  },
};
