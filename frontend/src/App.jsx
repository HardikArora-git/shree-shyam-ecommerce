import { Route, Routes } from "react-router";
import Home from "./pages/home/home";
import Login, {ForgotPassword} from "./pages/login/login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import NotFound from "./pages/NotFound";
import {
  About,
  Cart,
  Checkout,
  Contact,
  OrderSuccess,
  Orders,
  ProductDetails,
  ProductListing,
  Profile,
  Register,
  SearchResults,
  TrackOrder,
  Wishlist,
} from "./pages/store/StorePages";

// App.jsx ka kaam sirf routing handle karna hai.
// Page ka design/code uske apne folder me rahega, jaise:
// Login page -> src/pages/login/login.jsx + login.css
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/products" element={<ProductListing />} />
      <Route path="/search" element={<SearchResults />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/track-order" element={<TrackOrder />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/dashboard" element={<AdminDashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
