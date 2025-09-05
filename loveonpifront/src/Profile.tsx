import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BASE_URL = "https://loveonpi.com/api";

export default function Profile() {
  const [username] = useState<string | null>(localStorage.getItem('pi_username'));
  const [formVisible, setFormVisible] = useState(false);
  const [shipmentInfo, setShipmentInfo] = useState<any>(null);

  const fetchShipmentInfo = async () => {
    if (username) {
      try {
        const res = await axios.get(`${BASE_URL}/shipment/${encodeURIComponent(username)}`, {
          headers: { 'X-PI-Username': username }
        });
        setShipmentInfo(res.data);
      } catch (error) {
        alert("No shipment info found.");
        setShipmentInfo(null);
      }
    }
  };

  useEffect(() => {
    fetchShipmentInfo();
  }, [username]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setShipmentInfo((prev: any) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    const payload = {
      pi_username: username,
      ...shipmentInfo
    };

    alert("\ud83d\udd0d Payload che stai per inviare:\n" + JSON.stringify(payload, null, 2));

    try {
      const res = await axios.post(`${BASE_URL}/shipment`, payload, {
        headers: { 'X-PI-Username': username }
      });

      alert("\u2705 Risposta dal server:\n" + JSON.stringify(res.data, null, 2));

      setFormVisible(false);
      fetchShipmentInfo();
    } catch (err: any) {
      console.error("Save error:", err);

      let msg = "\u274c Errore durante il salvataggio.\n";
      if (err.response?.data?.error) {
        msg += `Server says: ${err.response.data.error}`;
      } else if (err.response) {
        msg += `Status ${err.response.status}: ${JSON.stringify(err.response.data)}`;
      } else if (err.message) {
        msg += `Client error: ${err.message}`;
      }

      alert(msg);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '2rem', color: 'cyan' }}>
      {username ? (
        <>
          <p style={{ fontSize: '1.2rem', color: 'lime' }}>Hey, {username}</p>

          <button onClick={() => setFormVisible(true)} style={buttonStyle}>Update Shipping Info</button>
          <button onClick={fetchShipmentInfo} style={buttonStyle}>Check Shipping Info</button>

          {formVisible && (
            <div style={{ maxWidth: 400, margin: '1rem auto', textAlign: 'left' }}>
              <input type="text" name="full_name" placeholder="Full Name" value={shipmentInfo?.full_name || ''} onChange={handleChange} style={inputStyle} />
              <input type="text" name="address" placeholder="Address" value={shipmentInfo?.address || ''} onChange={handleChange} style={inputStyle} />
              <input type="text" name="city" placeholder="City" value={shipmentInfo?.city || ''} onChange={handleChange} style={inputStyle} />
              <input type="text" name="zip" placeholder="ZIP Code" value={shipmentInfo?.zip || ''} onChange={handleChange} style={inputStyle} />
              <input type="text" name="country" placeholder="Country" value={shipmentInfo?.country || ''} onChange={handleChange} style={inputStyle} />

              <label style={{ color: 'white' }}>Preferred Contact Method</label>
              <select name="contact_method" value={shipmentInfo?.contact_method || 'telegram'} onChange={handleChange} style={inputStyle}>
                <option value="telegram">Telegram</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="email">Email</option>
              </select>
              <input type="text" name="contact_value" placeholder="Your Contact ID" value={shipmentInfo?.contact_value || ''} onChange={handleChange} style={inputStyle} />

              <button onClick={handleSubmit} style={buttonStyle}>Save Info</button>
            </div>
          )}

          {shipmentInfo && !formVisible && (
            <div style={{ marginTop: 20 }}>
              <p><strong>Name:</strong> {shipmentInfo.full_name}</p>
              <p><strong>Address:</strong> {shipmentInfo.address}, {shipmentInfo.city}, {shipmentInfo.zip}, {shipmentInfo.country}</p>
              <p><strong>Contact:</strong> {shipmentInfo.contact_method} – {shipmentInfo.contact_value}</p>
            </div>
          )}

          {username === '@erpizzaolo' && (
            <div style={{ marginTop: 30 }}>
              <h2 style={{ color: 'yellow' }}>Admin Panel</h2>
            </div>
          )}
        </>
      ) : (
        <p style={{ fontSize: '1.1rem' }}>Login first from Home</p>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  marginBottom: '10px',
  borderRadius: '8px',
  border: '1px solid #00f0ff',
  background: '#001f3f',
  color: '#00f0ff',
};

const buttonStyle: React.CSSProperties = {
  background: '#ffea00',
  border: 'none',
  padding: '10px 20px',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 'bold',
  margin: '10px'
};
