// Admin.tsx ottimizzato con template predefiniti

import React, { useState, useEffect } from "react";
import axios from "axios";

const BASE_URL = "https://loveonpi.com";

const categories = [
  "tekcover", "magliette", "felpe", "cappelli", "borracce",
  "shopping", "zaini", "stickers", "poster"
];

const templates: { [key: string]: { title: string; description: string; price: number }[] } = {
  magliette: [
    {
      title: "Unisex organic cotton t-shirt",
      description: `This high-quality Organic Cotton T-Shirt is made of 100% organic ring-spun cotton—perfect for eco-conscious shoppers. The shirt is extra comfortable.\n\n- 100% organic ring-spun cotton\n- Certified under GOTS, OCS\n- OEKO-TEX Standard 100 & PETA-Approved Vegan`,
      price: 35
    },
    {
      title: "Unisex classic tee",
      description: `The Unisex Classic Tee gives a rich and structured look to the classic t-shirt and works great for layered streetwear outfits.\n\n- 100% cotton\n- Sport Grey: 90% cotton, 10% polyester\n- Ash Grey: 99% cotton, 1% polyester\n- Heather: 50% cotton, 50% polyester`,
      price: 25
    },
    {
      title: "Recycled unisex basketball jersey",
      description: `Made with recycled polyester fabric, this jersey is designed to keep sports fans cool and dry even in the heat of competition.`,
      price: 46
    },
    {
      title: "Men's Tank Top",
      description: `The Men’s Staple Tank Top is made of high-quality durable materials.`,
      price: 42
    }
  ],
  felpe: [
    {
      title: "Unisex Hoodie",
      description: `Classic unisex hoodie with a front pouch pocket and matching flat drawstrings. The 100% cotton exterior makes this hoodie soft to the touch.`,
      price: 48
    },
    {
      title: "Unisex heavy blend zip hoodie",
      description: `Made from soft fleece inside and outside, the Unisex Heavy Blend Zip Hoodie combines functionality and style. This hoodie has a premium-feel metal zipper, front pockets`,
      price: 62
    }
  ],
  cappelli: [
    {
      title: "Visor",
      description: `Protect your eyes from the sun with this stylish visor! Made out of polyester and spandex blend, the visor is soft, quick-drying, and perfect for both sports activities or just a casual stroll.`,
      price: 46
    },
    {
      title: "Old School Bucket Hat",
      description: `This Bucket Hat is a perfect combination of comfort and style. Its popularity started as a trend but the hat's now become a go-to accent for streetwear and casual outfits.`,
      price: 49
    },
    {
      title: "Dad Hat",
      description: `Dad hats aren't just for dads—this cap is trendy and stylish. It has an unstructured form, a curved visor, and an adjustable buckle strap. Comfort + style = win/win!`,
      price: 43
    }
  ]
};

const Admin = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/products`);
      setProducts(res.data);
    } catch (error) {
      console.error("Errore caricamento prodotti:", error);
    }
  };

  const handleTemplateSelect = (template: any) => {
    setName(template.title);
    setDescription(template.description);
    setPrice(template.price.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!imageFile) return setMessage("❌ Nessuna immagine selezionata");

      const formData = new FormData();
      formData.append("image", imageFile);

      const uploadRes = await axios.post(`${BASE_URL}/api/upload-image`, formData, {
        headers: {
          authorization: "@erpizzaolo"
        }
      });
      const imageUrl = uploadRes.data.imageUrl;

      await axios.post(`${BASE_URL}/api/products`, {
        name,
        description,
        price_usd: parseFloat(price),
        category,
        image_url: imageUrl,
      }, {
        headers: {
          authorization: "@erpizzaolo"
        }
      });

      setMessage("✅ Prodotto aggiunto con successo!");
      setName("");
      setDescription("");
      setPrice("");
      setCategory(categories[0]);
      setImageFile(null);
      fetchProducts();
    } catch (error: any) {
      const detailed = error.response?.data?.error || error.message;
      console.error("Errore dettagliato:", detailed);
      setMessage("❌ Errore: " + detailed);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`${BASE_URL}/api/products/${id}`, {
        headers: {
          authorization: "@erpizzaolo"
        }
      });
      fetchProducts();
    } catch (error) {
      console.error("Errore eliminazione prodotto:", error);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Admin – Aggiungi Prodotto</h2>

      {templates[category] && (
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ color: "#0ff" }}>Scegli un modello per {category}:</label>
          <select
            onChange={(e) => {
              const selected = templates[category][parseInt(e.target.value)];
              handleTemplateSelect(selected);
            }}
            defaultValue=""
            style={styles.input}
          >
            <option value="" disabled>Seleziona un template</option>
            {templates[category].map((t, i) => (
              <option key={i} value={i}>{t.title}</option>
            ))}
          </select>
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Nome prodotto"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={styles.input}
        />
        <textarea
          placeholder="Descrizione"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          style={{ ...styles.input, height: "80px" }}
        />
        <input
          type="number"
          placeholder="Prezzo in USD"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          style={styles.input}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={styles.input}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          required
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Aggiungi Prodotto</button>
      </form>

      {message && <p style={{ color: message.startsWith("✅") ? "#0f0" : "#f00" }}>{message}</p>}

      <h3 style={{ marginTop: "2rem" }}>Prodotti esistenti</h3>
      <div style={styles.grid}>
        {products.map((product) => (
          <div key={product.id} style={styles.card}>
            <img src={`https://loveonpi.com${product.image_url}`} alt={product.name} style={styles.image} />
            <h4>{product.name}</h4>
            <p>{product.description}</p>
            <p><strong>${parseFloat(product.price_usd).toFixed(2)}</strong></p>
            <p style={{ color: "#0ff" }}>{product.category}</p>
            <button onClick={() => handleDelete(product.id)} style={styles.delete}>🗑️ Elimina</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: { padding: "2rem", textAlign: "center" },
  form: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
    maxWidth: "400px",
    margin: "0 auto",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #00f0ff",
    background: "#001f3f",
    color: "#00f0ff",
  },
  button: {
    background: "#ffea00",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "1rem",
    padding: "1rem",
  },
  card: {
    background: "#001f3f",
    padding: "1rem",
    borderRadius: "10px",
    color: "white",
    boxShadow: "0 0 10px #00f0ff99",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  image: {
    width: "100%",
    maxWidth: "150px",
    height: "auto",
    borderRadius: "8px",
    marginBottom: "0.5rem",
  },
  delete: {
    marginTop: "0.5rem",
    background: "#f00",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    color: "white",
    cursor: "pointer",
  },
};

export default Admin;
