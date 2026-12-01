
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";

function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleLogin(event) {
        event.preventDefault();

        setLoading(true);
        setError("");

        fetch("https://mern-portfolio-ai5s.onrender.com/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok) {
                        throw new Error(data.message || "Login failed");
                    }

                    return data;
                });
            })
            .then(function (data) {
                const token = data.token || data.accessToken;

                if (!token) {
                    throw new Error("Authentication token not received");
                }

                localStorage.setItem("adminToken", token);
                navigate("/admin/dashboard");
            })
            .catch(function (error) {
                setError(error.message);
            })
            .finally(function () {
                setLoading(false);
            });
    }

    return (
        <div className="admin-page">

            <div className="login-card">

                <a href="/" className="admin-logo">
                    Sagun<span>.</span>
                </a>

                <p className="admin-label">ADMINISTRATION</p>

                <h1>Welcome Back</h1>

                <p className="admin-subtitle">
                    Login to manage your portfolio.
                </p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="admin@example.com"
                        value={email}
                        onChange={function (event) {
                            setEmail(event.target.value);
                        }}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={function (event) {
                            setPassword(event.target.value);
                        }}
                        required
                    />

                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login to Dashboard"}
                    </button>

                </form>

                <a href="/" className="back-home">
                    ← Back to Portfolio
                </a>

            </div>

        </div>
    );
}

export default AdminLogin;
