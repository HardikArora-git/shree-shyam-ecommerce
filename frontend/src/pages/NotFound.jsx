import { Link } from "react-router";
import { ShopShell } from "../components/ShopShell";

export default function NotFound() {
  return (
    <ShopShell>
      <main className="success-page">
        <div>404</div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/">Back to Home</Link>
      </main>
    </ShopShell>
  );
}
