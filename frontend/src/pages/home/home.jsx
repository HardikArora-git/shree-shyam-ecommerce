import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { api, API_BASE } from "../../api";
import "./home.css";

const categories = [
  ["Men", "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=300&q=80"],
  ["Women", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"],
  ["Kids", "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=300&q=80"],
  ["Innerwear", "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80"],
  ["Winter Wear", "https://images.unsplash.com/photo-1608234807905-4466023792f5?auto=format&fit=crop&w=300&q=80"],
  ["Accessories", "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=300&q=80"],
];

const products = [
  ["Classic Sweatshirt", "₹699", "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=500&q=85"],
  ["Women Cardigan", "₹799", "https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?auto=format&fit=crop&w=500&q=85"],
  ["Men Vest", "₹299", "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=500&q=85"],
  ["Cotton Socks", "₹149", "https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&w=500&q=85"],
  ["Kids Hoodie", "₹599", "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=500&q=85"],
];

function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [featured, setFeatured] = useState(products);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  // Load featured cards from Django; keep image fallbacks for incomplete records.
  useEffect(() => {
    api("/products/api/")
      .then((data) => {
        if (data.products.length) {
          setFeatured(data.products.slice(0, 5).map((product, index) => ({
            ...product,
            image: product.image ? product.image.startsWith("http") ? product.image: `${API_BASE}${product.image}`: products[index % products.length][2],
          })));
        }
      })
      .catch((error) => console.error("Could not load featured products", error));
  }, []);

  useEffect(() => {
    api("/api/wishlist/")
      .then((data) => setWishlistIds(new Set(data.items.map((item) => item.product.id))))
      .catch(() => setWishlistIds(new Set()));
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  async function addToCart(productId) {
    try {
      await api("/api/cart/", {
        method: "POST",
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      navigate("/cart");
    } catch (error) {
      window.alert(error.message);
      if (error.message === "Login required") navigate("/login");
    }
  }

  async function toggleWishlist(productId) {
    try {
      const result = await api("/api/wishlist/", {
        method: "POST",
        body: JSON.stringify({ product_id: productId }),
      });
      setWishlistIds((currentIds) => {
        const nextIds = new Set(currentIds);
        if (result.message.startsWith("Added")) nextIds.add(productId);
        else nextIds.delete(productId);
        return nextIds;
      });
      window.alert(result.message);
    } catch (error) {
      window.alert(error.message);
      if (error.message === "Login required") navigate("/login");
    }
  }

  return (
    <div className="storefront">
      <div className="announcement">
        <span>Welcome to Shree Shyam Hosiery</span>
        <div>
          <a href="/about">About Us</a>
          <Link to="/profile">My Account</Link>
          <a href="/track-order">Track Order</a>
        </div>
      </div>

      <header className="main-header">
        <Link className="brand" to="/">
          <span className="brand-mark">SS</span>
          <span><strong>Shree Shyam</strong><small>HOSIERY</small></span>
        </Link>
        <form className="search" onSubmit={submitSearch}>
          <input
            aria-label="Search products"
            placeholder="Search for products..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" aria-label="Search">⌕</button>
        </form>
        <div className="header-actions">
          <Link to="/wishlist">♡ <span>Wishlist</span></Link>
          <Link to="/cart">🛍 <span>Cart</span></Link>
        </div>
      </header>

      <nav className="nav-bar">
        {[["Home","/"],["Men", "/products?category=men"],
        ["Women", "/products?category=women"],
        ["Kids", "/products?category=kids"],
        ["Innerwear", "/products?category=innerwear"],
        ["Winter Wear", "/products?category=winter-wear"],
        ["Accessories", "/products?category=accessories"],
        ["Offers", "/products?category=offers"],
        ["Contact Us", "/contact"],].map(([label,path]) => (
          <Link className={label === "Home" ? "active" : ""} to={path} key={label}>
            {label}
          </Link>
        ))}
      </nav>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">NEW SEASON • 2026</span>
            <h1>Style that fits<br /><em>Every You</em></h1>
            <p>Premium quality clothing for men, women and kids.</p>
            <a className="primary-button" href="#products">Shop Now</a>
          </div>
          <div className="hero-photo" role="img" aria-label="Fashion collection" />
          <div className="hero-dots"><b /> <i /> <i /> <i /></div>
        </section>

        <section className="section" id="categories">
          <div className="section-title"><span /> <h2>Shop by Category</h2> <span /></div>
          <div className="category-grid">
            {categories.map(([name, image]) => (
              <Link className="category" to={`/products?category=${name.toLowerCase().replaceAll(" ", "-")}`} key={name}>
                <div><img src={image} alt={name} /></div>
                <strong>{name}</strong>
              </Link>
            ))}
          </div>
        </section>

        <section className="section products-section" id="products">
          <div className="section-title"><span /> <h2>Featured Products</h2> <span /></div>
          <div className="product-grid">
            {featured.map((product) => {
              const name = Array.isArray(product) ? product[0] : product.name;
              const price = Array.isArray(product)? product[1]:`Rs. ${Number(product.price).toLocaleString("en-IN")}`;
              const image = Array.isArray(product) ? product[2] : product.image;
              const id = Array.isArray(product) ? null : product.id;
              return (
              <article className="product-card" key={id || name}>
                <button
                  className={`heart ${id && wishlistIds.has(id) ? "active" : ""}`}
                  onClick={() => id && toggleWishlist(id)}
                  aria-pressed={Boolean(id && wishlistIds.has(id))}
                  aria-label={`${wishlistIds.has(id) ? "Remove" : "Add"} ${name} ${wishlistIds.has(id) ? "from" : "to"} wishlist`}
                >
                  {id && wishlistIds.has(id) ? "♥" : "♡"}
                </button>
                <Link to={id ? `/products/${id}` : "/products"} className="product-image"><img src={image} alt={name} /></Link>
                <div className="product-info">
                  <h3>{name}</h3>
                  <strong>{price}</strong>
                  <button className="cart-button" onClick={() => id ? addToCart(id) : navigate("/products")}>Add to Cart</button>
                </div>
              </article>
            )})}
          </div>
        </section>

        <section className="benefits">
          <div><b>☆</b><span><strong>Premium Quality</strong><small>Best quality products</small></span></div>
          <div><b>♢</b><span><strong>Affordable Prices</strong><small>Best prices for you</small></span></div>
          <div><b>↻</b><span><strong>Easy Returns</strong><small>Hassle-free returns</small></span></div>
          <div><b>☎</b><span><strong>Customer Support</strong><small>We are here to help</small></span></div>
        </section>
      </main>

      <footer id="about">
        <div><h3>Shree Shyam Hosiery</h3><p>Premium clothing for the entire family, crafted with care.</p><span className="social">◯ ◯ ◯</span></div>
        <div><h4>Quick Links</h4><a href="">Home</a><a href="about">About Us</a><a href="products">Products</a></div>
        <div><h4>Customer Service</h4><a id="track" href="/track-order">Track Order</a><a href="returns">Return & Refund</a><a href="faq">FAQ</a></div>
        <div><h4>Contact Us</h4><p>1276, Sabji Mandi, bhimganj Mandi<br />Kota, Rajasthan, India<br />+91 9461483396</p></div>
        <small className="copyright">© 2026 Shree Shyam Hosiery. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default Home;
