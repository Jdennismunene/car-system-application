import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  User,
  Store,
  CarTaxiFront,
  KeyRound,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";

import carzLogo from "../../assets/carz-brand.png";

const API_URL = "http://127.0.0.1:8000/api/accounts";

type AccountType = "CUSTOMER" | "DEALER" | "DRIVER" | "RENTAL_PROVIDER";

interface RegisterResponse {
  id?: number;
  email?: string;
  full_name?: string;
  phone?: string;
  role?: string;
}

interface AuthResponse {
  access: string;
  refresh: string;
}

interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  role: string;
}

const getDashboardPath = (role: string) => {
  switch (role.toUpperCase()) {
    case "CUSTOMER":
      return "/dashboard";

    case "DEALER":
      return "/dealer";

    case "DRIVER":
      return "/driver";

    case "ADMIN":
      return "/admin";

    default:
      return null;
  }
};

function Register() {
  const pageRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    accountType: "CUSTOMER" as AccountType,
    acceptedTerms: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const ctx = gsap.context(() => {
      gsap.from(".register-visual", {
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      });

      gsap.from(".register-card", {
        y: 35,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: "power3.out",
      });

      gsap.from(".account-option", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.5,
      });
    }, page);

    return () => ctx.revert();
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked, type } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
    setSuccess("");
  };

  const getErrorMessage = (data: Record<string, unknown>) => {
    if (data.detail) return String(data.detail);

    const messages = Object.entries(data)
      .map(([field, value]) => {
        const readableField = field.replaceAll("_", " ");

        const message = Array.isArray(value) ? value.join(" ") : String(value);

        return `${readableField}: ${message}`;
      })
      .filter(Boolean);

    return messages.length
      ? messages.join(" ")
      : "Registration failed. Please check your details.";
  };

  const authenticateRegisteredUser = async (
    registeredUser: RegisterResponse,
  ) => {
    // Step 1: Authenticate the newly registered user.
    const loginResponse = await fetch(`${API_URL}/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      }),
    });

    const loginData = await loginResponse.json();

    if (!loginResponse.ok) {
      throw new Error(
        "Your account was created successfully, but automatic login failed. Please sign in using your new account.",
      );
    }

    const authData = loginData as AuthResponse;

    if (!authData.access || !authData.refresh) {
      throw new Error(
        "Your account was created, but the server returned incomplete authentication tokens. Please sign in manually.",
      );
    }

    // Step 2: Retrieve the authenticated user's profile.
    const profileResponse = await fetch(`${API_URL}/profile/`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${authData.access}`,
        "Content-Type": "application/json",
      },
    });

    if (!profileResponse.ok) {
      throw new Error(
        "Your account was created and authenticated, but we could not retrieve your profile. Please sign in again.",
      );
    }

    const profileData = (await profileResponse.json()) as UserProfile;

    // Step 3: Determine the dashboard from the backend role.
    const role = profileData.role || registeredUser.role;

    if (!role) {
      throw new Error(
        "Your account was created, but its account role could not be identified. Please contact support.",
      );
    }

    const destination = getDashboardPath(role);

    if (!destination) {
      throw new Error(
        `The account role "${role}" does not have a configured dashboard.`,
      );
    }

    // Step 4: Save authentication information.
    // Use sessionStorage by default, just like a non-remembered login.
    sessionStorage.setItem("carz_access_token", authData.access);
    sessionStorage.setItem("carz_refresh_token", authData.refresh);
    sessionStorage.setItem("carz_user", JSON.stringify(profileData));

    // Clear any old session from the other storage type.
    localStorage.removeItem("carz_access_token");
    localStorage.removeItem("carz_refresh_token");
    localStorage.removeItem("carz_user");

    // Step 5: Navigate to the correct dashboard.
    navigate(destination, { replace: true });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (loading) return;

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (!formData.acceptedTerms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    // Rental providers temporarily use the Dealer backend role.
    const backendRole =
      formData.accountType === "RENTAL_PROVIDER"
        ? "DEALER"
        : formData.accountType;

    setLoading(true);

    try {
      // STEP 1: Register the account.
      const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          password: formData.password,
          confirm_password: formData.confirmPassword,
          role: backendRole,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(responseData as Record<string, unknown>),
        );
      }

      const registeredUser = responseData as RegisterResponse;

      // STEP 2: Automatically authenticate and redirect.
      setSuccess("Account created! Signing you into CaRz...");

      await authenticateRegisteredUser(registeredUser);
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

  const accountTypes = [
    {
      id: "CUSTOMER",
      title: "Customer",
      description: "Buy cars, rent vehicles and book rides.",
      icon: User,
    },
    {
      id: "DEALER",
      title: "Car Dealer",
      description: "List and sell your vehicles.",
      icon: Store,
    },
    {
      id: "DRIVER",
      title: "Driver",
      description: "Offer rides and manage bookings.",
      icon: CarTaxiFront,
    },
    {
      id: "RENTAL_PROVIDER",
      title: "Rental Provider",
      description: "List vehicles for rental.",
      icon: KeyRound,
    },
  ] as const;

  const inputStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    borderRadius: "12px",
    padding: "13px 15px 13px 45px",
    boxShadow: "inset 0 1px 5px rgba(0,0,0,0.15)",
    transition: "all 0.3s ease",
  };

  const handleButtonHover = (
    event: React.MouseEvent<HTMLButtonElement>,
    entering: boolean,
  ) => {
    if (loading) return;

    event.currentTarget.style.transform = entering
      ? "translateY(-3px)"
      : "translateY(0)";

    event.currentTarget.style.boxShadow = entering
      ? "0 15px 35px rgba(117,71,232,0.45)"
      : "0 10px 25px rgba(117,71,232,0.25)";
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid min-vh-100 p-0"
      style={{
        background:
          "radial-gradient(ellipse at 85% 50%, rgba(91,60,180,0.15), transparent 45%), #080910",
        color: "#fff",
      }}
    >
      <div className="row g-0 min-vh-100">
        {/* LEFT VISUAL PANEL */}
        <div
          className="col-lg-5 d-none d-lg-flex register-visual position-relative"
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
                style={{ width: "145px", objectFit: "contain" }}
              />
            </Link>
          </div>

          <div className="mt-auto p-5 position-relative">
            <div
              className="mb-3 rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2"
              style={{
                background: "rgba(137,92,255,0.15)",
                border: "1px solid rgba(137,92,255,0.3)",
                color: "#B99AFF",
                fontSize: "12px",
                letterSpacing: "1px",
              }}
            >
              <ShieldCheck size={15} />
              YOUR JOURNEY STARTS HERE
            </div>

            <h1
              className="fw-bold mb-3"
              style={{
                fontSize: "clamp(2.5rem, 4vw, 4rem)",
                lineHeight: 1.1,
              }}
            >
              Join the
              <span
                className="d-block"
                style={{
                  background: "linear-gradient(90deg,#A78BFA,#55B9FF)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                CaRz Experience.
              </span>
            </h1>

            <p className="text-secondary mb-4" style={{ maxWidth: "400px" }}>
              One account. Endless possibilities. Buy, sell, rent and book rides
              with a smarter automotive experience.
            </p>

            <div className="d-flex gap-4 flex-wrap">
              {["Buy vehicles", "Book rides", "Rent cars"].map((item) => (
                <div
                  key={item}
                  className="d-flex align-items-center gap-2 small text-white-50"
                >
                  <CheckCircle2 size={15} color="#A78BFA" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT REGISTRATION AREA */}
        <div className="col-lg-7 d-flex align-items-center justify-content-center py-5 px-3 px-md-5">
          <div
            className="register-card w-100 position-relative"
            style={{
              maxWidth: "650px",
              padding: "clamp(25px, 4vw, 42px)",
              background:
                "linear-gradient(145deg, rgba(27,28,45,0.94), rgba(13,14,26,0.97))",
              border: "1px solid rgba(167,139,250,0.22)",
              borderRadius: "26px",
              boxShadow: `
                0 25px 75px rgba(0,0,0,0.58),
                0 0 50px rgba(124,58,237,0.15),
                0 0 100px rgba(59,130,246,0.06),
                inset 0 1px 0 rgba(255,255,255,0.08)
              `,
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
            }}
          >
            <div
              className="position-absolute top-0 start-50 translate-middle-x"
              style={{
                width: "48%",
                height: "2px",
                background:
                  "linear-gradient(90deg, transparent, #A78BFA, #55B9FF, transparent)",
                borderRadius: "50%",
                boxShadow: "0 0 18px rgba(167,139,250,0.8)",
              }}
            />

            {/* MOBILE LOGO */}
            <div className="d-lg-none text-center mb-4">
              <Link to="/">
                <img src={carzLogo} alt="CaRz" style={{ width: "125px" }} />
              </Link>
            </div>

            {/* HEADER */}
            <div className="mb-4">
              <Link
                to="/"
                className="text-decoration-none small d-inline-flex align-items-center mb-4"
                style={{ color: "#B99AFF" }}
              >
                <i className="bi bi-arrow-left me-2" />
                Back to homepage
              </Link>

              <h2
                className="fw-bold mb-2"
                style={{
                  fontSize: "clamp(25px, 3vw, 32px)",
                  letterSpacing: "-0.8px",
                }}
              >
                Create your account
              </h2>

              <p
                className="mb-0"
                style={{ color: "#9CA3AF", fontSize: "14px" }}
              >
                Get started with CaRz today. It only takes a minute.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* ACCOUNT TYPE */}
              <label className="form-label small fw-semibold mb-3">
                Choose your account type
              </label>

              <div className="row g-3 mb-4">
                {accountTypes.map((account) => {
                  const Icon = account.icon;
                  const selected = formData.accountType === account.id;

                  return (
                    <div className="col-sm-6 account-option" key={account.id}>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setFormData((previous) => ({
                            ...previous,
                            accountType: account.id,
                          }));
                          setError("");
                          setSuccess("");
                        }}
                        className="w-100 text-start p-3 h-100"
                        style={{
                          background: selected
                            ? "linear-gradient(145deg, rgba(139,92,246,0.19), rgba(59,130,246,0.09))"
                            : "rgba(255,255,255,0.035)",
                          border: selected
                            ? "1px solid rgba(167,139,250,0.75)"
                            : "1px solid rgba(255,255,255,0.10)",
                          borderRadius: "15px",
                          color: "#fff",
                          transition: "all 0.3s ease",
                          cursor: loading ? "not-allowed" : "pointer",
                          boxShadow: selected
                            ? "0 8px 25px rgba(139,92,246,0.18), inset 0 1px 0 rgba(255,255,255,0.07)"
                            : "inset 0 1px 0 rgba(255,255,255,0.035)",
                          backdropFilter: "blur(12px)",
                          WebkitBackdropFilter: "blur(12px)",
                          transform: selected ? "translateY(-2px)" : "none",
                        }}
                      >
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <Icon
                            size={20}
                            color={selected ? "#B99AFF" : "#9CA3AF"}
                          />

                          <span className="fw-semibold small">
                            {account.title}
                          </span>

                          {selected && (
                            <CheckCircle2
                              size={16}
                              color="#A78BFA"
                              className="ms-auto"
                            />
                          )}
                        </div>

                        <p
                          className="small text-secondary mb-0"
                          style={{ fontSize: "11px", lineHeight: 1.6 }}
                        >
                          {account.description}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* PERSONAL DETAILS */}
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small">Full name</label>

                  <div className="position-relative">
                    <UserRound
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#A78BFA" }}
                    />

                    <input
                      type="text"
                      name="fullName"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      autoComplete="name"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small">Email address</label>

                  <div className="position-relative">
                    <Mail
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#A78BFA" }}
                    />

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      autoComplete="email"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small">Phone number</label>

                  <div className="position-relative">
                    <Phone
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#A78BFA" }}
                    />

                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      placeholder="+254 7XX XXX XXX"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      autoComplete="tel"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small">Password</label>

                  <div className="position-relative">
                    <Lock
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#A78BFA" }}
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control"
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      autoComplete="new-password"
                      style={{ ...inputStyle, paddingRight: "45px" }}
                    />

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setShowPassword(!showPassword)}
                      className="btn position-absolute top-50 end-0 translate-middle-y me-1"
                      style={{ color: "#A78BFA" }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small">Confirm password</label>

                  <div className="position-relative">
                    <Lock
                      size={18}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: "15px", color: "#A78BFA" }}
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      className="form-control"
                      placeholder="Repeat your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      autoComplete="new-password"
                      style={{ ...inputStyle, paddingRight: "45px" }}
                    />

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="btn position-absolute top-50 end-0 translate-middle-y me-1"
                      style={{ color: "#A78BFA" }}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* TERMS */}
              <div className="form-check my-4">
                <input
                  type="checkbox"
                  id="acceptedTerms"
                  name="acceptedTerms"
                  className="form-check-input"
                  checked={formData.acceptedTerms}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />

                <label
                  htmlFor="acceptedTerms"
                  className="form-check-label small text-secondary"
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="text-decoration-none"
                    style={{ color: "#B99AFF" }}
                  >
                    Terms and Conditions
                  </Link>{" "}
                  and Privacy Policy.
                </label>
              </div>

              {/* FEEDBACK */}
              {error && (
                <div
                  className="alert py-2 small d-flex align-items-start gap-2"
                  role="alert"
                  style={{
                    background: "rgba(220,53,69,0.12)",
                    border: "1px solid rgba(220,53,69,0.3)",
                    color: "#FF929C",
                    borderRadius: "12px",
                  }}
                >
                  <AlertCircle size={17} className="flex-shrink-0 mt-1" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  className="alert py-2 small d-flex align-items-center gap-2"
                  role="status"
                  style={{
                    background: "rgba(25,135,84,0.12)",
                    border: "1px solid rgba(25,135,84,0.3)",
                    color: "#75D6A2",
                  }}
                >
                  <CheckCircle2 size={17} />
                  {success}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="btn w-100 fw-semibold py-3 text-white"
                style={{
                  background: "linear-gradient(110deg,#7547E8,#397DEB)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "13px",
                  boxShadow: "0 10px 28px rgba(117,71,232,0.3)",
                  transition: "all 0.3s ease",
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
                onMouseEnter={(event) => handleButtonHover(event, true)}
                onMouseLeave={(event) => handleButtonHover(event, false)}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="me-2"
                      style={{
                        animation: "spin 1s linear infinite",
                      }}
                    />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} className="ms-2" />
                  </>
                )}
              </button>
            </form>

            {/* LOGIN LINK */}
            <div className="text-center mt-4">
              <span className="text-secondary small">
                Already have an account?{" "}
              </span>

              <Link
                to="/login"
                className="text-decoration-none fw-semibold small"
                style={{ color: "#B99AFF" }}
              >
                Sign in
              </Link>
            </div>

            {/* SECURITY FOOTER */}
            <div
              className="text-center mt-4 pt-3"
              style={{
                borderTop: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <small className="text-secondary">
                <ShieldCheck size={14} className="me-1" />
                Your information is protected by CaRz.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
