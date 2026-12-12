import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Camera,
  Phone,
  IdCard,
  CarFront,
  CalendarDays,
  Save,
  CheckCircle2,
  AlertCircle,
  Upload,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const dark = "#080808";
const panel = "#171717";
const muted = "#A1A1AA";

const STORAGE_KEY = "carz_driver_profile";

type DriverProfileData = {
  fullName: string;
  email: string;
  phone: string;
  nationalId: string;
  location: string;
  licenceNumber: string;
  licenceClass: string;
  licenceExpiry: string;
  experienceYears: string;
  emergencyName: string;
  emergencyPhone: string;
  bio: string;
  profileImage: string;
};

const initialProfile: DriverProfileData = {
  fullName: "",
  email: "",
  phone: "",
  nationalId: "",
  location: "",
  licenceNumber: "",
  licenceClass: "",
  licenceExpiry: "",
  experienceYears: "",
  emergencyName: "",
  emergencyPhone: "",
  bio: "",
  profileImage: "",
};

const profileFields: (keyof Omit<DriverProfileData, "profileImage">)[] = [
  "fullName",
  "email",
  "phone",
  "nationalId",
  "location",
  "licenceNumber",
  "licenceClass",
  "licenceExpiry",
  "experienceYears",
  "emergencyName",
  "emergencyPhone",
  "bio",
];

const loadProfile = (): DriverProfileData => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return {
        ...initialProfile,
        ...JSON.parse(saved),
      };
    }
  } catch (error) {
    console.error("Unable to load driver profile:", error);
  }

  return initialProfile;
};

