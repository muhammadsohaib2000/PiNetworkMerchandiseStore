import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BottomNav from './BottomNav';
import Cart from './Cart'; // ⬅️ in alto
import Home from './Home';
import Profile from './Profile'; // 👈 Nuova pagina
import './App.css';
import Admin from './Admin'; // 👈 importa
import Products from './Products';
import Checkout from './Checkout'; // 👈 importa la pagina Checkout



declare global {
  interface Window {
    Pi: any;
  }
}

function App() {
  useEffect(() => {
    if (window.Pi) {
      window.Pi.init({
        version: '2.0',
        sandbox: false,
      });
    }
  }, []);

  return (
    <Router>
      <div style={{ paddingBottom: '100px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}

export default App;

