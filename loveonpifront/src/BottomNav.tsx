import './BottomNav.css';
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function BottomNav() {
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const update = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.length);
    };
    update();
    window.addEventListener('cartUpdated', update);
    return () => window.removeEventListener('cartUpdated', update);
  }, []);

  const icon = (name: string, alt: string, path: string, showBadge = false) => (
    <Link to={path} className={location.pathname === path ? 'active' : ''} style={{ position: 'relative' }}>
      <img src={`${process.env.PUBLIC_URL}/icons/${name}.png`} alt={alt} className="nav-icon" />
      {showBadge && cartCount > 0 && (
        <span className="cart-badge">{cartCount}</span>
      )}
    </Link>
  );

  return (
    <div className="bottom-nav">
      {icon("home", "Home", "/")}
      {icon("products", "Products", "/products")}
      {icon("cart", "Cart", "/cart", true)}
      {icon("contacts", "Contacts", "/contact")}
      {icon("profile", "Profile", "/profile")}
    </div>
  );
}
