import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Settings,
  Bell,
  ShieldCheck,
  Eye,
  Globe,
  Lock,
  Smartphone,
  Mail,
  MessageSquare,
  CarFront,
  CalendarDays,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Moon,
  UserRound,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#A1A1AA";
const panel = "#171717";
const STORAGE_KEY = "carz_driver_settings";

type DriverSettingsData = {
  notifications: {
    rideRequests: boolean;
    tripUpdates: boolean;
    paymentAlerts: boolean;
    promotionalEmails: boolean;
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
  };
  privacy: {
    profileVisibility: boolean;
    showPhoneNumber: boolean;
    showLocation: boolean;
    allowMessages: boolean;
  };
  preferences: {
    language: string;
    currency: string;
    timezone: string;
    theme: string;
  };
  security: {
    loginAlerts: boolean;
    rememberDevice: boolean;
  };
};

const defaultSettings: DriverSettingsData = {
  notifications: {
    rideRequests: true,
    tripUpdates: true,
    paymentAlerts: true,
    promotionalEmails: false,
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
  },
  privacy: {
    profileVisibility: true,
    showPhoneNumber: false,
    showLocation: true,
    allowMessages: true,
  },
  preferences: {
    language: "English",
    currency: "KES",
    timezone: "Africa/Nairobi",
    theme: "Dark",
  },
  security: {
    loginAlerts: true,
    rememberDevice: false,
  },
};

const loadSettings = (): DriverSettingsData => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        notifications: {
          ...defaultSettings.notifications,
          ...parsed.notifications,
        },
        privacy: {
          ...defaultSettings.privacy,
          ...parsed.privacy,
        },
        preferences: {
          ...defaultSettings.preferences,
          ...parsed.preferences,
        },
        security: {
          ...defaultSettings.security,
          ...parsed.security,
        },
      };
    }
  } catch (error) {
    console.error("Unable to load driver settings:", error);
  }

  return defaultSettings;
};

