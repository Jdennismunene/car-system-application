import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
} from "lucide-react";
import gsap from "gsap";

const API_URL = "http://127.0.0.1:8000/api/accounts";

function ResetPassword() {
  const navigate = useNavigate();
  const { uid, token } = useParams();

  const pageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        {
          opacity: 0,
          y: 40,
          scale: 0.96,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        iconRef.current,
        {
          opacity: 0,
          scale: 0.5,
          rotation: -20,
        },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.8,
          delay: 0.25,
          ease: "back.out(1.7)",
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setFieldErrors({});

    if (!uid || !token) {
      setError("Your password-reset link is incomplete or invalid.");
      return;
    }

    if (!password || !confirmPassword) {
      setError("Please complete both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      setFieldErrors({
        confirm_password: ["Your passwords do not match."],
      });
      return;
    }

    if (password.length < 8) {
      setFieldErrors({
        password: ["Your password must contain at least 8 characters."],
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/password-reset/confirm/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uid,
          token,
          password,
          confirm_password: confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (typeof data === "object" && data !== null) {
          const formattedErrors: Record<string, string[]> = {};

          Object.entries(data).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              formattedErrors[key] = value.map(String);
            }
          });

          setFieldErrors(formattedErrors);
        }

        setError(
          data.message ||
            data.detail ||
            "Unable to reset your password. Your link may have expired.",
        );

        return;
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError(
        "Unable to connect to CaRz. Please check that the backend server is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "#171717",
    border: "1px solid rgba(214, 174, 85, 0.2)",
    color: "#F5F5F5",
    padding: "14px 45px 14px 45px",
    borderRadius: "10px",
    outline: "none",
    boxShadow: "none",
  };

  const iconStyle: React.CSSProperties = {
    position: "absolute",
    left: "15px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#D6AE55",
  };

  const visibilityButtonStyle: React.CSSProperties = {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    background: "transparent",
    color: "#999",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  };

  return (
    <div
      ref={pageRef}
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 15% 20%, rgba(95, 74, 139, 0.2), transparent 35%), radial-gradient(circle at 85% 80%, rgba(214, 174, 85, 0.08), transparent 35%), #080808",
        padding: "40px 20px",
      }}
    >
      {/* Background decoration */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "350px",
          height: "350px",
          border: "1px solid rgba(214,174,85,0.08)",
          top: "-150px",
          right: "-100px",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute rounded-circle"
        style={{
          width: "250px",
          height: "250px",
          border: "1px solid rgba(214,174,85,0.06)",
          bottom: "-100px",
          left: "-80px",
          pointerEvents: "none",
        }}
      />

      <div
        ref={cardRef}
        className="w-100 position-relative"
        style={{
          maxWidth: "480px",
          background: "rgba(23, 23, 23, 0.96)",
          border: "1px solid rgba(214, 174, 85, 0.2)",
          borderRadius: "22px",
          padding: "clamp(25px, 5vw, 42px)",
          boxShadow: "0 25px 80px rgba(0,0,0,0.5)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Brand */}
        <div className="text-center mb-4">
          <Link
            to="/"
            className="text-decoration-none d-inline-flex align-items-center gap-2"
          >
            <KeyRound size={25} color="#D6AE55" />
            <span
              className="fw-bold fs-3"
              style={{
                color: "#F5F5F5",
                letterSpacing: "2px",
              }}
            >
              CaR<span style={{ color: "#D6AE55" }}>Z</span>
            </span>
          </Link>
        </div>

        {/* Main icon */}
        <div className="text-center mb-4">
          <div
            ref={iconRef}
            className="mx-auto d-flex align-items-center justify-content-center rounded-circle"
            style={{
              width: "76px",
              height: "76px",
              background: "rgba(214,174,85,0.1)",
              border: "1px solid rgba(214,174,85,0.3)",
              color: "#D6AE55",
            }}
          >
            {success ? <CheckCircle2 size={35} /> : <LockKeyhole size={35} />}
          </div>
        </div>

        {success ? (
          <>
            <div className="text-center">
              <h2 className="fw-bold mb-3" style={{ color: "#F5F5F5" }}>
                Password Updated!
              </h2>

              <p className="mb-4" style={{ color: "#A5A5A5", lineHeight: 1.8 }}>
                Your CaRz password has been changed successfully. You can now
                sign in using your new password.
              </p>

              <div
                className="d-flex align-items-center gap-2 justify-content-center mb-4 p-3 rounded-3"
                style={{
                  background: "rgba(25,135,84,0.1)",
                  border: "1px solid rgba(25,135,84,0.25)",
                  color: "#75D6A2",
                }}
              >
                <ShieldCheck size={20} />
                <span className="small">
                  Your account password is now updated.
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="btn w-100 fw-bold py-3"
                style={{
                  background: "linear-gradient(135deg, #D6AE55, #B88932)",
                  color: "#080808",
                  border: "none",
                  borderRadius: "10px",
                }}
              >
                Continue to Login
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-4">
              <h2 className="fw-bold mb-2" style={{ color: "#F5F5F5" }}>
                Create New Password
              </h2>

              <p
                className="mb-0"
                style={{
                  color: "#999",
                  fontSize: "14px",
                  lineHeight: 1.7,
                }}
              >
                Choose a strong password to secure your CaRz account.
              </p>
            </div>

            {error && (
              <div
                className="d-flex align-items-start gap-2 p-3 mb-3 rounded-3"
                style={{
                  background: "rgba(220,53,69,0.1)",
                  border: "1px solid rgba(220,53,69,0.25)",
                  color: "#FF8585",
                  fontSize: "13px",
                }}
              >
                <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* New password */}
              <div className="mb-3">
                <label
                  className="form-label small fw-semibold"
                  style={{ color: "#D6AE55" }}
                >
                  New Password
                </label>

                <div className="position-relative">
                  <LockKeyhole size={18} style={iconStyle} />

                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter your new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    style={visibilityButtonStyle}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {fieldErrors.password?.map((message, index) => (
                  <small
                    key={index}
                    className="d-block mt-2"
                    style={{ color: "#FF8585" }}
                  >
                    {message}
                  </small>
                ))}
              </div>

              {/* Confirm password */}
              <div className="mb-3">
                <label
                  className="form-label small fw-semibold"
                  style={{ color: "#D6AE55" }}
                >
                  Confirm New Password
                </label>

                <div className="position-relative">
                  <LockKeyhole size={18} style={iconStyle} />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={inputStyle}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    style={visibilityButtonStyle}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {fieldErrors.confirm_password?.map((message, index) => (
                  <small
                    key={index}
                    className="d-block mt-2"
                    style={{ color: "#FF8585" }}
                  >
                    {message}
                  </small>
                ))}
              </div>

              <div
                className="p-3 rounded-3 mb-4"
                style={{
                  background: "rgba(214,174,85,0.06)",
                  border: "1px solid rgba(214,174,85,0.12)",
                }}
              >
                <div
                  className="d-flex align-items-center gap-2 mb-2"
                  style={{ color: "#D6AE55" }}
                >
                  <ShieldCheck size={17} />
                  <span className="small fw-semibold">
                    Password security tips
                  </span>
                </div>

                <ul
                  className="small mb-0 ps-4"
                  style={{ color: "#999", lineHeight: 1.8 }}
                >
                  <li>Use at least 8 characters.</li>
                  <li>Combine letters, numbers and symbols.</li>
                  <li>Avoid easily guessed passwords.</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading || !uid || !token}
                className="btn w-100 fw-bold py-3 d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "linear-gradient(135deg, #D6AE55, #B88932)",
                  color: "#080808",
                  border: "none",
                  borderRadius: "10px",
                  opacity: loading || !uid || !token ? 0.65 : 1,
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="spinner-border-sm" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <LockKeyhole size={18} />
                    Reset Password
                  </>
                )}
              </button>
            </form>
          </>
        )}

        <div
          className="text-center mt-4 pt-3"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <Link
            to="/login"
            className="text-decoration-none small d-inline-flex align-items-center gap-2"
            style={{ color: "#D6AE55" }}
          >
            <ArrowLeft size={15} />
            Back to Login
          </Link>
        </div>
      </div>

      <div
        className="position-absolute bottom-0 text-center w-100 pb-3"
        style={{
          color: "#666",
          fontSize: "11px",
          pointerEvents: "none",
        }}
      >
        © {new Date().getFullYear()} CaRz. Your Complete Car Solution.
      </div>
    </div>
  );
}

export default ResetPassword;
