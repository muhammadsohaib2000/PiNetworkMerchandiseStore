import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BASE_URL = "https://loveonpi.com";

const categories = [
  { id: 'tshirt', name: 'T-Shirts', icon: 'tshirt.png' },
  { id: 'tekcover', name: 'Cover Iphone & Samsung', icon: 'cover.png' },
  { id: 'giftcard', name: 'GiftCard Not Available', icon: 'giftcard.png' },
  { id: 'cappelli', name: 'Hat', icon: 'hat.png' },
  { id: 'home', name: 'Utility & Home', icon: 'utility.png' },
  { id: 'borracce', name: 'Bottle & Cup', icon: 'bottle.png' },
  { id: 'stickers', name: 'Sticker & QRCode', icon: 'stickers.png' },
  { id: 'shopping', name: 'Backpack & Shopping Bag', icon: 'bag.png' },
];

export default function Products() {
  const [selected, setSelected] = useState<string | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const piRate = parseFloat(localStorage.getItem("piRate") || "1");

  useEffect(() => {
    if (selected) fetchProducts();
  }, [selected]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/products`);
      let filtered = res.data;
      if (selected === 'tshirt') {
        filtered = res.data.filter((p: any) => p.category === 'magliette' || p.category === 'felpe');
      } else {
        filtered = res.data.filter((p: any) => p.category === selected);
      }
      setProducts(filtered);
    } catch (error) {
      console.error("Error loading products:", error);
    }
  };

  const closeModal = () => setSelectedProduct(null);

  const addToCart = (product: any) => {
  const size = product.size || null;

  if ((product.category === 'magliette' || product.category === 'felpe') && !size) {
    alert("⚠️ Please select a size before adding to cart.");
    return;
  }

  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  // Nuovo oggetto da salvare con taglia inclusa
  const productToSave = {
    id: product.id,
    name: product.name,
    description: product.description,
    price_usd: product.price_usd,
    category: product.category,
    image_url: product.image_url,
    size: size // salva la taglia
  };

  const exists = cart.find((p: any) => p.id === productToSave.id && p.size === size);
  if (!exists) {
    cart.push(productToSave);
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));
    alert("🛒 Product added to cart!");
  } else {
    alert("✅ This product (same size) is already in your cart");
  }

  closeModal();
};


  return (
    <div style={styles.container}>
      {!selected ? (
        <>
          <h2 style={styles.title}>Category</h2>
          <div style={styles.grid}>
            {categories.map(cat => (
              <div key={cat.id} style={styles.card} onClick={() => setSelected(cat.id)}>
                <img src={`/piapp/icons/${cat.icon}`} alt={cat.name} style={styles.icon} />
                <p>{cat.name}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <h3 style={styles.title}>Products: {selected}</h3>
          <button style={styles.back} onClick={() => setSelected(null)}>← Back</button>
          <div style={styles.products}>
            {products.map(product => (
              <div key={product.id} style={styles.card} onClick={() => setSelectedProduct(product)}>
                <img src={`${BASE_URL}${product.image_url}`} style={styles.image} />
                <p>{product.name}</p>
                <p style={{ fontSize: 12 }}>
                  ${parseFloat(product.price_usd).toFixed(2)} ≈ {(product.price_usd / piRate).toFixed(2)} Pi
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      {selectedProduct && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <img src={`${BASE_URL}${selectedProduct.image_url}`} style={styles.modalImage} />
            <h3>{selectedProduct.name}</h3>
            <p style={{ color: '#0ff' }}>{selectedProduct.description}</p>
            <p><strong>${selectedProduct.price_usd}</strong> ≈ {(selectedProduct.price_usd / piRate).toFixed(2)} Pi</p>

            {(selectedProduct.category === 'magliette' || selectedProduct.category === 'felpe') && (
              <select
                value={selectedProduct.size || ''}
                onChange={(e) => setSelectedProduct({ ...selectedProduct, size: e.target.value })}
                style={{
                  padding: "10px",
                  marginBottom: "1rem",
                  borderRadius: "8px",
                  border: "1px solid #00f0ff",
                  background: "#001f3f",
                  color: "#00f0ff",
                  width: "100%",
                }}
              >
                <option value="" disabled>Select size</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
            )}

            <button style={styles.addButton} onClick={() => addToCart(selectedProduct)}>🛒 Add to Cart</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: { padding: "1rem", textAlign: "center" },
  title: { color: "yellow", marginBottom: "1rem" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "1rem",
  },
  card: {
    background: "#001f3f",
    padding: "1rem",
    borderRadius: "10px",
    color: "white",
    boxShadow: "0 0 8px #00f0ff99",
    cursor: "pointer",
  },
  icon: { width: "100%", maxWidth: "80px", marginBottom: "0.5rem" },
  back: {
    margin: "1rem auto",
    padding: "6px 12px",
    background: "#00f0ff",
    border: "none",
    borderRadius: "8px",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  },
  products: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "1rem",
    padding: "1rem 0",
  },
  image: {
    width: "100%",
    maxWidth: "100px",
    height: "auto",
    marginBottom: "0.5rem",
    borderRadius: "6px",
  },
  modalOverlay: {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0, 0, 0, 0.8)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  modal: {
    background: "#001f3f",
    padding: "2rem",
    borderRadius: "12px",
    maxWidth: "90%",
    textAlign: "center",
    color: "white",
    boxShadow: "0 0 20px #00f0ff",
  },
  modalImage: {
    width: "100%",
    maxWidth: "200px",
    height: "auto",
    marginBottom: "1rem",
    borderRadius: "8px",
  },
  addButton: {
    marginTop: "1rem",
    background: "#ffea00",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
