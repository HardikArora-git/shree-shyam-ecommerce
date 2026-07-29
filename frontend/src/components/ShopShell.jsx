import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { Search, Heart, ShoppingCart } from "lucide-react";
import "./shop-shell.css";


const nav = [
  ["Home", "/"], ["Men", "/products?category=men"], ["Women", "/products?category=women"], ["Kids", "/products?category=kids"],
  ["Innerwear", "/products?category=innerwear"], ["Winter Wear", "/products?category=winter-wear"], ["Accessories", "/products?category=accessories"],
  ["Offers", "/products?category=offers"], ["Contact Us", "/contact"],
];

export function Logo() {
  return (
    <Link className="shell-logo" to="/">
      <span>SS</span>
      <div><strong>Shree Shyam</strong><small>HOSIERY</small></div>
    </Link>
  );
}

export function ShopShell({ children, compact = false }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  // Search stays inside React, so the browser does not reload the application.
  function submitSearch(event) {
    event.preventDefault();
    const cleanQuery = query.trim();
    if (cleanQuery) navigate(`/search?q=${encodeURIComponent(cleanQuery)}`);
  }

  return (
    <div className={`shop-shell ${compact ? "compact" : ""}`}>
      <header className="shell-header">
        <Logo />
        <form className="shell-search" onSubmit={submitSearch}>
          <input
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for products..."
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search"><Search size={18} /></button>
        </form>
        <div className="shell-actions">
          <Link to="/wishlist"><Heart size={18} /> <span>Wishlist</span></Link>
          <Link to="/cart"><ShoppingCart size={18} /> <span>Cart</span></Link>
        </div>
      </header>
      <nav className="shell-nav">
        {nav.map(([label, path]) => <NavLink key={label} to={path}>{label}</NavLink>)}
      </nav>
      {children}
    </div>
  );
}

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <div><h3>Shree Shyam Hosiery</h3><p>Quality clothing for every member of your family.</p></div>
      <div><h4>Quick Links</h4><Link to="/">Home</Link><Link to="/products">Products</Link><Link to="/contact">Contact</Link></div>
      <div><h4>Customer Care</h4><Link to="/track-order">Track Order</Link><Link to="/orders">My Orders</Link><Link to="/profile">My Account</Link></div>
      <div><h4>Contact</h4><p>+91 9461483396 <br />shreeshyam.in</p></div>
    </footer>
  );
}
