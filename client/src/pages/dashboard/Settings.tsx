import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ShieldCheck,
  LockKeyhole,
  SlidersHorizontal,
  Mail,
  CalendarDays,
  Tag,
  Eye,
  Smartphone,
  Globe,
  Save,
  CheckCircle2,
} from "lucide-react";
import gsap from "gsap";

function Settings() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    bookingUpdates: true,
    promotionalEmails: false,
    listingUpdates: true,
  });

  const [privacy, setPrivacy] = useState({
    publicProfile: true,
    showPhone: false,
    showEmail: false,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
  });

  const [currency, setCurrency] = useState("KES");
  const [language, setLanguage] = useState("English");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".settings-heading", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".settings-card", {
        y: 25,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const updateNotification = (key: keyof typeof notifications) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
    setSaved(false);
  };

  const updatePrivacy = (key: keyof typeof privacy) => {
    setPrivacy((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
    setSaved(false);
  };

  const updateSecurity = (key: keyof typeof security) => {
    setSecurity((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3500);
  };

  const cardStyle: React.CSSProperties = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214,174,85,0.16)",
    borderRadius: "18px",
    padding: "24px",
    boxShadow: "0 12px 35px rgba(0,0,0,0.18)",
  };

  const gold = "#D6AE55";

  const Toggle = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: () => void;
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="position-relative border-0 p-0"
      style={{
        width: "46px",
        height: "25px",
        borderRadius: "30px",
        background: checked ? gold : "#444",
        transition: "background 0.25s ease",
        flexShrink: 0,
      }}
    >
      <span
        className="position-absolute rounded-circle"
        style={{
          width: "19px",
          height: "19px",
          top: "3px",
          left: checked ? "24px" : "3px",
          background: "#fff",
          transition: "left 0.25s ease",
        }}
      />
    </button>
  );

  const SettingRow = ({
    icon: Icon,
    title,
    description,
    checked,
    onChange,
  }: {
    icon: typeof Bell;
    title: string;
    description: string;
    checked: boolean;
    onChange: () => void;
  }) => (
    <div
      className="d-flex justify-content-between align-items-center gap-3 py-3"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="d-flex align-items-center gap-3">
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: "39px",
            height: "39px",
            borderRadius: "10px",
            background: "rgba(214,174,85,0.09)",
            color: gold,
            flexShrink: 0,
          }}
        >
          <Icon size={18} />
        </div>

        <div>
          <div className="fw-semibold" style={{ fontSize: "14px" }}>
            {title}
          </div>
          <small style={{ color: "#888", fontSize: "12px" }}>
            {description}
          </small>
        </div>
      </div>

      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  const SectionHeading = ({
    icon: Icon,
    title,
    description,
  }: {
    icon: typeof Bell;
    title: string;
    description: string;
  }) => (
    <div className="d-flex align-items-center gap-3 mb-3">
      <div
        className="d-flex align-items-center justify-content-center"
        style={{
          width: "44px",
          height: "44px",
          borderRadius: "12px",
          background: "rgba(214,174,85,0.1)",
          color: gold,
        }}
      >
        <Icon size={21} />
      </div>

      <div>
        <h5 className="fw-bold mb-1">{title}</h5>
        <small style={{ color: "#888" }}>{description}</small>
      </div>
    </div>
  );

  const selectStyle: React.CSSProperties = {
    background: "#111",
    color: "#F5F5F5",
    border: "1px solid #333",
    borderRadius: "10px",
    padding: "12px",
    boxShadow: "none",
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-0 py-2"
      style={{ color: "#F5F5F5" }}
    >
      {/* HEADER */}
      <div className="settings-heading d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-2">Account Settings</h3>
          <p className="mb-0" style={{ color: "#999", fontSize: "14px" }}>
            Customize your CaRz experience and manage account preferences.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "rgba(214,174,85,0.08)",
            color: "#E5C578",
            border: "1px solid rgba(214,174,85,0.2)",
            borderRadius: "10px",
            fontSize: "13px",
          }}
        >
          <SlidersHorizontal size={17} />
          Preferences
        </div>
      </div>

      <div className="row g-4">
        {/* NOTIFICATIONS */}
        <div className="col-12 col-xl-6">
          <div className="settings-card h-100" style={cardStyle}>
            <SectionHeading
              icon={Bell}
              title="Notifications"
              description="Choose what updates you receive."
            />

            <SettingRow
              icon={Mail}
              title="Email Notifications"
              description="Receive important account emails."
              checked={notifications.emailNotifications}
              onChange={() => updateNotification("emailNotifications")}
            />

            <SettingRow
              icon={CalendarDays}
              title="Booking Updates"
              description="Get updates about rides and rentals."
              checked={notifications.bookingUpdates}
              onChange={() => updateNotification("bookingUpdates")}
            />

            <SettingRow
              icon={Tag}
              title="Promotional Emails"
              description="Receive offers and special promotions."
              checked={notifications.promotionalEmails}
              onChange={() => updateNotification("promotionalEmails")}
            />

            <SettingRow
              icon={CarFrontIcon}
              title="Listing Updates"
              description="Receive updates about your vehicle listings."
              checked={notifications.listingUpdates}
              onChange={() => updateNotification("listingUpdates")}
            />
          </div>
        </div>

        {/* PRIVACY */}
        <div className="col-12 col-xl-6">
          <div className="settings-card h-100" style={cardStyle}>
            <SectionHeading
              icon={ShieldCheck}
              title="Privacy"
              description="Control how others see your information."
            />

            <SettingRow
              icon={Eye}
              title="Public Profile"
              description="Allow other users to view your profile."
              checked={privacy.publicProfile}
              onChange={() => updatePrivacy("publicProfile")}
            />

            <SettingRow
              icon={Smartphone}
              title="Show Phone Number"
              description="Display your phone number publicly."
              checked={privacy.showPhone}
              onChange={() => updatePrivacy("showPhone")}
            />

            <SettingRow
              icon={Mail}
              title="Show Email Address"
              description="Display your email on your profile."
              checked={privacy.showEmail}
              onChange={() => updatePrivacy("showEmail")}
            />
          </div>
        </div>

        {/* SECURITY */}
        <div className="col-12 col-xl-6">
          <div className="settings-card h-100" style={cardStyle}>
            <SectionHeading
              icon={LockKeyhole}
              title="Security"
              description="Protect your CaRz account."
            />

            <SettingRow
              icon={ShieldCheck}
              title="Two-Factor Authentication"
              description="Require an additional verification step."
              checked={security.twoFactor}
              onChange={() => updateSecurity("twoFactor")}
            />

            <SettingRow
              icon={Bell}
              title="Login Alerts"
              description="Get notified about account login activity."
              checked={security.loginAlerts}
              onChange={() => updateSecurity("loginAlerts")}
            />

            <div
              className="mt-3 p-3 rounded-3"
              style={{
                background: "rgba(214,174,85,0.06)",
                border: "1px solid rgba(214,174,85,0.12)",
              }}
            >
              <div className="d-flex align-items-center gap-2 mb-1">
                <LockKeyhole size={16} color={gold} />
                <span className="fw-semibold" style={{ fontSize: "13px" }}>
                  Password Management
                </span>
              </div>

              <small style={{ color: "#999" }}>
                You can change your password from the My Profile page.
              </small>
            </div>
          </div>
        </div>

        {/* GENERAL PREFERENCES */}
        <div className="col-12 col-xl-6">
          <div className="settings-card h-100" style={cardStyle}>
            <SectionHeading
              icon={SlidersHorizontal}
              title="General Preferences"
              description="Configure your preferred experience."
            />

            <div className="mb-4">
              <label
                className="form-label d-flex align-items-center gap-2"
                style={{ color: "#CCC", fontSize: "13px" }}
              >
                <Globe size={17} color={gold} />
                Preferred Language
              </label>

              <select
                className="form-select"
                style={selectStyle}
                value={language}
                onChange={(event) => {
                  setLanguage(event.target.value);
                  setSaved(false);
                }}
              >
                <option value="English">English</option>
                <option value="Swahili">Swahili</option>
              </select>
            </div>

            <div className="mb-3">
              <label
                className="form-label d-flex align-items-center gap-2"
                style={{ color: "#CCC", fontSize: "13px" }}
              >
                <Tag size={17} color={gold} />
                Preferred Currency
              </label>

              <select
                className="form-select"
                style={selectStyle}
                value={currency}
                onChange={(event) => {
                  setCurrency(event.target.value);
                  setSaved(false);
                }}
              >
                <option value="KES">KES - Kenyan Shilling</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* SAVE SETTINGS */}
      <div
        className="settings-card mt-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
        style={cardStyle}
      >
        <div>
          {saved ? (
            <div
              className="d-flex align-items-center gap-2"
              style={{ color: "#A8D98B", fontSize: "13px" }}
            >
              <CheckCircle2 size={18} />
              Preferences saved locally (demo).
            </div>
          ) : (
            <small style={{ color: "#888" }}>
              Remember to save your preference changes.
            </small>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="btn d-flex align-items-center gap-2 px-4 py-2"
          style={{
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#111",
            border: "none",
            borderRadius: "10px",
            fontWeight: 700,
          }}
        >
          <Save size={17} />
          Save Preferences
        </button>
      </div>
    </div>
  );
}

// Reusable icon for listing notifications.
import { CarFront as CarFrontIcon } from "lucide-react";

export default Settings;