const DriverProfile = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  const [profile, setProfile] = useState<DriverProfileData>(loadProfile);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error">(
    "success",
  );

  useEffect(() => {
    if (!pageRef.current) return;

    const animation = gsap.context(() => {
      gsap.from(".profile-animate", {
        opacity: 0,
        y: 22,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
      });
    }, pageRef);

    return () => animation.revert();
  }, []);

  const completedFields = useMemo(
    () =>
      profileFields.filter((field) => profile[field].trim().length > 0).length,
    [profile],
  );

  const completionPercentage = Math.round(
    (completedFields / profileFields.length) * 100,
  );

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback("");
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFeedbackType("error");
      setFeedback("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    // Keep the image small enough for browser localStorage.
    if (file.size > 2 * 1024 * 1024) {
      setFeedbackType("error");
      setFeedback("Please choose an image smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfile((previous) => ({
          ...previous,
          profileImage: reader.result as string,
        }));

        setFeedback("");
      }
    };

    reader.onerror = () => {
      setFeedbackType("error");
      setFeedback("Unable to read this image. Please try another one.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const removePhoto = () => {
    setProfile((previous) => ({
      ...previous,
      profileImage: "",
    }));

    setFeedback("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setFeedbackType("success");
      setFeedback("Your driver profile has been saved successfully.");
    } catch (error) {
      console.error("Unable to save driver profile:", error);
      setFeedbackType("error");
      setFeedback(
        "Unable to save your profile. The browser may have insufficient storage space.",
      );
    }
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: "#101010",
    border: "1px solid #303030",
    color: "#F5F5F5",
    borderRadius: "10px",
    padding: "12px 14px",
    boxShadow: "none",
  };

  const labelStyle: React.CSSProperties = {
    color: "#D4D4D8",
    fontSize: "13px",
    fontWeight: 500,
    marginBottom: "8px",
  };

  const cardStyle: React.CSSProperties = {
    background: `linear-gradient(145deg, ${panel}, #101010)`,
    border: "1px solid #292929",
    borderRadius: "17px",
    color: "#F5F5F5",
  };

  const sectionTitleStyle: React.CSSProperties = {
    color: lightGold,
    fontSize: "15px",
    fontWeight: 700,
    letterSpacing: "0.3px",
  };

  const renderTextField = (
    label: string,
    name: keyof Omit<DriverProfileData, "profileImage">,
    placeholder: string,
    type = "text",
  ) => (
    <div className="col-md-6 mb-3" key={name}>
      <label className="form-label" htmlFor={name} style={labelStyle}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={profile[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className="form-control"
        style={inputStyle}
        min={type === "number" ? 0 : undefined}
        max={type === "number" ? 60 : undefined}
      />
    </div>
  );

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-lg-4 py-4"
      style={{ backgroundColor: dark, minHeight: "100vh", color: "#F5F5F5" }}
    >
      {/* Page heading */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 profile-animate">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{ color: gold, fontSize: "12px", letterSpacing: "2px" }}
          >
            <UserRound size={15} />
            DRIVER ACCOUNT
          </div>

          <h3 className="fw-bold mb-1">My Profile</h3>

          <p className="mb-0" style={{ color: muted, fontSize: "14px" }}>
            Manage your personal information and driver details.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "#171717",
            border: "1px solid #35302A",
            borderRadius: "10px",
            color: lightGold,
            fontSize: "13px",
          }}
        >
          <ShieldCheck size={17} />
          Driver account
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Main profile form */}
          <div className="col-xl-8">
            {/* Profile picture and basic summary */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex flex-wrap align-items-center gap-4">
                <div className="position-relative">
                  <div
                    className="d-flex align-items-center justify-content-center overflow-hidden"
                    style={{
                      width: "105px",
                      height: "105px",
                      borderRadius: "50%",
                      border: `3px solid ${gold}`,
                      background: "#242424",
                    }}
                  >
                    {profile.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt="Driver profile"
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <UserRound size={45} color={gold} />
                    )}
                  </div>

                  <label
                    htmlFor="profilePhoto"
                    className="position-absolute d-flex align-items-center justify-content-center"
                    title="Upload profile photo"
                    style={{
                      right: 0,
                      bottom: 0,
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      background: gold,
                      color: "#080808",
                      cursor: "pointer",
                      border: "3px solid #171717",
                    }}
                  >
                    <Camera size={15} />
                  </label>

                  <input
                    id="profilePhoto"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="d-none"
                  />
                </div>

                <div className="flex-grow-1">
                  <h5 className="fw-bold mb-1">
                    {profile.fullName || "Your Name"}
                  </h5>

                  <p
                    className="mb-2"
                    style={{ color: muted, fontSize: "13px" }}
                  >
                    {profile.email || "Add your email address"}
                  </p>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <span
                      className="px-2 py-1 rounded-pill"
                      style={{
                        background: "rgba(214,174,85,0.12)",
                        color: lightGold,
                        fontSize: "11px",
                      }}
                    >
                      Driver profile
                    </span>

                    <span
                      className="px-2 py-1 rounded-pill"
                      style={{
                        background: "#242424",
                        color: "#A1A1AA",
                        fontSize: "11px",
                      }}
                    >
                      {completionPercentage}% complete
                    </span>
                  </div>
                </div>

                {profile.profileImage && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="btn btn-sm"
                    style={{
                      border: "1px solid #4A3434",
                      color: "#FCA5A5",
                      borderRadius: "8px",
                    }}
                  >
                    Remove photo
                  </button>
                )}
              </div>

              <p
                className="mb-0 mt-3"
                style={{ color: muted, fontSize: "12px" }}
              >
                <Upload size={13} className="me-1" />
                Upload a JPG, PNG or other image format. Maximum size: 2 MB.
              </p>
            </div>

            {/* Personal information */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-4">
                <UserRound size={19} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Personal Information
                </h6>
              </div>

              <div className="row">
                {renderTextField(
                  "Full Name",
                  "fullName",
                  "Enter your full name",
                )}

                {renderTextField(
                  "Email Address",
                  "email",
                  "example@email.com",
                  "email",
                )}

                {renderTextField(
                  "Phone Number",
                  "phone",
                  "e.g. +254 7XX XXX XXX",
                  "tel",
                )}

                {renderTextField(
                  "National ID / Passport Number",
                  "nationalId",
                  "Enter your ID or passport number",
                )}

                {renderTextField(
                  "Current Working Location",
                  "location",
                  "e.g. Nairobi, Kenya",
                )}
              </div>
            </div>

            {/* Driving details */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-4">
                <CarFront size={19} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Driving Information
                </h6>
              </div>

              <div className="row">
                {renderTextField(
                  "Driving Licence Number",
                  "licenceNumber",
                  "Enter your licence number",
                )}

                {renderTextField(
                  "Licence Class",
                  "licenceClass",
                  "e.g. B, C, D",
                )}

                {renderTextField(
                  "Licence Expiry Date",
                  "licenceExpiry",
                  "",
                  "date",
                )}

                {renderTextField(
                  "Years of Driving Experience",
                  "experienceYears",
                  "Enter years of experience",
                  "number",
                )}
              </div>

              <div
                className="d-flex gap-2 align-items-start mt-2 p-3"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.16)",
                  borderRadius: "10px",
                }}
              >
                <AlertCircle
                  size={17}
                  color={gold}
                  className="flex-shrink-0 mt-1"
                />
                <p
                  className="mb-0"
                  style={{
                    color: "#C4B99E",
                    fontSize: "12px",
                    lineHeight: 1.6,
                  }}
                >
                  Ensure your driving licence information is accurate.
                  Supporting documents are handled separately in the
                  verification section.
                </p>
              </div>
            </div>

            {/* Emergency contact */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-4">
                <Phone size={19} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Emergency Contact
                </h6>
              </div>

              <div className="row">
                {renderTextField(
                  "Contact Person",
                  "emergencyName",
                  "Enter contact person's name",
                )}

                {renderTextField(
                  "Emergency Phone Number",
                  "emergencyPhone",
                  "Enter their phone number",
                  "tel",
                )}
              </div>
            </div>

            {/* About */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <IdCard size={19} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  About Me
                </h6>
              </div>

              <label htmlFor="bio" className="form-label" style={labelStyle}>
                Short Driver Introduction
              </label>

              <textarea
                id="bio"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                placeholder="Tell passengers a little about yourself, your driving experience and the services you offer..."
                className="form-control"
                style={{
                  ...inputStyle,
                  resize: "vertical",
                }}
              />

              <div
                className="text-end mt-2"
                style={{ color: muted, fontSize: "11px" }}
              >
                {profile.bio.length}/500 characters
              </div>
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className="d-flex align-items-center gap-2 p-3 mb-3 profile-animate"
                role="alert"
                style={{
                  background:
                    feedbackType === "success"
                      ? "rgba(34,197,94,0.09)"
                      : "rgba(239,68,68,0.09)",
                  border: `1px solid ${
                    feedbackType === "success" ? "#28583A" : "#713535"
                  }`,
                  borderRadius: "10px",
                  color: feedbackType === "success" ? "#86EFAC" : "#FCA5A5",
                  fontSize: "13px",
                }}
              >
                {feedbackType === "success" ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <AlertCircle size={17} />
                )}
                {feedback}
              </div>
            )}

            {/* Save button */}
            <div className="d-flex flex-wrap justify-content-end gap-2 profile-animate">
              <button
                type="submit"
                className="btn px-4 py-2 fw-semibold d-flex align-items-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${gold}, ${lightGold})`,
                  color: "#080808",
                  border: "none",
                  borderRadius: "10px",
                  boxShadow: "0 5px 18px rgba(214,174,85,0.14)",
                }}
              >
                <Save size={17} />
                Save Profile
              </button>
            </div>
          </div>

          {/* Sidebar summary */}
          <div className="col-xl-4">
            {/* Completion card */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold mb-0">Profile Completion</h6>
                <span
                  style={{
                    color: lightGold,
                    fontSize: "18px",
                    fontWeight: 700,
                  }}
                >
                  {completionPercentage}%
                </span>
              </div>

              <div
                className="progress mb-3"
                style={{
                  height: "9px",
                  background: "#303030",
                  borderRadius: "20px",
                }}
              >
                <div
                  className="progress-bar"
                  role="progressbar"
                  aria-valuenow={completionPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{
                    width: `${completionPercentage}%`,
                    background: `linear-gradient(90deg, #B88932, ${lightGold})`,
                    borderRadius: "20px",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>

              <p
                className="mb-4"
                style={{ color: muted, fontSize: "12px", lineHeight: 1.6 }}
              >
                Complete your profile information to help passengers and
                customers understand more about you.
              </p>

              <div className="d-flex flex-column gap-3">
                {[
                  ["Personal information", ["fullName", "email", "phone"]],
                  ["Identity details", ["nationalId"]],
                  [
                    "Driving information",
                    [
                      "licenceNumber",
                      "licenceClass",
                      "licenceExpiry",
                      "experienceYears",
                    ],
                  ],
                  ["Working location", ["location"]],
                  ["Emergency contact", ["emergencyName", "emergencyPhone"]],
                  ["Driver introduction", ["bio"]],
                ].map(([title, fields]) => {
                  const keys = fields as (keyof Omit<
                    DriverProfileData,
                    "profileImage"
                  >)[];

                  const isComplete = keys.every(
                    (field) => profile[field].trim().length > 0,
                  );

                  return (
                    <div
                      key={title as string}
                      className="d-flex justify-content-between align-items-center gap-2"
                    >
                      <span style={{ color: "#D4D4D8", fontSize: "12px" }}>
                        {title as string}
                      </span>

                      {isComplete ? (
                        <CheckCircle2 size={16} color="#86EFAC" />
                      ) : (
                        <Clock3 size={16} color="#777777" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Verification information */}
            <div className="p-4 mb-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <ShieldCheck size={20} color={gold} />
                <h6 className="fw-bold mb-0">Driver Verification</h6>
              </div>

              <div
                className="p-3 mb-3"
                style={{
                  background: "rgba(214,174,85,0.08)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "10px",
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-2">
                  <AlertCircle size={16} color={gold} />
                  <span
                    style={{
                      color: lightGold,
                      fontSize: "12px",
                      fontWeight: 600,
                    }}
                  >
                    Managed separately
                  </span>
                </div>

                <p
                  className="mb-0"
                  style={{
                    color: muted,
                    fontSize: "12px",
                    lineHeight: 1.6,
                  }}
                >
                  Saving your profile does not verify your identity or driving
                  licence. Verification documents are submitted separately.
                </p>
              </div>

              <Link
                to="/driver/verification"
                className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                style={{
                  border: `1px solid ${gold}`,
                  color: lightGold,
                  borderRadius: "9px",
                  fontSize: "13px",
                  padding: "10px",
                  textDecoration: "none",
                }}
              >
                Go to Verification
                <CalendarDays size={15} />
              </Link>
            </div>

            {/* Privacy reminder */}
            <div className="p-4 profile-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <ShieldCheck size={19} color={gold} />
                <h6 className="fw-bold mb-0">Keep Your Details Safe</h6>
              </div>

              <p
                className="mb-0"
                style={{ color: muted, fontSize: "12px", lineHeight: 1.7 }}
              >
                Keep your contact information and licence details accurate.
                Avoid sharing your identity documents or private account
                information with people you do not trust.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default DriverProfile;