const DriverSettings = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  const [settings, setSettings] = useState<DriverSettingsData>(loadSettings);

  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error">(
    "success",
  );

  useEffect(() => {
    if (!pageRef.current) return;

    const animation = gsap.context(() => {
      gsap.from(".settings-animate", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, pageRef);

    return () => animation.revert();
  }, []);

  const updateNotification = (
    key: keyof DriverSettingsData["notifications"],
    value: boolean,
  ) => {
    setSettings((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [key]: value,
      },
    }));

    setFeedback("");
  };

  const updatePrivacy = (
    key: keyof DriverSettingsData["privacy"],
    value: boolean,
  ) => {
    setSettings((previous) => ({
      ...previous,
      privacy: {
        ...previous.privacy,
        [key]: value,
      },
    }));

    setFeedback("");
  };

  const updateSecurity = (
    key: keyof DriverSettingsData["security"],
    value: boolean,
  ) => {
    setSettings((previous) => ({
      ...previous,
      security: {
        ...previous.security,
        [key]: value,
      },
    }));

    setFeedback("");
  };

  const updatePreference = (
    key: keyof DriverSettingsData["preferences"],
    value: string,
  ) => {
    setSettings((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        [key]: value,
      },
    }));

    setFeedback("");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setFeedbackType("success");
      setFeedback("Your driver settings have been saved successfully.");
    } catch (error) {
      console.error("Unable to save driver settings:", error);
      setFeedbackType("error");
      setFeedback("Unable to save your settings. Please try again.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to restore all driver settings to their defaults?",
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    setFeedbackType("success");
    setFeedback("Your settings have been restored to their defaults.");
  };

  const cardStyle: React.CSSProperties = {
    background: `linear-gradient(145deg, ${panel}, #101010)`,
    border: "1px solid #292929",
    borderRadius: "16px",
    color: "#F5F5F5",
  };

  const sectionTitleStyle: React.CSSProperties = {
    color: lightGold,
    fontSize: "15px",
    fontWeight: 700,
  };

  const selectStyle: React.CSSProperties = {
    backgroundColor: "#101010",
    border: "1px solid #303030",
    color: "#F5F5F5",
    borderRadius: "9px",
    padding: "10px 12px",
    fontSize: "13px",
    boxShadow: "none",
  };

  const Toggle = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <div className="form-check form-switch mb-0">
      <input
        className="form-check-input"
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        style={{
          cursor: "pointer",
          width: "42px",
          height: "22px",
          backgroundColor: checked ? gold : "#444444",
          borderColor: checked ? gold : "#555555",
          boxShadow: "none",
        }}
      />
    </div>
  );

  const SettingRow = ({
    title,
    description,
    checked,
    onChange,
  }: {
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <div className="d-flex align-items-center justify-content-between gap-3 py-3 border-bottom border-secondary border-opacity-25">
      <div className="pe-2">
        <div
          className="fw-semibold mb-1"
          style={{ fontSize: "13px", color: "#F5F5F5" }}
        >
          {title}
        </div>

        <p
          className="mb-0"
          style={{ color: muted, fontSize: "11px", lineHeight: 1.5 }}
        >
          {description}
        </p>
      </div>

      <Toggle checked={checked} onChange={onChange} />
    </div>
  );

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-lg-4 py-4"
      style={{
        background: "#080808",
        minHeight: "100vh",
        color: "#F5F5F5",
      }}
    >
      {/* Heading */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 settings-animate">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{ color: gold, fontSize: "12px", letterSpacing: "2px" }}
          >
            <Settings size={16} />
            DRIVER ACCOUNT
          </div>

          <h3 className="fw-bold mb-1">Account Settings</h3>

          <p className="mb-0" style={{ color: muted, fontSize: "14px" }}>
            Manage your preferences, notifications, privacy and security.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "#171717",
            border: "1px solid #35302A",
            borderRadius: "10px",
            color: lightGold,
            fontSize: "12px",
          }}
        >
          <ShieldCheck size={16} />
          Account preferences
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="row g-4">
          {/* Main settings */}
          <div className="col-xl-8">
            {/* Notifications */}
            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Bell size={20} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Notification Preferences
                </h6>
              </div>

              <p className="mb-2" style={{ color: muted, fontSize: "12px" }}>
                Choose which updates you want to receive.
              </p>

              <SettingRow
                title="New Ride Requests"
                description="Get notified whenever a passenger sends you a ride request."
                checked={settings.notifications.rideRequests}
                onChange={(value) => updateNotification("rideRequests", value)}
              />

              <SettingRow
                title="Trip Updates"
                description="Receive notifications about upcoming and active trips."
                checked={settings.notifications.tripUpdates}
                onChange={(value) => updateNotification("tripUpdates", value)}
              />

              <SettingRow
                title="Payment and Earnings Alerts"
                description="Get updates about completed trips, payouts and earnings."
                checked={settings.notifications.paymentAlerts}
                onChange={(value) => updateNotification("paymentAlerts", value)}
              />

              <SettingRow
                title="Promotional Emails"
                description="Receive product announcements, offers and CaRz news."
                checked={settings.notifications.promotionalEmails}
                onChange={(value) =>
                  updateNotification("promotionalEmails", value)
                }
              />

              <div className="mt-4 mb-2">
                <h6
                  className="fw-semibold mb-1"
                  style={{ fontSize: "13px", color: "#F5F5F5" }}
                >
                  Delivery Channels
                </h6>

                <p className="mb-0" style={{ color: muted, fontSize: "11px" }}>
                  Select how you prefer to receive notifications.
                </p>
              </div>

              <SettingRow
                title="Email Notifications"
                description="Send updates to your registered email address."
                checked={settings.notifications.emailNotifications}
                onChange={(value) =>
                  updateNotification("emailNotifications", value)
                }
              />

              <SettingRow
                title="SMS Notifications"
                description="Receive important updates through SMS."
                checked={settings.notifications.smsNotifications}
                onChange={(value) =>
                  updateNotification("smsNotifications", value)
                }
              />

              <SettingRow
                title="Push Notifications"
                description="Receive alerts on supported devices and browsers."
                checked={settings.notifications.pushNotifications}
                onChange={(value) =>
                  updateNotification("pushNotifications", value)
                }
              />
            </div>

            {/* Privacy */}
            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Eye size={20} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Privacy and Visibility
                </h6>
              </div>

              <p className="mb-2" style={{ color: muted, fontSize: "12px" }}>
                Control how your driver profile appears to passengers.
              </p>

              <SettingRow
                title="Public Driver Profile"
                description="Allow passengers to discover your driver profile."
                checked={settings.privacy.profileVisibility}
                onChange={(value) => updatePrivacy("profileVisibility", value)}
              />

              <SettingRow
                title="Show Phone Number"
                description="Allow passengers to view your contact number."
                checked={settings.privacy.showPhoneNumber}
                onChange={(value) => updatePrivacy("showPhoneNumber", value)}
              />

              <SettingRow
                title="Show Working Location"
                description="Display your working location on your driver profile."
                checked={settings.privacy.showLocation}
                onChange={(value) => updatePrivacy("showLocation", value)}
              />

              <SettingRow
                title="Allow Passenger Messages"
                description="Allow passengers to contact you through CaRz."
                checked={settings.privacy.allowMessages}
                onChange={(value) => updatePrivacy("allowMessages", value)}
              />
            </div>

            {/* Regional preferences */}
            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Globe size={20} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Regional Preferences
                </h6>
              </div>

              <p className="mb-4" style={{ color: muted, fontSize: "12px" }}>
                Customize the language, currency and display preferences.
              </p>

              <div className="row g-3">
                <div className="col-md-6">
                  <label
                    className="form-label"
                    style={{ color: "#D4D4D8", fontSize: "12px" }}
                  >
                    Language
                  </label>

                  <select
                    className="form-select"
                    style={selectStyle}
                    value={settings.preferences.language}
                    onChange={(event) =>
                      updatePreference("language", event.target.value)
                    }
                  >
                    <option value="English">English</option>
                    <option value="Kiswahili">Kiswahili</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    className="form-label"
                    style={{ color: "#D4D4D8", fontSize: "12px" }}
                  >
                    Currency
                  </label>

                  <select
                    className="form-select"
                    style={selectStyle}
                    value={settings.preferences.currency}
                    onChange={(event) =>
                      updatePreference("currency", event.target.value)
                    }
                  >
                    <option value="KES">Kenyan Shilling (KES)</option>
                    <option value="USD">US Dollar (USD)</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    className="form-label"
                    style={{ color: "#D4D4D8", fontSize: "12px" }}
                  >
                    Timezone
                  </label>

                  <select
                    className="form-select"
                    style={selectStyle}
                    value={settings.preferences.timezone}
                    onChange={(event) =>
                      updatePreference("timezone", event.target.value)
                    }
                  >
                    <option value="Africa/Nairobi">
                      East Africa Time (Nairobi)
                    </option>
                    <option value="UTC">
                      Coordinated Universal Time (UTC)
                    </option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    className="form-label"
                    style={{ color: "#D4D4D8", fontSize: "12px" }}
                  >
                    Dashboard Appearance
                  </label>

                  <select
                    className="form-select"
                    style={selectStyle}
                    value={settings.preferences.theme}
                    onChange={(event) =>
                      updatePreference("theme", event.target.value)
                    }
                  >
                    <option value="Dark">Dark</option>
                    <option value="Light">Light</option>
                    <option value="System">Use device settings</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Lock size={20} color={gold} />
                <h6 className="mb-0" style={sectionTitleStyle}>
                  Security Preferences
                </h6>
              </div>

              <p className="mb-2" style={{ color: muted, fontSize: "12px" }}>
                Manage additional account security preferences.
              </p>

              <SettingRow
                title="New Login Alerts"
                description="Receive an alert when your account is accessed from a new device."
                checked={settings.security.loginAlerts}
                onChange={(value) => updateSecurity("loginAlerts", value)}
              />

              <SettingRow
                title="Remember This Device"
                description="Allow this browser to remain a recognized device."
                checked={settings.security.rememberDevice}
                onChange={(value) => updateSecurity("rememberDevice", value)}
              />

              <div
                className="p-3 mt-3"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.16)",
                  borderRadius: "10px",
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-1">
                  <ShieldCheck size={16} color={gold} />
                  <span
                    style={{
                      color: lightGold,
                      fontSize: "12px",
                      fontWeight: 600,
                    }}
                  >
                    Account security
                  </span>
                </div>

                <p
                  className="mb-0"
                  style={{ color: muted, fontSize: "11px", lineHeight: 1.6 }}
                >
                  Password changes, PIN management and active session controls
                  will be connected to the secure account service.
                </p>
              </div>
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className="d-flex align-items-center gap-2 p-3 mb-3 settings-animate"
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
                  fontSize: "12px",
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

            {/* Actions */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 settings-animate">
              <button
                type="button"
                onClick={handleReset}
                className="btn d-flex align-items-center gap-2 px-3 py-2"
                style={{
                  border: "1px solid #454545",
                  color: "#D4D4D8",
                  borderRadius: "9px",
                  fontSize: "12px",
                }}
              >
                <RotateCcw size={15} />
                Restore Defaults
              </button>

              <button
                type="submit"
                className="btn d-flex align-items-center gap-2 px-4 py-2 fw-semibold"
                style={{
                  background: `linear-gradient(135deg, ${gold}, ${lightGold})`,
                  color: "#080808",
                  border: "none",
                  borderRadius: "9px",
                  fontSize: "13px",
                }}
              >
                <Save size={16} />
                Save Settings
              </button>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="col-xl-4">
            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <UserRound size={19} color={gold} />
                <h6 className="fw-bold mb-0">Your Preferences</h6>
              </div>

              {[
                {
                  icon: Globe,
                  label: "Language",
                  value: settings.preferences.language,
                },
                {
                  icon: Smartphone,
                  label: "Currency",
                  value: settings.preferences.currency,
                },
                {
                  icon: Clock3,
                  label: "Timezone",
                  value: settings.preferences.timezone,
                },
                {
                  icon: Moon,
                  label: "Appearance",
                  value: settings.preferences.theme,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="d-flex align-items-center justify-content-between gap-2 py-3 border-bottom border-secondary border-opacity-25"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <Icon size={16} color={gold} />
                      <span style={{ color: muted, fontSize: "12px" }}>
                        {item.label}
                      </span>
                    </div>

                    <span
                      className="text-end"
                      style={{ color: "#F5F5F5", fontSize: "11px" }}
                    >
                      {item.value}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-4 mb-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <Bell size={19} color={gold} />
                <h6 className="fw-bold mb-0">Notification Summary</h6>
              </div>

              {[
                {
                  icon: CarFront,
                  label: "Ride requests",
                  enabled: settings.notifications.rideRequests,
                },
                {
                  icon: CalendarDays,
                  label: "Trip updates",
                  enabled: settings.notifications.tripUpdates,
                },
                {
                  icon: Mail,
                  label: "Email notifications",
                  enabled: settings.notifications.emailNotifications,
                },
                {
                  icon: MessageSquare,
                  label: "SMS notifications",
                  enabled: settings.notifications.smsNotifications,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="d-flex align-items-center justify-content-between gap-2 py-3 border-bottom border-secondary border-opacity-25"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <Icon size={15} color={gold} />
                      <span style={{ color: "#D4D4D8", fontSize: "12px" }}>
                        {item.label}
                      </span>
                    </div>

                    <span
                      style={{
                        color: item.enabled ? "#86EFAC" : muted,
                        fontSize: "11px",
                      }}
                    >
                      {item.enabled ? "On" : "Off"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-4 settings-animate" style={cardStyle}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <ShieldCheck size={19} color={gold} />
                <h6 className="fw-bold mb-0">Privacy Reminder</h6>
              </div>

              <p
                className="mb-0"
                style={{ color: muted, fontSize: "12px", lineHeight: 1.7 }}
              >
                Keep your account details secure. Only share personal
                information with trusted people and avoid using public devices
                to access your account.
              </p>
            </div>
          </div>
        </div>
      </form>

      <p
        className="text-center mt-4 mb-0"
        style={{ color: "#666666", fontSize: "11px" }}
      >
        CaRz Driver Account Settings · Frontend demonstration
      </p>
    </div>
  );
};

export default DriverSettings;
