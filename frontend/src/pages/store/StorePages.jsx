import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { api, API_BASE } from "../../api";
import { Heart, BadgeCheck, IndianRupee, RotateCcw, Check, Square } from "lucide-react";
import { Logo, ShopShell, StoreFooter } from "../../components/ShopShell";
import { money, products } from "../../data/catalog";
import "./store.css";

function ProductCard({ product, wishlisted, onWishlistChange }) {
  const productImage = product.image
  ? product.image.startsWith("http")
    ? product.image
    : `${API_BASE}${product.image}`
  : "";

  async function addToCart() {
    try {
      await api("/api/cart/", { method: "POST", body: JSON.stringify({ product_id: product.id, quantity: 1 }) });
      window.alert("Added to cart");
    } catch (error) { window.alert(error.message); }
  }
  async function toggleWishlist() {
    try {
      const data = await api("/api/wishlist/", { method: "POST", body: JSON.stringify({ product_id: product.id }) });
      onWishlistChange(product.id, data.message.startsWith("Added"));
      window.alert(data.message);
    } catch (error) { window.alert(error.message); }
  }
  return (
    <article className="catalog-card">
      <button
        className={`mini-heart ${wishlisted ? "active" : ""}`}
        onClick={toggleWishlist}
        aria-pressed={wishlisted}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wishlisted ? "♥" : "♡"}
      </button>
      <Link to={`/products/${product.id}`}><img src={product.image} alt={product.name} /></Link>
      <h3>{product.name}</h3><strong>{money(Number(product.price))}</strong><div className="stars">★★★★★</div>
      <button className="quick-cart" onClick={addToCart}>Add to Cart</button>
    </article>
  );
}

function Filters() {
  return (
    <aside className="filters">
      <h3>Categories</h3>{["Men", "Women", "Kids", "Innerwear", "Winter Wear", "Accessories"].map(x=><label key={x}><input type="checkbox" /> {x}</label>)}
      <h3>Price</h3><input className="range" type="range" min="0" max="3000" />
      <h3>Size</h3>{["S","M","L","XL","XXL"].map(x=><label key={x}><input type="checkbox" /> {x}</label>)}
      <h3>Color</h3><div className="colors"><i/><i/><i/><i/><i/></div>
    </aside>
  );
}

function Catalog({ search = false }) {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const category = params.get("category") || "";

  const categoryTitle = category
    ? category.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "";

  const [items, setItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  useEffect(() => {
    api("/api/wishlist/")
      .then((data) => setWishlistIds(new Set(data.items.map((item) => item.product.id))))
      .catch(() => setWishlistIds(new Set()));
  }, []);

  function updateWishlist(productId, added) {
    setWishlistIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (added) nextIds.add(productId);
      else nextIds.delete(productId);
      return nextIds;
    });
  }

  useEffect(() => {
    const apiQuery = search && query ? `?q=${encodeURIComponent(query)}` : "";

    api(`/products/api/${apiQuery}`)
      .then((data) => {
        let productList = data.products || [];

        if (category) {
          const selectedCategory = category
            .toString()
            .trim()
            .toLowerCase()
            .replaceAll(" ", "-");

          productList = productList.filter((product) => {
            const categoryValue = product.category || "";

            const possibleCategories = [
              categoryValue?.slug,
              categoryValue?.name,
              categoryValue,
            ];

            return possibleCategories.some((value) =>
              value
                ?.toString()
                .trim()
                .toLowerCase()
                .replaceAll(" ", "-") === selectedCategory
            );
          });
        }

        setItems(productList);
      })
      .catch((error) => {
        console.error("Product API failed:", error);
        setItems([]);
      });
  }, [query, search, category]);

  return (
    <ShopShell>
      <div className="catalog-layout">
        <Filters />
        <main className="catalog-main">
          <div className="page-heading">
            <div>
              <h1>{search ? `Results for "${query}"` : categoryTitle || "All Products"}</h1>
              <p>{items.length} products found</p>
            </div>

            <select>
              <option>Sort by: Popularity</option>
              <option>Price: Low to High</option>
            </select>
          </div>

          <div className="catalog-grid">
            {items.length === 0 ? (
              <p className="form-message">No products found.</p>
            ) : (
              items.map((p) => (
                <ProductCard
                  product={p}
                  wishlisted={wishlistIds.has(p.id)}
                  onWishlistChange={updateWishlist}
                  key={p.id}
                />
              ))
            )}
          </div>
        </main>
      </div>
      <StoreFooter />
    </ShopShell>
  );
}

