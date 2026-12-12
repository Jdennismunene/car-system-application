import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Store,
  MapPin,
  Phone,
  Mail,
  Globe,
  Save,
  Eye,
  X,
  Camera,
  Clock3,
  FileText,
  ShieldCheck,
  CheckCircle2,
  UserRound,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

interface BusinessProfile {
  businessName: string;
  businessType: string;
  registrationNumber: string;
  kraPin: string;
  email: string;
  phone: string;
  alternatePhone: string;
  location: string;
  website: string;
  description: string;
  openingHours: string;
  facebook: string;
  instagram: string;
  linkedin: string;
}

const initialProfile: BusinessProfile = {
  businessName: "",
  businessType: "",
  registrationNumber: "",
  kraPin: "",
  email: "",
  phone: "",
  alternatePhone: "",
  location: "",
  website: "",
  description: "",
  openingHours: "",
  facebook: "",
  instagram: "",
  linkedin: "",
};

function DealerProfile() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<BusinessProfile>(initialProfile);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState("");
  const [saved, setSaved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [lastSaved, setLastSaved] = useState("");

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-profile-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-profile-card", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const completionFields = [
    profile.businessName,
    profile.businessType,
    profile.registrationNumber,
    profile.kraPin,
    profile.email,
    profile.phone,
    profile.location,
    profile.description,
  ];

  const completedFields = completionFields.filter(
    (value) => value.trim().length > 0,
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) * 100,
  );

  const updateField = (field: keyof BusinessProfile, value: string) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
    setSaved(false);
  };

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setLogoError("Logo image must be 3MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoPreview(reader.result);
        setLogoError("");
        setSaved(false);
      }
    };

    reader.onerror = () => {
      setLogoError("Unable to read this image. Please try another one.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaved(true);
    setLastSaved(
      new Date().toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    );
  };

  const sectionStyle: CSSProperties = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const inputStyle: CSSProperties = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#fff",
    borderRadius: "9px",
    padding: "11px 13px",
    boxShadow: "none",
  };

  const labelStyle: CSSProperties = {
    color: "#D8D8D8",
    fontSize: "0.85rem",
    fontWeight: 600,
    marginBottom: "8px",
  };

  const field = (
    key: keyof BusinessProfile,
    label: string,
    placeholder: string,
    options?: {
      type?: string;
      required?: boolean;
      help?: string;
    },
  ) => (
    <div>
      <label className="form-label" style={labelStyle}>
        {label}
        {options?.required ? " *" : ""}
      </label>
      <input
        className="form-control"
        type={options?.type ?? "text"}
        value={profile[key]}
        placeholder={placeholder}
        required={options?.required}
        onChange={(event) => updateField(key, event.target.value)}
        style={inputStyle}
      />
      {options?.help && (
        <small className="d-block mt-1" style={{ color: muted }}>
          {options.help}
        </small>
      )}
    </div>
  );

  const initials = profile.businessName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div ref={pageRef} className="dealer-profile-page text-white">
      {/* Page header */}
      <div className="dealer-profile-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / BUSINESS PROFILE
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Business Profile</h2>
            <p className="mb-0" style={{ color: muted }}>
              Manage the public details customers see about your dealership.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn d-flex align-items-center gap-2"
              onClick={() => setShowPreview(true)}
              style={{
                background: "#292929",
                border: "1px solid #414141",
                color: "#ddd",
                borderRadius: "9px",
              }}
            >
              <Eye size={16} />
              Preview Profile
            </button>

            <button
              type="submit"
              form="dealer-business-profile-form"
              className="btn d-flex align-items-center gap-2 fw-semibold"
              style={{
                background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                color: "#111",
                borderRadius: "9px",
              }}
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* Profile summary */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div
            className="dealer-profile-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex flex-wrap align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: "18px",
                  overflow: "hidden",
                  background:
                    "linear-gradient(135deg, rgba(214,174,85,0.25), rgba(214,174,85,0.06))",
                  border: "1px solid rgba(214,174,85,0.35)",
                  color: lightGold,
                  fontSize: "1.5rem",
                  fontWeight: 800,
                }}
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Business logo preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  initials || <Store size={32} />
                )}
              </div>

              <div className="flex-grow-1">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <h5 className="fw-bold mb-0">
                    {profile.businessName || "Your Business Name"}
                  </h5>
                  <span
                    className="badge"
                    style={{
                      background: "rgba(214,174,85,0.12)",
                      color: lightGold,
                      border: "1px solid rgba(214,174,85,0.25)",
                    }}
                  >
                    Dealer Account
                  </span>
                </div>

                <p className="small mb-2" style={{ color: muted }}>
                  {profile.businessType || "Business type not specified"}
                </p>

                <div className="d-flex flex-wrap align-items-center gap-3">
                  <span
                    className="small d-flex align-items-center gap-1"
                    style={{ color: muted }}
                  >
                    <MapPin size={14} />
                    {profile.location || "Business location not added"}
                  </span>

                  <span
                    className="small d-flex align-items-center gap-1"
                    style={{ color: muted }}
                  >
                    <ShieldCheck size={14} />
                    Verification not yet completed
                  </span>
                </div>
              </div>

              <div className="ms-lg-auto">
                <label
                  className="btn btn-sm d-flex align-items-center gap-2"
                  style={{
                    background: "#292929",
                    border: "1px solid #414141",
                    color: "#ddd",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  <Camera size={15} />
                  Upload Logo
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleLogoUpload}
                  />
                </label>
              </div>
            </div>

            {logoError && (
              <small className="d-block mt-2" style={{ color: "#F07878" }}>
                {logoError}
              </small>
            )}

            <small className="d-block mt-3" style={{ color: muted }}>
              Recommended: square PNG or JPG, maximum file size 3MB.
            </small>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div
            className="dealer-profile-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="fw-bold mb-1">Profile Completion</h6>
                <small style={{ color: muted }}>
                  Complete your business information.
                </small>
              </div>
              <strong style={{ color: lightGold, fontSize: "1.3rem" }}>
                {completion}%
              </strong>
            </div>

            <div
              style={{
                height: 9,
                background: "#303030",
                borderRadius: "20px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${completion}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${gold}, ${lightGold})`,
                  borderRadius: "20px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <p className="small mt-3 mb-3" style={{ color: muted }}>
              {completion === 100
                ? "Your main business profile details are complete."
                : "Add the missing details to make your dealership profile more informative."}
            </p>

            <Link
              to="/dealer/verification"
              className="small text-decoration-none d-inline-flex align-items-center gap-2"
              style={{ color: lightGold }}
            >
              Continue to verification
              <Globe size={14} />
            </Link>
          </div>
        </div>
      </div>

      <form id="dealer-business-profile-form" onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-12 col-xl-8">
            {/* Business information */}
            <section
              className="dealer-profile-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <Building2 color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Business Information</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Provide your dealership's official business details.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  {field(
                    "businessName",
                    "Business / Dealership Name",
                    "e.g. CaRz Motors",
                    { required: true },
                  )}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Business Type *
                  </label>
                  <select
                    className="form-select"
                    value={profile.businessType}
                    required
                    onChange={(event) =>
                      updateField("businessType", event.target.value)
                    }
                    style={inputStyle}
                  >
                    <option value="">Select business type</option>
                    <option value="Car Dealership">Car Dealership</option>
                    <option value="Vehicle Importer">Vehicle Importer</option>
                    <option value="Vehicle Distributor">
                      Vehicle Distributor
                    </option>
                    <option value="Car Rental Company">
                      Car Rental Company
                    </option>
                    <option value="Automotive Business">
                      Other Automotive Business
                    </option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  {field(
                    "registrationNumber",
                    "Business Registration Number",
                    "Enter registration number",
                    {
                      help: "Use the official number shown on your business registration documents.",
                    },
                  )}
                </div>

                <div className="col-12 col-md-6">
                  {field("kraPin", "KRA PIN", "Enter business KRA PIN")}
                </div>

                <div className="col-12">
                  <label className="form-label" style={labelStyle}>
                    About Your Business *
                  </label>
                  <textarea
                    className="form-control"
                    rows={5}
                    maxLength={1200}
                    required
                    placeholder="Tell customers about your dealership, the vehicles you offer, your experience and what makes your business stand out..."
                    value={profile.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                  />
                  <div className="d-flex justify-content-end mt-1">
                    <small style={{ color: muted }}>
                      {profile.description.length}/1200
                    </small>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact information */}
            <section
              className="dealer-profile-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <Phone color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Contact Information</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Help customers get in touch with your business.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  {field("email", "Business Email", "sales@example.com", {
                    type: "email",
                    required: true,
                  })}
                </div>

                <div className="col-12 col-md-6">
                  {field("phone", "Primary Phone Number", "+254 7XX XXX XXX", {
                    required: true,
                  })}
                </div>

                <div className="col-12 col-md-6">
                  {field(
                    "alternatePhone",
                    "Alternative Phone Number",
                    "+254 7XX XXX XXX",
                  )}
                </div>

                <div className="col-12 col-md-6">
                  {field(
                    "openingHours",
                    "Business Hours",
                    "e.g. Mon - Sat, 8:00 AM - 6:00 PM",
                  )}
                </div>
              </div>
            </section>

            {/* Location and online presence */}
            <section
              className="dealer-profile-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <MapPin color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Location & Online Presence</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Let customers know where to find your dealership.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12">
                  {field(
                    "location",
                    "Business Location",
                    "e.g. Westlands, Nairobi, Kenya",
                    { required: true },
                  )}
                </div>

                <div className="col-12">
                  {field(
                    "website",
                    "Business Website",
                    "https://www.example.com",
                    { type: "url" },
                  )}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Facebook Page
                  </label>
                  <input
                    className="form-control"
                    type="url"
                    placeholder="https://facebook.com/yourbusiness"
                    value={profile.facebook}
                    onChange={(event) =>
                      updateField("facebook", event.target.value)
                    }
                    style={inputStyle}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Instagram Page
                  </label>
                  <input
                    className="form-control"
                    type="url"
                    placeholder="https://instagram.com/yourbusiness"
                    value={profile.instagram}
                    onChange={(event) =>
                      updateField("instagram", event.target.value)
                    }
                    style={inputStyle}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label" style={labelStyle}>
                    LinkedIn Page
                  </label>
                  <input
                    className="form-control"
                    type="url"
                    placeholder="https://linkedin.com/company/yourbusiness"
                    value={profile.linkedin}
                    onChange={(event) =>
                      updateField("linkedin", event.target.value)
                    }
                    style={inputStyle}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="col-12 col-xl-4">
            <section
              className="dealer-profile-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <ShieldCheck color={gold} size={21} />
                <h6 className="fw-bold mb-0">Business Verification</h6>
              </div>

              <p className="small mb-3" style={{ color: muted }}>
                Verification helps customers identify legitimate dealerships.
                Complete your business profile before submitting your
                verification documents.
              </p>

              <div
                className="d-flex align-items-center gap-2 p-3 mb-3"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.18)",
                  borderRadius: "10px",
                }}
              >
                <Clock3 color={lightGold} size={18} />
                <div>
                  <div className="small fw-semibold">Not submitted</div>
                  <small style={{ color: muted }}>
                    Verification is awaiting your documents.
                  </small>
                </div>
              </div>

              <Link
                to="/dealer/verification"
                className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "#292929",
                  border: "1px solid rgba(214,174,85,0.35)",
                  color: lightGold,
                  borderRadius: "9px",
                }}
              >
                <FileText size={16} />
                Go to Verification
              </Link>
            </section>

            <section
              className="dealer-profile-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <Store color={gold} size={21} />
                <h6 className="fw-bold mb-0">Profile Visibility</h6>
              </div>

              <div className="d-flex align-items-center gap-2 mb-2">
                <span
                  className="rounded-circle"
                  style={{
                    width: 9,
                    height: 9,
                    background: "#D6AE55",
                  }}
                />
                <span className="small fw-semibold">Draft profile</span>
              </div>

              <p className="small mb-0" style={{ color: muted }}>
                Your public dealership profile will be available to customers
                after the required information and verification process are
                completed.
              </p>
            </section>

            <section
              className="dealer-profile-card p-3 p-lg-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <CheckCircle2 color={gold} size={21} />
                <h6 className="fw-bold mb-0">Profile Checklist</h6>
              </div>

              {[
                {
                  label: "Business name",
                  complete: !!profile.businessName.trim(),
                },
                {
                  label: "Business type",
                  complete: !!profile.businessType,
                },
                {
                  label: "Registration number",
                  complete: !!profile.registrationNumber.trim(),
                },
                {
                  label: "KRA PIN",
                  complete: !!profile.kraPin.trim(),
                },
                {
                  label: "Contact details",
                  complete: !!profile.email.trim() && !!profile.phone.trim(),
                },
                {
                  label: "Business location",
                  complete: !!profile.location.trim(),
                },
                {
                  label: "Business description",
                  complete: !!profile.description.trim(),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="d-flex align-items-center gap-2 mb-3"
                >
                  <CheckCircle2
                    size={16}
                    color={item.complete ? "#75D6A0" : "#666"}
                  />
                  <small
                    style={{
                      color: item.complete ? "#ddd" : muted,
                    }}
                  >
                    {item.label}
                  </small>
                </div>
              ))}
            </section>
          </div>
        </div>

        {/* Save bar */}
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 p-3"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.18)",
            borderRadius: "12px",
          }}
        >
          <div>
            {saved ? (
              <span
                className="small d-flex align-items-center gap-2"
                style={{ color: "#75D6A0" }}
              >
                <CheckCircle2 size={16} />
                Profile changes saved in this session.
                {lastSaved && <span style={{ color: muted }}>{lastSaved}</span>}
              </span>
            ) : (
              <span className="small" style={{ color: muted }}>
                Remember to save your business profile changes.
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
              color: "#111",
              borderRadius: "9px",
            }}
          >
            <Save size={16} />
            Save Business Profile
          </button>
        </div>
      </form>

      {/* Public profile preview */}
      {showPreview && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 2100,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPreview(false);
            }
          }}
        >
          <div
            className="w-100 text-white"
            style={{
              maxWidth: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
            }}
          >
            <div
              className="d-flex align-items-center justify-content-between p-3"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <h6 className="fw-bold mb-0">Business Profile Preview</h6>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowPreview(false)}
                style={{ color: "#ddd", background: "#292929" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "15px",
                    overflow: "hidden",
                    background: "rgba(214,174,85,0.15)",
                    color: lightGold,
                    fontSize: "1.3rem",
                    fontWeight: 800,
                  }}
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Business logo"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    initials || <Store size={28} />
                  )}
                </div>

                <div>
                  <h5 className="fw-bold mb-1">
                    {profile.businessName || "Your Business Name"}
                  </h5>
                  <small style={{ color: lightGold }}>
                    {profile.businessType || "Business type"}
                  </small>
                </div>
              </div>

              <p
                className="small mb-4"
                style={{ color: "#ccc", lineHeight: 1.7 }}
              >
                {profile.description ||
                  "Your business description will appear here once you add it to your profile."}
              </p>

              <div
                className="p-3 mb-3"
                style={{
                  background: "#202020",
                  borderRadius: "11px",
                }}
              >
                <h6 className="fw-bold mb-3">Contact Details</h6>

                {[
                  {
                    Icon: MapPin,
                    value: profile.location || "Location not added",
                  },
                  {
                    Icon: Phone,
                    value: profile.phone || "Phone number not added",
                  },
                  {
                    Icon: Mail,
                    value: profile.email || "Email not added",
                  },
                  {
                    Icon: Globe,
                    value: profile.website || "Website not added",
                  },
                  {
                    Icon: Clock3,
                    value: profile.openingHours || "Business hours not added",
                  },
                ].map((item) => {
                  const Icon = item.Icon;

                  return (
                    <div
                      key={item.value}
                      className="d-flex align-items-center gap-2 mb-3"
                      style={{ color: "#ccc" }}
                    >
                      <Icon size={15} color={gold} />
                      <small>{item.value}</small>
                    </div>
                  );
                })}
              </div>

              <div
                className="small d-flex align-items-center gap-2"
                style={{ color: muted }}
              >
                <UserRound size={15} />
                Preview only — this is not yet a published public profile.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerProfile;
