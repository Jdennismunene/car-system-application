
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  CarFront,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import carzLogo from "../../assets/carz-brand.png";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const ACCOUNTS_URL = `${API_BASE_URL}/accounts`;

interface LoginResponse {
  access: string;
  refresh: string;
}

interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  role: "CUSTOMER" | "DEALER" | "DRIVER" | "ADMIN";
  date_joined: string;
}

async function readResponse(response: Response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}

function Login() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const ctx = gsap.context(() => {
      gsap.from(".login-visual", {
        opacity: 0,
        x: -50,
        duration: 1,
        ease: "power3.out",
      });

      gsap.from(".login-card", {
        opacity: 0,
        x: 50,
        y: 20,
        duration: 1,
        delay: 0.15,
        ease: "power3.out",
      });
    }, page);

    return () => ctx.revert();
  }, []);

  const getDashboardPath = (role: UserProfile["role"]) => {
    switch (role) {
      case "CUSTOMER":
        return "/dashboard";
      case "DEALER":
        return "/dealer";
      case "DRIVER":
        return "/driver";
      case "ADMIN":
        return "/admin";
      default:
        return "/";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const loginResponse = await fetch(`${ACCOUNTS_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const loginData = await readResponse(loginResponse);

      if (!loginResponse.ok) {
        throw new Error(
          (loginData as { detail?: string }).detail ||
            "Invalid email or password. Please try again.",
        );
      }

      const tokens = loginData as LoginResponse;

      if (!tokens.access || !tokens.refresh) {
        throw new Error("The server did not return valid login tokens.");
      }

      const profileResponse = await fetch(`${ACCOUNTS_URL}/profile/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokens.access}`,
          "Content-Type": "application/json",
        },
      });

      const profileData = await readResponse(profileResponse);

      if (!profileResponse.ok) {
        throw new Error(
          (profileData as { detail?: string }).detail ||
            "Login succeeded, but your profile could not be retrieved.",
        );
      }

      const user = profileData as UserProfile;

      if (!user.id || !user.email || !user.role || !user.full_name) {
        throw new Error("The server returned an incomplete user profile.");
      }

      const storage = rememberMe ? localStorage : sessionStorage;
      const otherStorage = rememberMe ? sessionStorage : localStorage;

      const keys = [
        "carz_access_token",
        "carz_refresh_token",
        "carz_user",
      ];

      // Clear old authentication data from the other storage.
      keys.forEach((key) => otherStorage.removeItem(key));

      // Store the current user's authentication data together.
      storage.setItem("carz_access_token", tokens.access);
      storage.setItem("carz_refresh_token", tokens.refresh);
      storage.setItem("carz_user", JSON.stringify(user));

      navigate(getDashboardPath(user.role), {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(214,174,85,0.22)",
    color: "#FFFFFF",
    borderRadius: "13px",
    padding: "14px 45px",
    fontSize: "14px",
    boxShadow: "inset 0 2px 8px rgba(0,0,0,0.15)",
    transition: "all 0.3s ease",
  };

  const handleButtonHover = (
    element: HTMLButtonElement,
    entering: boolean,
  ) => {
    if (loading) return;

    gsap.to(element, {
      y: entering ? -4 : 0,
      scale: entering ? 1.015 : 1,
      boxShadow: entering
        ? "0 14px 40px rgba(214,174,85,0.28)"
        : "0 8px 30px rgba(214,174,85,0.15)",
      duration: 0.3,
      ease: "power2.out",
    });
  };

  return (
    <div
      ref={pageRef}
      className="min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-4"
      style={{
        background:
          "radial-gradient(circle at 15% 20%, rgba(214,174,85,0.10), transparent 35%), radial-gradient(circle at 85% 80%, rgba(214,174,85,0.07), transparent 35%), #080808",
        color: "#FFFFFF",
      }}
    >
      <div className="container" style={{ maxWidth: "1150px" }}>
        <div
          className="row g-0 overflow-hidden rounded-5"
          style={{
            minHeight: "680px",
            background: "rgba(20,20,20,0.92)",
            border: "1px solid rgba(214,174,85,0.20)",
            boxShadow: "0 35px 100px rgba(0,0,0,0.65)",
          }}
        >
          {/* LEFT VISUAL PANEL */}
          <div className="col-lg-6 d-none d-lg-block">
            <div
              className="login-visual h-100 position-relative d-flex flex-column justify-content-between p-5"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(7,7,7,0.15), rgba(7,7,7,0.97)), url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <Link to="/" className="d-inline-block">
                <img
                  src={carzLogo}
                  alt="CaRz"
                  style={{ width: "145px", objectFit: "contain" }}
                />
              </Link>

              <div>
                <span
                  className="badge rounded-pill px-3 py-2 mb-3"
                  style={{
                    background: "rgba(214,174,85,0.13)",
                    color: "#F2D58A",
                    border: "1px solid rgba(214,174,85,0.35)",
                  }}
                >
                  <CarFront size={14} className="me-1" />
                  YOUR COMPLETE CAR SOLUTION
                </span>

                <h1
                  className="fw-bold mb-3"
                  style={{
                    fontSize: "clamp(2rem, 4vw, 3.2rem)",
                    lineHeight: 1.2,
                  }}
                >
                  Everything
                  <br />
                  Automotive.
                  <br />
                  <span
                    style={{
                      background: "linear-gradient(90deg, #F2D58A, #D6AE55)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    One Platform.
                  </span>
                </h1>

                <p
                  className="mb-4"
                  style={{
                    color: "#C0C0C0",
                    maxWidth: "390px",
                    lineHeight: 1.8,
                    fontSize: "14px",
                  }}
                >
                  Buy, sell, rent, discover car parts, and book rides with
                  CaRz. Your automotive journey starts here.
                </p>

                <div className="d-flex align-items-center gap-2">
                  <ShieldCheck size={18} color="#D6AE55" />
                  <small style={{ color: "#C0C0C0" }}>
                    One account. Multiple automotive services.
                  </small>
                </div>
              </div>

              <small style={{ color: "#858585" }}>
                © {new Date().getFullYear()} CaRz. All rights reserved.
              </small>
            </div>
          </div>

          {/* RIGHT LOGIN PANEL */}
          <div
            className="col-lg-6 d-flex align-items-center justify-content-center p-3 p-md-4 p-xl-5"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(214,174,85,0.055), transparent 65%)",
            }}
          >
            <div
              className="login-card position-relative w-100"
              style={{
                maxWidth: "480px",
                padding: "clamp(25px, 4vw, 42px)",
                background:
                  "linear-gradient(145deg, rgba(35,32,25,0.88), rgba(15,15,15,0.98))",
                border: "1px solid rgba(214,174,85,0.23)",
                borderRadius: "25px",
                boxShadow:
                  "0 25px 75px rgba(0,0,0,0.55), 0 0 45px rgba(214,174,85,0.07), inset 0 1px 0 rgba(255,255,255,0.06)",
                backdropFilter: "blur(25px)",
                WebkitBackdropFilter: "blur(25px)",
              }}
            >
              <div
                className="position-absolute top-0 start-0 w-100 rounded-top-5"
                style={{
                  height: "3px",
                  background:
                    "linear-gradient(90deg, transparent, #D6AE55, #F2D58A, transparent)",
                }}
              />

              {/* MOBILE LOGO */}
              <div className="d-lg-none text-center mb-4">
                <Link to="/">
                  <img
                    src={carzLogo}
                    alt="CaRz Logo"
                    style={{ width: "135px" }}
                  />
                </Link>
              </div>

              {/* HEADING */}
              <div className="mb-4">
                <span
                  className="d-inline-block rounded-pill px-3 py-2 mb-3"
                  style={{
                    background: "rgba(214,174,85,0.12)",
                    color: "#F2D58A",
                    border: "1px solid rgba(214,174,85,0.22)",
                    fontSize: "11px",
                    letterSpacing: "1.3px",
                    fontWeight: 700,
                  }}
                >
                  WELCOME BACK
                </span>

                <h2
                  className="fw-bold mb-2"
                  style={{
                    fontSize: "clamp(25px, 3vw, 31px)",
                    letterSpacing: "-0.7px",
                  }}
                >
                  Sign In to CaRz
                </h2>

                <p
                  className="mb-0"
                  style={{
                    color: "#929292",
                    fontSize: "14px",
                    lineHeight: 1.7,
                  }}
                >
                  Enter your details to access your account.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {error && (
                  <div
                    className="alert d-flex align-items-start gap-2 mb-4"
                    role="alert"
                    style={{
                      background: "rgba(220,53,69,0.12)",
                      border: "1px solid rgba(220,53,69,0.3)",
                      color: "#FF929C",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                  >
                    <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                    <span>{error}</span>
                  </div>
                )}

                {/* EMAIL */}
                <div className="mb-4">
                  <label className="form-label small fw-semibold">
                    Email Address
                  </label>

                  <div className="position-relative">
                    <Mail
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#D6AE55" }}
                    />

                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      autoComplete="email"
                      disabled={loading}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Password
                  </label>

                  <div className="position-relative">
                    <Lock
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#D6AE55" }}
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      autoComplete="current-password"
                      disabled={loading}
                      style={inputStyle}
                    />

                    <button
                      type="button"
                      className="btn position-absolute top-50 translate-middle-y p-0"
                      onClick={() => setShowPassword((previous) => !previous)}
                      style={{ right: "15px", color: "#929292" }}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* REMEMBER ME */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <label
                    className="d-flex align-items-center gap-2 small"
                    style={{ color: "#A1A1A1", cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      style={{ accentColor: "#D6AE55" }}
                    />
                    Remember me
                  </label>

                  <Link
                    to="/forgot-password"
                    className="small text-decoration-none"
                    style={{ color: "#F2D58A" }}
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* SIGN IN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn w-100 rounded-pill py-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  style={{
                    background: "linear-gradient(100deg, #D6AE55, #F2D58A)",
                    color: "#111111",
                    border: "1px solid rgba(255,255,255,0.15)",
                    boxShadow: "0 8px 30px rgba(214,174,85,0.15)",
                    opacity: loading ? 0.75 : 1,
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(event) =>
                    handleButtonHover(event.currentTarget, true)
                  }
                  onMouseLeave={(event) =>
                    handleButtonHover(event.currentTarget, false)
                  }
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              {/* CREATE ACCOUNT */}
              <div className="text-center mt-4">
                <span style={{ color: "#929292", fontSize: "13px" }}>
                  Don't have an account?
                </span>{" "}
                <Link
                  to="/register"
                  className="text-decoration-none fw-semibold"
                  style={{ color: "#F2D58A", fontSize: "13px" }}
                >
                  Create Account
                </Link>
              </div>

              {/* BACK TO HOMEPAGE */}
              <div
                className="text-center mt-5 pt-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
              >
                <Link
                  to="/"
                  className="text-decoration-none small"
                  style={{ color: "#858585" }}
                >
                  ← Back to CaRz Homepage
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