export function ProductListing(){ return <Catalog/>; }
export function SearchResults(){ return <Catalog search/>; }

export function Register() {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm_password")) {
      setMessage("Passwords do not match");
      return;
    }
    try {
      const data = await api("/accounts/register/", {
        method: "POST",
        body: JSON.stringify({ username: form.get("username"), email: form.get("email"), password: form.get("password") }),
      });
      setMessage(data.message);
      setTimeout(() => navigate("/login"), 700);
    } catch (error) { setMessage(error.message); }
  }
  return (
    <div className="auth-page"><div className="auth-shade"/><Logo/><form className="register-card" onSubmit={submit}>
      <h2>Create Your Account</h2><p>Join Shree Shyam Hosiery</p>
      <input name="username" placeholder="Username" required />
      <input name="email" type="email" placeholder="Email Address" required />
      <input name="phone" placeholder="Mobile Number" />
      <input name="password" type="password" placeholder="Password" required />
      <input name="confirm_password" type="password" placeholder="Confirm Password" required />
      <label className="terms"><input type="checkbox"/> I agree to the Terms & Conditions</label>
      {message && <p className="form-message">{message}</p>}
      <button>Register</button><span>Already have an account? <Link to="/login">Login</Link></span>
    </form></div>
  );
}

export function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(products[0]);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/products/api/${id}/`)
      .then((data) => setProduct({
        ...data.product,
        image: data.product.image || products[0].image,
      }))
      .catch((requestError) => setError(requestError.message));
  }, [id]);

  async function addDetailToCart() {
    try {
      await api("/api/cart/", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity: qty }),
      });
      window.alert("Added to cart");
    } catch (requestError) {
      window.alert(requestError.message);
    }
  }

  return <ShopShell><main className="details-page">
    <div className="thumbs">{products.slice(0,4).map(p=><img key={p.id} src={p.image} alt=""/>)}</div>
    <div className="detail-image"><img src={product.image} alt={product.name}/></div>
    <section className="detail-copy"><p className="crumb">Home / Men / Checked Shirt</p><h1>{product.name}</h1><div className="stars"><small></small></div><h2>{money(product.price)} <del></del> <mark>30% OFF</mark></h2>
      <p>Premium cotton checked shirt designed for all-day comfort.</p><h4>Color: Black & White</h4><div className="swatches"><i/><i/><i/></div><h4>Size</h4><div className="sizes">{["S","M","L","XL","XXL"].map(x=><button key={x}>{x}</button>)}</div>
      <h4>Quantity</h4><div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}>-</button><span>{qty}</span><button onClick={()=>setQty(qty+1)}>+</button></div>
      {error && <p className="form-message">{error}</p>}
      <div className="detail-actions"><button onClick={addDetailToCart}>Add to Cart</button><Link to="/checkout">Buy Now</Link></div>
    </section>
    <div className="detail-notes"><h3>Product Details</h3>{product.description ? (
      <p>{product.description}</p>
    ) : ( <p>No product details added yet.</p>)
    }</div>
  </main><StoreFooter/></ShopShell>;
}

export function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/cart/")
      .then((data) => setItems(data.items))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);
  async function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) return;
    try {
      await api(`/api/cart/${itemId}/`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: newQuantity }),
      });
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  }
  
  async function removeItem(itemId) {
    try {
      await api(`/api/cart/${itemId}/`, { method: "DELETE" });
      setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  }

  const subtotal = items.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );

  if (loading) {
    return <p>Loading cart...</p>;
  }

  return (
    <ShopShell>
      <main className="simple-page">
        <h1>My Cart <small>({items.length} items)</small></h1>

        {items.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <div className="cart-layout">
            <div className="cart-table">
              <div className="table-head">
                <span>Product</span><span>Price</span><span>Quantity</span><span>Total</span>
              </div>
              {items.map((item) => (
                <div className="cart-row" key={item.id}>
                  <div>
                    <img src={item.product.image} alt={item.product.name} />
                    <span><b>{item.product.name}</b><small>Size: M | Color: Classic</small></span>
                  </div>
                  <b>{money(Number(item.product.price))}</b>
                  <div className="qty">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                  <b>{money(Number(item.product.price) * item.quantity)}</b>
                  <button className="remove-item" onClick={() => removeItem(item.id)}>Remove</button>
                </div>
              ))}
            </div>
            <aside className="summary">
              <p><span>Subtotal</span><b>{money(subtotal)}</b></p>
              <p><span>Shipping</span><b>Rs.60</b></p><hr />
              <p><span>Total</span><b>{money(subtotal + 60)}</b></p>
              <Link to="/checkout">Proceed to Checkout</Link>
            </aside>
          </div>
        )}
      </main>
    </ShopShell>
  );
}

export function Checkout(){
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [savedAddress, setSavedAddress] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api("/api/cart/")
      .then((data) => setItems(data.items))
      .catch((error) => setMessage(error.message));
  }, []);

  useEffect(() => {
  api("/api/orders/saved-address/")
    .then((data) => {
      if (data.address) {
        setSavedAddress(data.address);
      }
    })
    .catch(() => {});
  }, []);

  const total = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  );

  async function placeOrder(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await api("/api/orders/", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.get("full_name"),
          phone: form.get("phone"),
          address: form.get("address"),
          city: form.get("city"),
          state: form.get("state"),
          pincode: form.get("pincode"),
          landmark: form.get("landmark"),
        }),
      });
      navigate("/order-success", { state: { order: data.order } });
    } catch (error) {
      setMessage(error.message);
    }
  }

  return <ShopShell><form className="checkout-page" onSubmit={placeOrder}>
    <section><h2>Shipping Details</h2>
      <label>Full Name<input name="full_name" required defaultValue={savedAddress?.full_name || ""}/></label>
      <label>Mobile Number<input name="phone" required defaultValue={savedAddress?.phone || ""}/></label>
      <label>Address<input name="address" required defaultValue={savedAddress?.address || ""}/></label>
      <label>Landmark (Optional)
        <input
        name="landmark"
        placeholder="Landmark"
        defaultValue={savedAddress?.landmark || ""}
        />
      </label>

      <label>City
        <input
        name="city"
        placeholder="City"
        defaultValue={savedAddress?.city || ""}
        />
      </label>

      <label>State
        <input
        name="state"
        placeholder="State"
        defaultValue={savedAddress?.state || ""}
        />
      </label>

      <label>
        Pincode
        <input
          name="pincode"
          placeholder="Pincode"
          defaultValue={savedAddress?.pincode || ""}
        />
      </label>
    </section>
    <section><h2>Payment Method</h2>{["Cash on Delivery (COD)","UPI","Booked for Take away"].map((x,index)=><label className="payment" key={x}><input type="radio" name="pay" defaultChecked={index===0}/>{x}</label>)}</section>
    <aside className="order-summary"><h2>Order Summary</h2>
      {items.map(item=><div key={item.id}><img src={item.product.image} alt={item.product.name}/><span>{item.product.name} {"\u00D7"} {item.quantity}</span><b>{money(Number(item.product.price)*item.quantity)}</b></div>)}
      <hr/><p><span>Total</span><b>{money(total)}</b></p>
      {message && <p className="form-message">{message}</p>}
      <button className="place-order" type="submit" disabled={!items.length}>Place Order</button>
    </aside>
  </form></ShopShell>;
}

export function OrderSuccess(){
  const location = useLocation();
  const order = location.state?.order;
  const whatsappNumber = "919461483396";
  const productLines = order?.products?.map((item) =>
    `- ${item.name} x ${item.quantity} = Rs.${item.line_total}`
  ).join("\n") || "";
  const whatsappText = order ? encodeURIComponent(
    `New Order\nOrder ID: ${order.order_id}\nName: ${order.full_name}\nPhone: ${order.phone}\nAddress: ${order.address}\n\nProducts:\n${productLines}\n\nTotal: Rs.${order.total}`
  ) : "";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappText}`;

  return <ShopShell><main className="success-page"><div><Check></Check></div><h1>Order Placed Successfully!</h1><p>Thank you for shopping with us. Your order ID is <b>{order?.order_id || "#ORD1234"}</b>.</p>{order && <a href={whatsappUrl} target="_blank" rel="noreferrer">Send Order on WhatsApp</a>}<Link to="/orders">View My Orders</Link><Link className="light-link" to="/products">Continue Shopping</Link></main></ShopShell>
}

