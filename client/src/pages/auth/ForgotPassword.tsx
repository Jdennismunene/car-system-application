import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";

import carzLogo from "../../assets/carz-brand.png";

const API_URL = "http://127.0.0.1:8000/api/accounts";

function ForgotPassword() {
  const pageRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const ctx = gsap.context(() => {
      gsap.from(".forgot-visual", {
        x: -40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      });

      gsap.from(".forgot-card", {
        y: 35,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: "power3.out",
      });

      gsap.from(".forgot-icon", {
        scale: 0.5,
        opacity: 0,
        duration: 0.8,
        delay: 0.5,
        ease: "back.out(1.7)",
      });
    }, page);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (loading) return;

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/password-reset/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        const message = responseData.email
          ? responseData.email.join(" ")
          : responseData.detail || "Unable to process your request.";

        throw new Error(message);
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the CaRz server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    borderRadius: "13px",
    padding: "15px 15px 15px 48px",
    boxShadow: "none",
    transition: "all 0.3s ease",
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid min-vh-100 p-0"
      style={{
        background:
          "radial-gradient(ellipse at 80% 50%, rgba(91,60,180,0.13), transparent 45%), #080910",
        color: "#fff",
      }}
    >
      <div className="row g-0 min-vh-100">
        {/* LEFT VISUAL PANEL */}

        <div
          className="col-lg-5 d-none d-lg-flex forgot-visual position-relative"
          style={{
            minHeight: "100vh",
            backgroundImage: `
              linear-gradient(180deg, rgba(5,5,12,0.15), #080910),
              linear-gradient(90deg, rgba(8,9,16,0.1), rgba(8,9,16,0.65)),
              url("https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=85")
            `,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="position-absolute top-0 start-0 p-5">
            <Link to="/">
              <img
                src={carzLogo}
                alt="CaRz Logo"
                style={{
                  width: "145px",
                  objectFit: "contain",
                }}
              />
            </Link>
          </div>

          <div className="mt-auto p-5 position-relative">
            <div
              className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 mb-3"
              style={{
                background: "rgba(139,92,246,0.15)",
                border: "1px solid rgba(139,92,246,0.3)",
                color: "#B99AFF",
                fontSize: "12px",
                letterSpacing: "1px",
              }}
            >
              <ShieldCheck size={15} />
              ACCOUNT SECURITY
            </div>

            <h1
              className="fw-bold mb-3"
              style={{
                fontSize: "clamp(2.5rem, 4vw, 4rem)",
                lineHeight: 1.1,
              }}
            >
              Your journey
              <span
                className="d-block"
                style={{
                  background: "linear-gradient(90deg,#A78BFA,#55B9FF)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                never stops.
              </span>
            </h1>

            <p className="text-secondary" style={{ maxWidth: "390px" }}>
              We understand that passwords can be forgotten. Let's get you back
              on the road with CaRz.
            </p>
          </div>
        </div>

        {/* RIGHT RESET FORM */}

        <div className="col-lg-7 d-flex align-items-center justify-content-center py-5 px-3 px-md-5">
          <div
            className="forgot-card w-100 position-relative"
            style={{
              maxWidth: "490px",
              padding: "clamp(28px, 5vw, 48px)",
              background:
                "linear-gradient(145deg, rgba(26,27,43,0.96), rgba(14,15,27,0.98))",
              border: "1px solid rgba(167,139,250,0.22)",
              borderRadius: "26px",
              boxShadow: `
                0 25px 70px rgba(0,0,0,0.55),
                0 0 45px rgba(124,58,237,0.13),
                inset 0 1px 0 rgba(255,255,255,0.07)
              `,
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
            }}
          >
            {/* TOP ACCENT */}

            <div
              className="position-absolute top-0 start-50 translate-middle-x"
              style={{
                width: "45%",
                height: "2px",
                background:
                  "linear-gradient(90deg, transparent, #A78BFA, #55B9FF, transparent)",
                borderRadius: "50%",
                boxShadow: "0 0 15px rgba(167,139,250,0.7)",
              }}
            />

            {/* MOBILE LOGO */}

            <div className="d-lg-none text-center mb-4">
              <Link to="/">
                <img
                  src={carzLogo}
                  alt="CaRz Logo"
                  style={{ width: "130px" }}
                />
              </Link>
            </div>

            <Link
              to="/login"
              className="d-inline-flex align-items-center gap-2 text-decoration-none small mb-5"
              style={{
                color: "#B99AFF",
                transition: "all 0.3s ease",
              }}
            >
              <ArrowLeft size={16} />
              Back to login
            </Link>

            {/* ICON */}

            <div
              className="forgot-icon d-flex align-items-center justify-content-center rounded-4 mb-4"
              style={{
                width: "76px",
                height: "76px",
                background:
                  "linear-gradient(145deg, rgba(139,92,246,0.24), rgba(59,130,246,0.12))",
                border: "1px solid rgba(167,139,250,0.35)",
                color: "#C4B5FD",
                boxShadow:
                  "0 8px 30px rgba(139,92,246,0.2), inset 0 1px 0 rgba(255,255,255,0.1)",
              }}
            >
              <KeyRound size={34} />
            </div>

            <div className="mb-4">
              <h2
                className="fw-bold mb-2"
                style={{
                  fontSize: "clamp(25px, 3vw, 32px)",
                  letterSpacing: "-0.8px",
                }}
              >
                Forgot your password?
              </h2>

              <p
                className="mb-0"
                style={{
                  color: "#9CA3AF",
                  fontSize: "14px",
                  lineHeight: 1.8,
                }}
              >
                No worries. Enter your registered email address and we'll help
                you reset your password.
              </p>
            </div>

            {!success ? (
              <form onSubmit={handleSubmit}>
                <label className="form-label small fw-semibold mb-2">
                  Email address
                </label>

                <div className="position-relative mb-4">
                  <Mail
                    size={19}
                    className="position-absolute top-50 translate-middle-y"
                    style={{
                      left: "16px",
                      color: "#A78BFA",
                    }}
                  />

                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    required
                    disabled={loading}
                    autoComplete="email"
                    style={inputStyle}
                  />
                </div>

                {error && (
                  <div
                    className="alert py-2 small d-flex align-items-center gap-2"
                    role="alert"
                    style={{
                      background: "rgba(220,53,69,0.12)",
                      border: "1px solid rgba(220,53,69,0.3)",
                      color: "#FF929C",
                      borderRadius: "12px",
                    }}
                  >
                    <AlertCircle size={17} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn w-100 py-3 fw-semibold text-white"
                  style={{
                    background: "linear-gradient(110deg,#7547E8,#397DEB)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "13px",
                    boxShadow: "0 10px 28px rgba(117,71,232,0.3)",
                    transition: "all 0.3s ease",
                    opacity: loading ? 0.7 : 1,
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(event) => {
                    if (loading) return;
                    event.currentTarget.style.transform = "translateY(-3px)";
                    event.currentTarget.style.boxShadow =
                      "0 15px 35px rgba(117,71,232,0.45)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.transform = "translateY(0)";
                    event.currentTarget.style.boxShadow =
                      "0 10px 28px rgba(117,71,232,0.3)";
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="me-2" />
                      Sending Instructions...
                    </>
                  ) : (
                    <>
                      Send Reset Instructions
                      <ArrowRight size={18} className="ms-2" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div
                className="p-4 rounded-4"
                style={{
                  background: "rgba(34,197,94,0.08)",
                  border: "1px solid rgba(34,197,94,0.25)",
                  boxShadow: "0 10px 30px rgba(34,197,94,0.06)",
                }}
              >
                <CheckCircle2 size={32} color="#4ADE80" className="mb-3" />

                <h5 className="fw-bold">Check your email instructions</h5>

                <p className="text-secondary small mb-3">
                  If an account exists with <strong>{email}</strong>, password
                  reset instructions have been sent. Check your inbox for the
                  reset link.
                </p>

                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={() => {
                    setSuccess(false);
                    setError("");
                  }}
                >
                  Try another email
                </button>
              </div>
            )}

            <div className="text-center mt-4">
              <span className="text-secondary small">
                Remembered your password?{" "}
              </span>

              <Link
                to="/login"
                className="text-decoration-none fw-semibold small"
                style={{ color: "#B99AFF" }}
              >
                Sign in
              </Link>
            </div>

            <div
              className="text-center mt-4 pt-3"
              style={{
                borderTop: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <small className="text-secondary">
                <ShieldCheck size={14} className="me-1" />
                Your account security matters to us.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
