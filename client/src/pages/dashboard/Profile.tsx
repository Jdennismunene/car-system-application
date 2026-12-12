import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  UserRound,
  Camera,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  CalendarDays,
  BriefcaseBusiness,
  CheckCircle2,
} from "lucide-react";
import gsap from "gsap";

type AccountType = "CUSTOMER" | "DEALER" | "DRIVER" | "RENTAL_PROVIDER";

interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  accountType: AccountType;
  bio: string;
}

function Profile() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<ProfileData>({
    fullName: "Dennis Munene",
    email: "dennis@example.com",
    phone: "+254 712 345 678",
    location: "Kutus, Kirinyaga, Kenya",
    accountType: "CUSTOMER",
    bio: "Passionate about cars and finding the right ride.",
  });

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".profile-heading", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".profile-card", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleProfileChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setProfileSaved(false);
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
  };

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3500);
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage("");

    if (passwordData.newPassword.length < 8) {
      setPasswordMessage(
        "Your new password must contain at least 8 characters.",
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage("Your new passwords do not match.");
      return;
    }

    setPasswordMessage("Password updated successfully (demo only).");

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const accountLabels: Record<AccountType, string> = {
    CUSTOMER: "Customer",
    DEALER: "Vehicle Dealer",
    DRIVER: "Driver",
    RENTAL_PROVIDER: "Rental Provider",
  };

  const inputStyle: React.CSSProperties = {
    background: "#111111",
    border: "1px solid #333333",
    color: "#F5F5F5",
    borderRadius: "10px",
    padding: "12px 14px",
    boxShadow: "none",
  };

  const labelStyle: React.CSSProperties = {
    color: "#C6C6C6",
    fontSize: "13px",
    fontWeight: 500,
    marginBottom: "8px",
  };

  const cardStyle: React.CSSProperties = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214, 174, 85, 0.16)",
    borderRadius: "18px",
    padding: "25px",
    boxShadow: "0 12px 35px rgba(0,0,0,0.2)",
  };

  const goldButtonStyle: React.CSSProperties = {
    background: "linear-gradient(135deg, #F2D58A, #B88932)",
    color: "#111111",
    border: "none",
    borderRadius: "10px",
    padding: "11px 20px",
    fontWeight: 700,
    transition: "all 0.3s ease",
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{ color: "#F5F5F5" }}
    >
      {/* PAGE HEADING */}
      <div className="profile-heading d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-2">My Profile</h3>
          <p className="mb-0" style={{ color: "#999", fontSize: "14px" }}>
            Manage your personal information and account security.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "rgba(214,174,85,0.08)",
            border: "1px solid rgba(214,174,85,0.2)",
            borderRadius: "10px",
            color: "#D6AE55",
            fontSize: "13px",
          }}
        >
          <ShieldCheck size={17} />
          Account Settings
        </div>
      </div>

      <div className="row g-4">
        {/* PROFILE SUMMARY */}
        <div className="col-12 col-xl-4">
          <div className="profile-card h-100" style={cardStyle}>
            <div className="text-center">
              <div className="position-relative d-inline-block mb-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                  style={{
                    width: "125px",
                    height: "125px",
                    background: "#292319",
                    border: "3px solid #D6AE55",
                    boxShadow: "0 0 25px rgba(214,174,85,0.15)",
                  }}
                >
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="w-100 h-100"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <UserRound size={58} color="#D6AE55" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="position-absolute d-flex align-items-center justify-content-center"
                  style={{
                    width: "38px",
                    height: "38px",
                    right: "0",
                    bottom: "0",
                    borderRadius: "50%",
                    background: "#D6AE55",
                    color: "#111",
                    border: "3px solid #171717",
                  }}
                  title="Change profile photo"
                >
                  <Camera size={17} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="d-none"
                  onChange={handlePhotoChange}
                />
              </div>

              <h5 className="fw-bold mb-1">{profile.fullName}</h5>
              <p className="mb-3" style={{ color: "#999", fontSize: "13px" }}>
                {profile.email}
              </p>

              <span
                className="d-inline-flex align-items-center gap-2 px-3 py-2"
                style={{
                  background: "rgba(214,174,85,0.1)",
                  color: "#E5C578",
                  borderRadius: "30px",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={14} />
                {accountLabels[profile.accountType]}
              </span>
            </div>

            <hr style={{ borderColor: "#333", margin: "28px 0" }} />

            <h6 className="fw-bold mb-3">Account Overview</h6>

            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: "38px",
                  height: "38px",
                  background: "#282319",
                  color: "#D6AE55",
                  borderRadius: "10px",
                }}
              >
                <BriefcaseBusiness size={18} />
              </div>
              <div>
                <small style={{ color: "#888" }}>Account Type</small>
                <div className="fw-semibold" style={{ fontSize: "13px" }}>
                  {accountLabels[profile.accountType]}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: "38px",
                  height: "38px",
                  background: "#282319",
                  color: "#D6AE55",
                  borderRadius: "10px",
                }}
              >
                <CalendarDays size={18} />
              </div>
              <div>
                <small style={{ color: "#888" }}>Member Since</small>
                <div className="fw-semibold" style={{ fontSize: "13px" }}>
                  December 2026
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: "38px",
                  height: "38px",
                  background: "#282319",
                  color: "#D6AE55",
                  borderRadius: "10px",
                }}
              >
                <MapPin size={18} />
              </div>
              <div>
                <small style={{ color: "#888" }}>Location</small>
                <div className="fw-semibold" style={{ fontSize: "13px" }}>
                  {profile.location}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PERSONAL INFORMATION */}
        <div className="col-12 col-xl-8">
          <form onSubmit={handleProfileSubmit}>
            <div className="profile-card mb-4" style={cardStyle}>
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{
                    width: "43px",
                    height: "43px",
                    background: "#282319",
                    color: "#D6AE55",
                    borderRadius: "12px",
                  }}
                >
                  <UserRound size={21} />
                </div>
                <div>
                  <h5 className="fw-bold mb-1">Personal Information</h5>
                  <small style={{ color: "#888" }}>
                    Update your basic account details.
                  </small>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleProfileChange}
                    className="form-control"
                    style={inputStyle}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Email Address
                  </label>
                  <div className="position-relative">
                    <Mail
                      size={17}
                      className="position-absolute"
                      style={{ left: "13px", top: "14px", color: "#D6AE55" }}
                    />
                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleProfileChange}
                      className="form-control"
                      style={{ ...inputStyle, paddingLeft: "40px" }}
                      required
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Phone Number
                  </label>
                  <div className="position-relative">
                    <Phone
                      size={17}
                      className="position-absolute"
                      style={{ left: "13px", top: "14px", color: "#D6AE55" }}
                    />
                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      className="form-control"
                      style={{ ...inputStyle, paddingLeft: "40px" }}
                      required
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Location
                  </label>
                  <div className="position-relative">
                    <MapPin
                      size={17}
                      className="position-absolute"
                      style={{ left: "13px", top: "14px", color: "#D6AE55" }}
                    />
                    <input
                      type="text"
                      name="location"
                      value={profile.location}
                      onChange={handleProfileChange}
                      className="form-control"
                      style={{ ...inputStyle, paddingLeft: "40px" }}
                    />
                  </div>
                </div>

                <div className="col-12">
                  <label className="form-label" style={labelStyle}>
                    Account Type
                  </label>
                  <select
                    name="accountType"
                    value={profile.accountType}
                    onChange={handleProfileChange}
                    className="form-select"
                    style={inputStyle}
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="DEALER">Vehicle Dealer</option>
                    <option value="DRIVER">Driver</option>
                    <option value="RENTAL_PROVIDER">Rental Provider</option>
                  </select>
                  <small className="d-block mt-2" style={{ color: "#888" }}>
                    Account type changes will require server-side validation
                    when authentication is connected.
                  </small>
                </div>

                <div className="col-12">
                  <label className="form-label" style={labelStyle}>
                    About Me
                  </label>
                  <textarea
                    name="bio"
                    value={profile.bio}
                    onChange={handleProfileChange}
                    rows={3}
                    className="form-control"
                    style={{ ...inputStyle, resize: "vertical" }}
                    placeholder="Tell us a little about yourself..."
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
                <div>
                  {profileSaved && (
                    <span
                      className="d-flex align-items-center gap-2"
                      style={{ color: "#A8D98B", fontSize: "13px" }}
                    >
                      <CheckCircle2 size={17} />
                      Profile saved locally (demo).
                    </span>
                  )}
                </div>

                <button type="submit" style={goldButtonStyle}>
                  <span className="d-flex align-items-center gap-2">
                    <Save size={17} />
                    Save Changes
                  </span>
                </button>
              </div>
            </div>
          </form>

          {/* CHANGE PASSWORD */}
          <form onSubmit={handlePasswordSubmit}>
            <div className="profile-card" style={cardStyle}>
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{
                    width: "43px",
                    height: "43px",
                    background: "#282319",
                    color: "#D6AE55",
                    borderRadius: "12px",
                  }}
                >
                  <LockKeyhole size={21} />
                </div>
                <div>
                  <h5 className="fw-bold mb-1">Change Password</h5>
                  <small style={{ color: "#888" }}>
                    Keep your CaRz account secure.
                  </small>
                </div>
              </div>

              {[
                {
                  name: "currentPassword",
                  label: "Current Password",
                  visible: showPassword,
                  toggle: () => setShowPassword(!showPassword),
                },
                {
                  name: "newPassword",
                  label: "New Password",
                  visible: showNewPassword,
                  toggle: () => setShowNewPassword(!showNewPassword),
                },
                {
                  name: "confirmPassword",
                  label: "Confirm New Password",
                  visible: showConfirmPassword,
                  toggle: () => setShowConfirmPassword(!showConfirmPassword),
                },
              ].map((field) => (
                <div className="mb-3" key={field.name}>
                  <label className="form-label" style={labelStyle}>
                    {field.label}
                  </label>

                  <div className="position-relative">
                    <input
                      type={field.visible ? "text" : "password"}
                      value={
                        passwordData[field.name as keyof typeof passwordData]
                      }
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          [field.name]: event.target.value,
                        }))
                      }
                      className="form-control"
                      style={{ ...inputStyle, paddingRight: "45px" }}
                      required
                    />

                    <button
                      type="button"
                      onClick={field.toggle}
                      className="position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        right: "12px",
                        top: "10px",
                        background: "transparent",
                        border: "none",
                        color: "#999",
                      }}
                      aria-label={`Toggle ${field.label}`}
                    >
                      {field.visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              ))}

              <small className="d-block mb-3" style={{ color: "#888" }}>
                Use at least 8 characters for your new password.
              </small>

              {passwordMessage && (
                <div
                  className="mb-3"
                  style={{
                    color: passwordMessage.startsWith("Password updated")
                      ? "#A8D98B"
                      : "#F0A09A",
                    fontSize: "13px",
                  }}
                >
                  {passwordMessage}
                </div>
              )}

              <button type="submit" style={goldButtonStyle}>
                <span className="d-flex align-items-center gap-2">
                  <LockKeyhole size={17} />
                  Update Password
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;
