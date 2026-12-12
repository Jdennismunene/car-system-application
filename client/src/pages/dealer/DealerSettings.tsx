import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import {
  Settings,
  Bell,
  Mail,
  MessageCircle,
  CalendarDays,
  CarFront,
  BadgeCheck,
  TrendingUp,
  Store,
  Eye,
  Globe,
  ShieldCheck,
  LockKeyhole,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock3,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";
const STORAGE_KEY = "carz_dealer_settings";

interface DealerSettings {
  notifications: {
    emailNotifications: boolean;
    newInquiries: boolean;
    bookingRequests: boolean;
    listingUpdates: boolean;
    verificationUpdates: boolean;
    salesReports: boolean;
    marketingUpdates: boolean;
  };
  marketplace: {
    publicProfile: boolean;
    showPhoneNumber: boolean;
    showEmailAddress: boolean;
    acceptNewInquiries: boolean;
  };
  regional: {
    language: string;
    currency: string;
    timezone: string;
  };
  security: {
    signInAlerts: boolean;
    securityNotifications: boolean;
  };
}

const initialSettings: DealerSettings = {
  notifications: {
    emailNotifications: true,
    newInquiries: true,
    bookingRequests: true,
    listingUpdates: true,
    verificationUpdates: true,
    salesReports: false,
    marketingUpdates: false,
  },
  marketplace: {
    publicProfile: true,
    showPhoneNumber: true,
    showEmailAddress: false,
    acceptNewInquiries: true,
  },
  regional: {
    language: "English",
    currency: "KES",
    timezone: "Africa/Nairobi",
  },
  security: {
    signInAlerts: true,
    securityNotifications: true,
  },
};

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3 py-3">
      <div className="flex-grow-1">
        <div className="small fw-semibold mb-1">{title}</div>
        <small style={{ color: muted, lineHeight: 1.5 }}>{description}</small>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className="flex-shrink-0"
        style={{
          width: 46,
          height: 26,
          padding: 3,
          border: "none",
          borderRadius: 20,
          background: checked ? gold : "#454545",
          cursor: "pointer",
          transition: "background 0.2s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: checked ? "flex-end" : "flex-start",
        }}
      >
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: checked ? "#111" : "#E5E5E5",
            transition: "all 0.2s ease",
          }}
        />
      </button>
    </div>
  );
}

function loadSettings(): DealerSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialSettings;

    const parsed = JSON.parse(stored) as Partial<DealerSettings>;

    return {
      notifications: {
        ...initialSettings.notifications,
        ...parsed.notifications,
      },
      marketplace: {
        ...initialSettings.marketplace,
        ...parsed.marketplace,
      },
      regional: {
        ...initialSettings.regional,
        ...parsed.regional,
      },
      security: {
        ...initialSettings.security,
        ...parsed.security,
      },
    };
  } catch {
    return initialSettings;
  }
}

