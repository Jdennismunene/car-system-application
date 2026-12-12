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

const API_URL = "http://127.0.0.1:8000/api/accounts";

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
      // 1. Authenticate the user and obtain JWT tokens.
      const loginResponse = await fetch(`${API_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(
          loginData.detail || "Invalid email or password. Please try again.",
        );
      }

      const tokens = loginData as LoginResponse;

      // 2. Retrieve the authenticated user's profile.
      const profileResponse = await fetch(`${API_URL}/profile/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokens.access}`,
          "Content-Type": "application/json",
        },
      });

      if (!profileResponse.ok) {
        throw new Error(
          "Login succeeded, but we could not retrieve your profile.",
        );
      }

      const user = (await profileResponse.json()) as UserProfile;

      // 3. Save tokens and profile according to Remember Me.
      const storage = rememberMe ? localStorage : sessionStorage;

      const otherStorage = rememberMe ? sessionStorage : localStorage;

      otherStorage.removeItem("carz_access_token");
      otherStorage.removeItem("carz_refresh_token");
      otherStorage.removeItem("carz_user");

      storage.setItem("carz_access_token", tokens.access);
      storage.setItem("carz_refresh_token", tokens.refresh);
      storage.setItem("carz_user", JSON.stringify(user));

      // 4. Redirect according to the user's role.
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
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#FFFFFF",
    borderRadius: "13px",
    padding: "14px 45px",
    fontSize: "14px",
    boxShadow: "inset 0 2px 8px rgba(0,0,0,0.15)",
    transition: "all 0.3s ease",
  };

  const handleButtonHover = (element: HTMLButtonElement, entering: boolean) => {
    if (loading) return;

    gsap.to(element, {
      y: entering ? -4 : 0,
      scale: entering ? 1.015 : 1,
      boxShadow: entering
        ? "0 14px 40px rgba(124,58,237,0.45)"
        : "0 8px 30px rgba(124,58,237,0.25)",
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
          "radial-gradient(circle at 15% 20%, rgba(91,33,182,0.14), transparent 35%), radial-gradient(circle at 85% 80%, rgba(37,99,235,0.12), transparent 35%), #080A12",
        color: "#FFFFFF",
      }}
    >
      <div className="container" style={{ maxWidth: "1150px" }}>
        <div
          className="row g-0 overflow-hidden rounded-5"
          style={{
            minHeight: "680px",
            background: "rgba(16,18,31,0.75)",
            border: "1px solid rgba(167,139,250,0.17)",
            boxShadow: "0 35px 100px rgba(0,0,0,0.55)",
          }}
        >
          {/* LEFT VISUAL PANEL */}
          <div className="col-lg-6 d-none d-lg-block">
            <div
              className="login-visual h-100 position-relative d-flex flex-column justify-content-between p-5"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(7,9,18,0.2), rgba(7,9,18,0.96)), url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <Link to="/" className="d-inline-block">
                <img
                  src={carzLogo}
                  alt="CaRz"
                  style={{
                    width: "145px",
                    objectFit: "contain",
                  }}
                />
              </Link>

              <div>
                <span
                  className="badge rounded-pill px-3 py-2 mb-3"
                  style={{
                    background: "rgba(124,58,237,0.2)",
                    color: "#C4B5FD",
                    border: "1px solid rgba(167,139,250,0.3)",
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
                      background: "linear-gradient(90deg, #A78BFA, #60A5FA)",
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
                    color: "#C0C0D0",
                    maxWidth: "390px",
                    lineHeight: 1.8,
                    fontSize: "14px",
                  }}
                >
                  Buy, sell, rent, discover car parts, and book rides with CaRz.
                  Your automotive journey starts here.
                </p>

                <div className="d-flex align-items-center gap-2">
                  <ShieldCheck size={18} color="#A78BFA" />
                  <small style={{ color: "#C0C0D0" }}>
                    One account. Multiple automotive services.
                  </small>
                </div>
              </div>

              <small style={{ color: "#85869A" }}>
                © {new Date().getFullYear()} CaRz. All rights reserved.
              </small>
            </div>
          </div>

          {/* RIGHT LOGIN PANEL */}
          <div
            className="col-lg-6 d-flex align-items-center justify-content-center p-3 p-md-4 p-xl-5"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(124,58,237,0.09), transparent 65%)",
            }}
          >
            <div
              className="login-card position-relative w-100"
              style={{
                maxWidth: "480px",
                padding: "clamp(25px, 4vw, 42px)",
                background:
                  "linear-gradient(145deg, rgba(35,32,55,0.88), rgba(15,17,31,0.96))",
                border: "1px solid rgba(167,139,250,0.25)",
                borderRadius: "25px",
                boxShadow:
                  "0 25px 75px rgba(0,0,0,0.55), 0 0 45px rgba(124,58,237,0.13), inset 0 1px 0 rgba(255,255,255,0.08)",
                backdropFilter: "blur(25px)",
                WebkitBackdropFilter: "blur(25px)",
              }}
            >
              <div
                className="position-absolute top-0 start-0 w-100 rounded-top-5"
                style={{
                  height: "3px",
                  background:
                    "linear-gradient(90deg, transparent, #8B5CF6, #3B82F6, transparent)",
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
                    background: "rgba(124,58,237,0.15)",
                    color: "#C4B5FD",
                    border: "1px solid rgba(167,139,250,0.2)",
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
                    color: "#9293A5",
                    fontSize: "14px",
                    lineHeight: 1.7,
                  }}
                >
                  Enter your details to access your account.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* ERROR MESSAGE */}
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
                      style={{
                        left: "15px",
                        color: "#A78BFA",
                      }}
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
                      style={{
                        left: "15px",
                        color: "#A78BFA",
                      }}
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
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        right: "15px",
                        color: "#9293A5",
                      }}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* REMEMBER ME + FORGOT PASSWORD */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <label
                    className="d-flex align-items-center gap-2 small"
                    style={{ color: "#A1A1B5", cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      style={{ accentColor: "#8B5CF6" }}
                    />
                    Remember me
                  </label>

                  <Link
                    to="/forgot-password"
                    className="small text-decoration-none"
                    style={{ color: "#A78BFA" }}
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* SIGN IN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn w-100 rounded-pill py-3 fw-semibold d-flex align-items-center justify-content-center gap-2 text-white"
                  style={{
                    background: loading
                      ? "linear-gradient(100deg, #59418A, #244A8A)"
                      : "linear-gradient(100deg, #7C3AED, #2563EB)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    boxShadow: "0 8px 30px rgba(124,58,237,0.25)",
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
                <span
                  style={{
                    color: "#9293A5",
                    fontSize: "13px",
                  }}
                >
                  Don't have an account?
                </span>{" "}
                <Link
                  to="/register"
                  className="text-decoration-none fw-semibold"
                  style={{
                    color: "#A78BFA",
                    fontSize: "13px",
                  }}
                >
                  Create Account
                </Link>
              </div>

              {/* BACK TO HOMEPAGE */}
              <div
                className="text-center mt-5 pt-3"
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Link
                  to="/"
                  className="text-decoration-none small"
                  style={{
                    color: "#85869A",
                    transition: "color 0.3s ease",
                  }}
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
