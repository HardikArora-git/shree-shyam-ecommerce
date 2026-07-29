import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api, API_BASE } from "../../api";
import "./login.css";

// forgot password page
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleForgotPassword(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setResetLink("");

    try {
      const data = await api("/login/forgot-password/", {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      setMessage(data.message);
      if (data.reset_link) setResetLink(data.reset_link);
    } catch (error) {
      setMessage(error.message || "Could not send reset link");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-overlay" />
      <section className="login-content">
        <Link className="login-brand" to="/">
          <span className="login-monogram">SS</span>
          <h1>Shree Shyam</h1>
          <p>HOSIERY</p>
        </Link>

        <div className="welcome">
          <h2>Forgot Password?</h2>
          <p>Password reset is handled by store admin</p>
        </div>

        <div className="login-card">
  <p className="login-message">
    Forgot your password? Please contact the store admin with your registered email or phone number.
  </p>

  <p className="create-account">
    Remember password? <Link to="/login">Back to login</Link>
  </p>
</div>
      </section>
    </main>
  );
}



// login page
function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await api("/login/", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      navigate("/");
    } catch (error) {
      setMessage(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-overlay" />
      <section className="login-content">
        <Link className="login-brand" to="/">
          <span className="login-monogram">SS</span>
          <h1>Shree Shyam</h1>
          <p>HOSIERY</p>
        </Link>

        <div className="welcome">
          <h2>Welcome Back!</h2>
          <p>Login to access your account</p>
        </div>

        <form className="login-card" onSubmit={handleSubmit}>
          <label>
            <span></span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Username / Email"
              autoComplete="username"
              required
            />
          </label>

          <label>
            <span></span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              required
            />
            <button className="show-password" type="button" onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? "👁" : "👁"}
            </button>
          </label>

          <Link className="forgot" to="/forgot-password">Forgot Password?</Link>
          {message && <p className="login-message">{message}</p>}

          <button className="login-button" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="create-account">New customer? <Link to='/register'>Create an account</Link>
          </p>

          <div className="or"><span />OR<span /></div>
          <a className="staff-button" href={`${API_BASE}/admin/`}>&nbsp; Login as Staff</a>
        </form>

        <p className="login-footer">© 2026 Shree Shyam Hosiery. All Rights Reserved.</p>
      </section>
    </main>
  );
}

export default Login;