function DealerSettings() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] = useState<DealerSettings>(loadSettings);

  const [saveMessage, setSaveMessage] = useState("");
  const [lastSaved, setLastSaved] = useState("");

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-settings-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-settings-card", {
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

  const updateNotification = (
    key: keyof DealerSettings["notifications"],
    value: boolean,
  ) => {
    setSettings((current) => ({
      ...current,
      notifications: {
        ...current.notifications,
        [key]: value,
      },
    }));
    setSaveMessage("");
  };

  const updateMarketplace = (
    key: keyof DealerSettings["marketplace"],
    value: boolean,
  ) => {
    setSettings((current) => ({
      ...current,
      marketplace: {
        ...current.marketplace,
        [key]: value,
      },
    }));
    setSaveMessage("");
  };

  const updateRegional = (
    key: keyof DealerSettings["regional"],
    value: string,
  ) => {
    setSettings((current) => ({
      ...current,
      regional: {
        ...current.regional,
        [key]: value,
      },
    }));
    setSaveMessage("");
  };

  const updateSecurity = (
    key: keyof DealerSettings["security"],
    value: boolean,
  ) => {
    setSettings((current) => ({
      ...current,
      security: {
        ...current.security,
        [key]: value,
      },
    }));
    setSaveMessage("");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      const savedAt = new Date().toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      setLastSaved(savedAt);
      setSaveMessage("Your account settings have been saved successfully.");
    } catch {
      setSaveMessage(
        "Unable to save settings in this browser. Check your browser storage.",
      );
    }
  };

  const handleReset = () => {
    setSettings(initialSettings);
    setSaveMessage("Default settings restored. Save changes to apply them.");
  };

  const sectionStyle: CSSProperties = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const selectStyle: CSSProperties = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#fff",
    borderRadius: "9px",
    boxShadow: "none",
    padding: "10px 12px",
  };

  const notificationItems = [
    {
      title: "Email Notifications",
      description: "Receive selected dealer updates through your email.",
      key: "emailNotifications" as const,
      Icon: Mail,
    },
    {
      title: "New Customer Inquiries",
      description: "Get notified when customers ask about your vehicles.",
      key: "newInquiries" as const,
      Icon: MessageCircle,
    },
    {
      title: "Booking Requests",
      description: "Receive alerts when customers request vehicle bookings.",
      key: "bookingRequests" as const,
      Icon: CalendarDays,
    },
    {
      title: "Vehicle Listing Updates",
      description:
        "Know when a listing is approved, rejected or needs attention.",
      key: "listingUpdates" as const,
      Icon: CarFront,
    },
    {
      title: "Verification Updates",
      description: "Receive updates about your business verification status.",
      key: "verificationUpdates" as const,
      Icon: BadgeCheck,
    },
    {
      title: "Sales Reports",
      description: "Receive periodic summaries of your dealership performance.",
      key: "salesReports" as const,
      Icon: TrendingUp,
    },
    {
      title: "Product and Platform Updates",
      description: "Receive optional CaRz announcements and product updates.",
      key: "marketingUpdates" as const,
      Icon: Bell,
    },
  ];

  return (
    <div ref={pageRef} className="dealer-settings-page text-white">
      {/* Header */}
      <div className="dealer-settings-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / ACCOUNT SETTINGS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Account Settings</h2>
            <p className="mb-0" style={{ color: muted }}>
              Manage your dealership preferences, notifications and account
              visibility.
            </p>
          </div>

          <button
            type="submit"
            form="dealer-settings-form"
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
              color: "#111",
              borderRadius: "9px",
            }}
          >
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </div>

      {/* Settings status */}
      {saveMessage && (
        <div
          className="d-flex align-items-start gap-2 p-3 mb-4"
          style={{
            background: saveMessage.startsWith("Unable")
              ? "rgba(229,100,100,0.08)"
              : "rgba(75,200,130,0.07)",
            border: saveMessage.startsWith("Unable")
              ? "1px solid rgba(229,100,100,0.25)"
              : "1px solid rgba(75,200,130,0.22)",
            borderRadius: "10px",
          }}
        >
          {saveMessage.startsWith("Unable") ? (
            <AlertCircle
              size={18}
              color="#E58C8C"
              className="flex-shrink-0 mt-1"
            />
          ) : (
            <CheckCircle2
              size={18}
              color="#75D6A0"
              className="flex-shrink-0 mt-1"
            />
          )}
          <small
            style={{
              color: saveMessage.startsWith("Unable") ? "#E58C8C" : "#75D6A0",
            }}
          >
            {saveMessage}
          </small>
        </div>
      )}

      <form id="dealer-settings-form" onSubmit={handleSave}>
        <div className="row g-4">
          <div className="col-12 col-xl-8">
            {/* Notification preferences */}
            <section
              className="dealer-settings-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <Bell color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Notification Preferences</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Choose which business updates you want to receive.
                  </p>
                </div>
              </div>

              <div className="mt-3">
                {notificationItems.map((item, index) => {
                  const Icon = item.Icon;

                  return (
                    <div
                      key={item.key}
                      style={{
                        borderTop: index === 0 ? "none" : "1px solid #303030",
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 39,
                            height: 39,
                            borderRadius: "10px",
                            background: "rgba(214,174,85,0.1)",
                            color: gold,
                          }}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="flex-grow-1">
                          <ToggleRow
                            title={item.title}
                            description={item.description}
                            checked={settings.notifications[item.key]}
                            onChange={(value) =>
                              updateNotification(item.key, value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Marketplace and privacy */}
            <section
              className="dealer-settings-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <Store color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Marketplace & Privacy</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Control how customers interact with your dealership.
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <div style={{ borderTop: "none" }}>
                  <ToggleRow
                    title="Public Business Profile"
                    description="Allow customers to discover your dealership profile."
                    checked={settings.marketplace.publicProfile}
                    onChange={(value) =>
                      updateMarketplace("publicProfile", value)
                    }
                  />
                </div>

                <div style={{ borderTop: "1px solid #303030" }}>
                  <ToggleRow
                    title="Display Business Phone"
                    description="Show your business phone number on your public profile."
                    checked={settings.marketplace.showPhoneNumber}
                    onChange={(value) =>
                      updateMarketplace("showPhoneNumber", value)
                    }
                  />
                </div>

                <div style={{ borderTop: "1px solid #303030" }}>
                  <ToggleRow
                    title="Display Business Email"
                    description="Allow customers to see your business email address."
                    checked={settings.marketplace.showEmailAddress}
                    onChange={(value) =>
                      updateMarketplace("showEmailAddress", value)
                    }
                  />
                </div>

                <div style={{ borderTop: "1px solid #303030" }}>
                  <ToggleRow
                    title="Accept New Customer Inquiries"
                    description="Allow customers to send new inquiries about your listings."
                    checked={settings.marketplace.acceptNewInquiries}
                    onChange={(value) =>
                      updateMarketplace("acceptNewInquiries", value)
                    }
                  />
                </div>
              </div>

              <div
                className="d-flex align-items-start gap-2 mt-3 p-3"
                style={{
                  background: "rgba(214,174,85,0.06)",
                  border: "1px solid rgba(214,174,85,0.14)",
                  borderRadius: "10px",
                }}
              >
                <Eye size={16} color={gold} className="flex-shrink-0 mt-1" />
                <small style={{ color: muted, lineHeight: 1.6 }}>
                  These are saved preferences for the future public dealership
                  profile. They will take effect when profile visibility is
                  connected to the marketplace backend.
                </small>
              </div>
            </section>

            {/* Regional preferences */}
            <section
              className="dealer-settings-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <Globe color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Regional Preferences</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Set your preferred language, currency and time zone.
                  </p>
                </div>
              </div>

              <div className="row g-3 mt-2">
                <div className="col-12 col-md-6">
                  <label
                    className="form-label small fw-semibold"
                    htmlFor="dealer-language"
                    style={{ color: "#ddd" }}
                  >
                    Preferred Language
                  </label>
                  <select
                    id="dealer-language"
                    className="form-select"
                    value={settings.regional.language}
                    onChange={(event) =>
                      updateRegional("language", event.target.value)
                    }
                    style={selectStyle}
                  >
                    <option value="English">English</option>
                    <option value="Kiswahili">Kiswahili</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label
                    className="form-label small fw-semibold"
                    htmlFor="dealer-currency"
                    style={{ color: "#ddd" }}
                  >
                    Preferred Currency
                  </label>
                  <select
                    id="dealer-currency"
                    className="form-select"
                    value={settings.regional.currency}
                    onChange={(event) =>
                      updateRegional("currency", event.target.value)
                    }
                    style={selectStyle}
                  >
                    <option value="KES">KES — Kenyan Shilling</option>
                    <option value="USD">USD — US Dollar</option>
                  </select>
                </div>

                <div className="col-12">
                  <label
                    className="form-label small fw-semibold"
                    htmlFor="dealer-timezone"
                    style={{ color: "#ddd" }}
                  >
                    Time Zone
                  </label>
                  <select
                    id="dealer-timezone"
                    className="form-select"
                    value={settings.regional.timezone}
                    onChange={(event) =>
                      updateRegional("timezone", event.target.value)
                    }
                    style={selectStyle}
                  >
                    <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
                    <option value="Africa/Kampala">Africa/Kampala (EAT)</option>
                    <option value="Africa/Dar_es_Salaam">
                      Africa/Dar es Salaam (EAT)
                    </option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="America/New_York">America/New York</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Security preferences */}
            <section
              className="dealer-settings-card p-3 p-lg-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <ShieldCheck color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Security Preferences</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Choose how you receive important account security alerts.
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <div style={{ borderTop: "none" }}>
                  <ToggleRow
                    title="New Sign-in Alerts"
                    description="Receive an alert when a new sign-in is detected on your account."
                    checked={settings.security.signInAlerts}
                    onChange={(value) => updateSecurity("signInAlerts", value)}
                  />
                </div>

                <div style={{ borderTop: "1px solid #303030" }}>
                  <ToggleRow
                    title="Security Notifications"
                    description="Receive alerts about important security-related account activity."
                    checked={settings.security.securityNotifications}
                    onChange={(value) =>
                      updateSecurity("securityNotifications", value)
                    }
                  />
                </div>
              </div>

              <div
                className="d-flex align-items-start gap-2 mt-3 p-3"
                style={{
                  background: "rgba(75,155,255,0.06)",
                  border: "1px solid rgba(75,155,255,0.15)",
                  borderRadius: "10px",
                }}
              >
                <LockKeyhole
                  size={17}
                  color="#75B9FF"
                  className="flex-shrink-0 mt-1"
                />
                <small style={{ color: muted, lineHeight: 1.6 }}>
                  Password changes, active session management and authentication
                  controls will be connected to the secure account service
                  during backend integration.
                </small>
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="col-12 col-xl-4">
            <section
              className="dealer-settings-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <Settings color={gold} size={21} />
                <h6 className="fw-bold mb-0">Settings Summary</h6>
              </div>

              <div className="d-flex align-items-center justify-content-between py-3">
                <div>
                  <small style={{ color: muted }}>Email notifications</small>
                </div>
                <span
                  className="small fw-semibold"
                  style={{
                    color: settings.notifications.emailNotifications
                      ? "#75D6A0"
                      : muted,
                  }}
                >
                  {settings.notifications.emailNotifications
                    ? "Enabled"
                    : "Disabled"}
                </span>
              </div>

              <div
                className="d-flex align-items-center justify-content-between py-3"
                style={{ borderTop: "1px solid #303030" }}
              >
                <small style={{ color: muted }}>Public profile</small>
                <span
                  className="small fw-semibold"
                  style={{
                    color: settings.marketplace.publicProfile
                      ? "#75D6A0"
                      : muted,
                  }}
                >
                  {settings.marketplace.publicProfile ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div
                className="d-flex align-items-center justify-content-between py-3"
                style={{ borderTop: "1px solid #303030" }}
              >
                <small style={{ color: muted }}>New inquiries</small>
                <span
                  className="small fw-semibold"
                  style={{
                    color: settings.marketplace.acceptNewInquiries
                      ? "#75D6A0"
                      : muted,
                  }}
                >
                  {settings.marketplace.acceptNewInquiries
                    ? "Accepted"
                    : "Paused"}
                </span>
              </div>

              <div
                className="d-flex align-items-center justify-content-between py-3"
                style={{ borderTop: "1px solid #303030" }}
              >
                <small style={{ color: muted }}>Currency</small>
                <strong className="small" style={{ color: lightGold }}>
                  {settings.regional.currency}
                </strong>
              </div>

              <div
                className="d-flex align-items-center justify-content-between py-3"
                style={{ borderTop: "1px solid #303030" }}
              >
                <small style={{ color: muted }}>Language</small>
                <strong className="small" style={{ color: lightGold }}>
                  {settings.regional.language}
                </strong>
              </div>
            </section>

            <section
              className="dealer-settings-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <Clock3 color={gold} size={20} />
                <h6 className="fw-bold mb-0">Last Saved</h6>
              </div>

              <p className="small mb-2" style={{ color: muted }}>
                {lastSaved
                  ? `Your settings were saved on ${lastSaved}.`
                  : "Your current preferences are loaded from this browser."}
              </p>

              <span
                className="small d-flex align-items-center gap-2"
                style={{ color: "#75D6A0" }}
              >
                <CheckCircle2 size={15} />
                {lastSaved ? "Changes saved" : "Settings available"}
              </span>
            </section>

            <section
              className="dealer-settings-card p-3 p-lg-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <AlertCircle color={gold} size={20} />
                <h6 className="fw-bold mb-0">Need Help?</h6>
              </div>

              <p
                className="small mb-3"
                style={{ color: muted, lineHeight: 1.6 }}
              >
                These preferences are stored locally for now. Account-wide
                settings synchronisation will be added when the backend settings
                service is connected.
              </p>

              <button
                type="button"
                onClick={handleReset}
                className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "#292929",
                  border: "1px solid #414141",
                  color: "#ddd",
                  borderRadius: "9px",
                }}
              >
                <RotateCcw size={15} />
                Restore Defaults
              </button>
            </section>
          </div>
        </div>

        {/* Save footer */}
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 p-3"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.18)",
            borderRadius: "12px",
          }}
        >
          <div>
            <div className="small fw-semibold mb-1">Account Preferences</div>
            <small style={{ color: muted }}>
              Save your changes to keep them after refreshing the page.
            </small>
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
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export default DealerSettings;