export function Wishlist(){
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/wishlist/")
      .then((data) => setItems(data.items))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);
  async function addToCart(productId) {
  try {
    await api("/api/cart/", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId,
        quantity: 1,
      }),
    });

    alert("Product added to cart");
  } catch (error) {
    alert(error.message);
  }
}


async function removeFromWishlist(productId) {
  try {
    await api("/api/wishlist/", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId,
      }),
    });

    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.id !== productId
      )
    );
  } catch (error) {
    alert(error.message);
  }}
  if (loading) {
    return <p>Loading wishlist...</p>;
  }

  return (
    <ShopShell>
      <main className="simple-page">
        <h1>
          My Wishlist <small>({items.length} items)</small>
        </h1>

        {items.length === 0 ? (
          <p>Your wishlist is empty.</p>
        ) : (
          <div className="wishlist-grid">
            {items.map((item) => (
              <article key={item.id}>
                <img
                  src={item.product.image}
                  alt={item.product.name}
                />

                <h3>{item.product.name}</h3>
                <b>Rs.{item.product.price}</b>

                <button onClick={() => addToCart(item.product.id)}>Add to Cart</button>
                <button
                  className="remove-item"
                  onClick={() => removeFromWishlist(item.product.id)}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        )}
      </main>
    </ShopShell>
  );
}

export function Orders(){
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/orders/")
      .then((data) => setRows(data.orders))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading orders...</p>;

  return <ShopShell><main className="simple-page"><h1>My Orders</h1>
    {error && <p className="form-message">{error}</p>}
    {!rows.length && !error ? <p>You have not placed any orders yet.</p> :
    <div className="orders-table"><div><b>Order ID</b><b>Date</b><b>Items</b><b>Total</b><b>Status</b><b>Action</b></div>
      {rows.map(order=><div key={order.id}>
        <span>{order.order_id}</span><span>{order.date}</span><span>{order.items}</span>
        <span>{money(Number(order.total))}</span><span className={`status ${order.status.replaceAll(" ","")}`}>{order.status}</span>
        <Link to={`/track-order?order=${order.id}`}>View Details</Link>
      </div>)}
    </div>}
  </main></ShopShell>
}

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/accounts/profile/"),
      api("/api/cart/").catch(() => ({ items: [] })),
      api("/api/wishlist/").catch(() => ({ items: [] })),
      api("/api/orders/").catch(() => ({ orders: [] })),
    ])
      .then(([profileData, cartData, wishlistData, orderData]) => {
        setUser(profileData.user);
        setCartItems(cartData.items || []);
        setWishlistItems(wishlistData.items || []);
        setOrders(orderData.orders || []);
      })
      .catch((requestError) => {
        setError(requestError.message);
        if (requestError.message === "Login required") {
          navigate("/login");
        }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function logoutUser() {
    try {
      await api("/login/logout/", { method: "POST" });
    } finally {
      navigate("/login");
    }
  }

  if (loading) {
    return (
      <ShopShell>
        <main className="account-page">
          <p>Loading account...</p>
        </main>
      </ShopShell>
    );
  }

  if (error) {
    return (
      <ShopShell>
        <main className="account-page">
          <p className="form-message">{error}</p>
        </main>
      </ShopShell>
    );
  }

  const displayName =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Customer";

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    displayName
  )}&background=821d25&color=fff&size=160`;

  return (
    <ShopShell>
      <main className="account-page">
        <section className="account-top">
          <img className="account-avatar" src={avatarUrl} alt={displayName} />

          <div>
            <h1>{displayName}</h1>
            <p>{user?.email}</p>
            <small>Welcome to your Shree Shyam account</small>
          </div>

          <button className="account-logout" type="button" onClick={logoutUser}>
            Logout
          </button>
        </section>

        <section className="account-boxes">
          <Link to="/orders" className="account-box">
            <span>Purchase History</span>
            <strong>{orders.length}</strong>
            <small>View all orders</small>
          </Link>

          <Link to="/wishlist" className="account-box">
            <span>Wishlist</span>
            <strong>{wishlistItems.length}</strong>
            <small>Saved products</small>
          </Link>

          <Link to="/cart" className="account-box">
            <span>Cart</span>
            <strong>{cartItems.length}</strong>
            <small>Items in cart</small>
          </Link>

          <Link to="/track-order" className="account-box">
            <span>Track Order</span>
            <strong>Track</strong>
            <small>Check order status</small>
          </Link>
        </section>

        <section className="recent-orders-panel">
          <div className="panel-title">
            <h2>Recent Purchases</h2>
            <Link to="/orders">View All</Link>
          </div>

          {orders.length === 0 ? (
            <p>You have not placed any orders yet.</p>
          ) : (
            <div className="recent-orders-list">
              {orders.slice(0, 4).map((order) => (
                <Link className="recent-order-row" to="/orders" key={order.id}>
                  <span>
                    <b>{order.order_id}</b>
                    <small>{order.date}</small>
                  </span>

                  <span>{order.items} items</span>
                  <strong>₹{Number(order.total).toLocaleString("en-IN")}</strong>
                  <em className={`status ${order.status.replaceAll(" ", "")}`}>
                    {order.status}
                  </em>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </ShopShell>
  );
}

export function TrackOrder(){
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");

  const steps = [
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];

  function cleanOrderId(value) {
    return value.replace("#ORD", "").replace("#", "").trim();
  }

  async function searchOrder(event) {
    event.preventDefault();
    setMessage("");

    const id = cleanOrderId(orderId);

    if (!id) {
      setMessage("Please enter order ID");
      return;
    }

    try {
      const data = await api(`/api/orders/${Number(id)}/`);
      setOrder(data.order);
    } catch (error) {
      setOrder(null);
      setMessage(error.message || "Order not found");
    }
  }

  useEffect(() => {
    if (!order?.id) return;

    const timer = setInterval(async () => {
      try {
        const data = await api(`/api/orders/${order.id}/`);
        setOrder(data.order);
      } catch {
        // silent refresh fail
      }
    }, 10000);

    return () => clearInterval(timer);
  }, [order?.id]);

  const activeIndex = order
    ? steps.findIndex((step) => step === order.status)
    : -1;

  return (
  <ShopShell>
      <main className="track-page">
        <h1>Track Your Order</h1>
        <p>Enter your Order ID to track your order status.</p>

        <form onSubmit={searchOrder}>
          <input
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            placeholder="Example: #ORD0001"
          />
          <button type="submit">Track Order</button>
        </form>

        {message && <p className="form-message">{message}</p>}

        {order && (
          <>
            <div className="track-summary">
              <h2>{order.order_id}</h2>
              <p>Date: {order.date}</p>
              <p>Status: {order.status}</p>
              <p>Total: Rs. {Number(order.total).toLocaleString("en-IN")}</p>
            </div>

            <div className="timeline">
              {steps.map((step, index) => (
                <div className={index <= activeIndex ? "done" : ""} key={step}>
                  <i>{index <= activeIndex ? "✓" : "□"}</i>
                  <b>{step}</b>
                  <small>{index <= activeIndex ? "Updated" : "Pending"}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </ShopShell>
  );
}

export function About(){
  return <ShopShell>
    <main className="about-page">
      <img src="https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85"/>
      <section>
        <span>About</span>
        <h1>Shree Shyam Hosiery</h1>
        <p>We are a trusted name in quality clothing, bringing comfort and style to families for generations.</p>
        <div className="about-benefits">
          <b><BadgeCheck size={20} /> Premium Quality</b>
          <b><IndianRupee size={18} /> Affordable Prices</b>
          <b><RotateCcw size={18} /> Easy Returns</b>
        </div>
        </section><article>
            <h2>Our Mission</h2>
            <p>To provide quality clothing with excellent customer service and create a joyful shopping experience.</p></article>
            </main><StoreFooter/></ShopShell>}

export function Contact(){
  return (
    <ShopShell>
      <main className="contact-page">
        <section>
          <h1>Get in Touch</h1>
          <p><Heart size={18} /> love to hear from you.</p>
          <h4>Address</h4>
          <p>1276, Sabji Mandi, Bhimganj Mandi, Kota, Rajasthan, India</p>
          <h4>Phone</h4>
          <p>+91 9461483396 , +91 9782051350</p>
          <h4>Email</h4>
          <p>shreeshyamkotashop@gmail.com</p>
        </section>
        <section>
          <h2>Store Support</h2>
          <p>For orders, password reset, product availability, or returns, please contact the store directly.</p>
          <h4>Business Hours</h4>
          <p>Monday to Sunday, 08:00 AM to 10:00 PM</p>
        </section>
      </main>
      <div className="map-placeholder">Shree Shyam Hosiery || SG STORE</div>
    </ShopShell>
  );
}
