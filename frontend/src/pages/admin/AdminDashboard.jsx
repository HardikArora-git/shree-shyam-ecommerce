import { products, money } from "../../data/catalog";
import "./admin.css";

// Demo data: abhi ye static hai.
// Future me yahi data Django API se fetch kar sakte hain.
const stats = [
  { label: "Total Orders", value: "1,245", change: "+12%" },
  { label: "Total Sales", value: "₹2,45,678", change: "+18%" },
  { label: "Customers", value: "856", change: "+6%" },
  { label: "Products", value: "320", change: "+8%" },
];

const menuItems = [
  "Dashboard",
  "Products",
  "Categories",
  "Orders",
  "Customers",
  "Coupons",
];

const recentOrders = [
  { id: "#ORD1234", customer: "Rahul Sharma", amount: "₹2,257", status: "Delivered" },
  { id: "#ORD1233", customer: "Priya Jain", amount: "₹1,299", status: "Shipped" },
  { id: "#ORD1232", customer: "Amit Verma", amount: "₹3,499", status: "Processing" },
  { id: "#ORD1231", customer: "Neha Gupta", amount: "₹699", status: "Cancelled" },
];

function StatusBadge({ status }) {
  return <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>;
}

export default function AdminDashboard() {
  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <h2>Shree Shyam</h2>
        <p>Admin Panel</p>

        <nav>
          {menuItems.map((item) => (
            <a className={item === "Dashboard" ? "active" : ""} href="#admin" key={item}>
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Dashboard</h1>
            <p>Store orders, sales aur products ka quick overview.</p>
          </div>

          <div className="admin-user">
            <span>Admin</span>
            <small>Super Admin</small>
          </div>
        </header>

        <section className="stats-grid" aria-label="Store statistics">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.change} this month</small>
            </article>
          ))}
        </section>

        <section className="dashboard-grid">
          <article className="panel">
            <div className="panel-heading">
              <h3>Sales Overview</h3>
              <span>Last 7 days</span>
            </div>

            <div className="simple-chart line-chart" aria-label="Sales chart">
              {[35, 48, 42, 66, 57, 88, 76].map((height, index) => (
                <i style={{ height: `${height}%` }} key={index} />
              ))}
            </div>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h3>Orders Overview</h3>
              <span>Weekly</span>
            </div>

            <div className="simple-chart bar-chart" aria-label="Orders chart">
              {[45, 75, 60, 70, 95, 80].map((height, index) => (
                <i style={{ height: `${height}%` }} key={index} />
              ))}
            </div>
          </article>
        </section>

        <section className="dashboard-grid bottom-grid">
          <article className="panel">
            <div className="panel-heading">
              <h3>Recent Orders</h3>
              <a href="#orders">View all</a>
            </div>

            <div className="orders-table">
              <div className="table-row table-head">
                <span>Order ID</span>
                <span>Customer</span>
                <span>Amount</span>
                <span>Status</span>
              </div>

              {recentOrders.map((order) => (
                <div className="table-row" key={order.id}>
                  <span>{order.id}</span>
                  <span>{order.customer}</span>
                  <span>{order.amount}</span>
                  <StatusBadge status={order.status} />
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h3>Top Selling Products</h3>
              <a href="#products">Manage</a>
            </div>

            <div className="top-products">
              {products.slice(0, 4).map((product) => (
                <div className="top-product" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div>
                    <strong>{product.name}</strong>
                    <small>Best seller</small>
                  </div>
                  <b>{money(product.price)}</b>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
