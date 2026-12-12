import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  CarFront,
  MessageCircle,
  CalendarDays,
  Wallet,
  Settings,
  AlertCircle,
  Clock3,
  Trash2,
  Check,
  CheckCheck,
  Search,
  Filter,
  X,
  ArrowUpRight,
  Route,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";
const STORAGE_KEY = "carz_driver_notifications";

type NotificationType =
  | "ride"
  | "trip"
  | "message"
  | "earnings"
  | "vehicle"
  | "availability"
  | "system";

interface DriverNotification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  timestamp: number;
  read: boolean;
  actionLabel?: string;
  actionPath?: string;
}

const initialNotifications: DriverNotification[] = [
  {
    id: 1,
    title: "New ride request",
    message:
      "James Mwangi has requested a ride from Kutus Town Centre to Kerugoya Town.",
    type: "ride",
    date: "Today, 10:42 AM",
    timestamp: Date.now() - 1000 * 60 * 12,
    read: false,
    actionLabel: "View Request",
    actionPath: "/driver/requests",
  },
  {
    id: 2,
    title: "Trip started",
    message:
      "Your trip CRZ-TR-3012 is now marked as in progress. Have a safe journey.",
    type: "trip",
    date: "Today, 10:15 AM",
    timestamp: Date.now() - 1000 * 60 * 39,
    read: false,
    actionLabel: "View Trips",
    actionPath: "/driver/trips",
  },
  {
    id: 3,
    title: "Passenger sent a message",
    message:
      "James Mwangi sent you an update about the pickup point for your current ride.",
    type: "message",
    date: "Today, 9:58 AM",
    timestamp: Date.now() - 1000 * 60 * 56,
    read: false,
    actionLabel: "View Ride Requests",
    actionPath: "/driver/requests",
  },
  {
    id: 4,
    title: "Payout request received",
    message:
      "Your demo payout request of KES 5,000 has been recorded and is marked as processing.",
    type: "earnings",
    date: "Today, 9:20 AM",
    timestamp: Date.now() - 1000 * 60 * 94,
    read: false,
    actionLabel: "View Earnings",
    actionPath: "/driver/earnings",
  },
  {
    id: 5,
    title: "Trip completed",
    message:
      "Your ride from Kutus Market to Sagana Shopping Centre has been marked as completed.",
    type: "trip",
    date: "Yesterday, 4:30 PM",
    timestamp: Date.now() - 1000 * 60 * 60 * 20,
    read: true,
    actionLabel: "View Trips",
    actionPath: "/driver/trips",
  },
  {
    id: 6,
    title: "Vehicle document reminder",
    message:
      "Check your vehicle insurance and inspection expiry dates to keep your records up to date.",
    type: "vehicle",
    date: "Yesterday, 11:15 AM",
    timestamp: Date.now() - 1000 * 60 * 60 * 25,
    read: false,
    actionLabel: "Manage Vehicle",
    actionPath: "/driver/vehicle",
  },
  {
    id: 7,
    title: "Availability schedule updated",
    message:
      "Your weekly driving availability preferences have been saved successfully.",
    type: "availability",
    date: "Dec 11, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 45,
    read: true,
    actionLabel: "View Availability",
    actionPath: "/driver/availability",
  },
  {
    id: 8,
    title: "New earnings recorded",
    message:
      "Your completed trips have added new earnings to your driver account summary.",
    type: "earnings",
    date: "Dec 10, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 65,
    read: true,
    actionLabel: "View Earnings",
    actionPath: "/driver/earnings",
  },
  {
    id: 9,
    title: "Welcome to the CaRz Driver Portal",
    message:
      "Your driver workspace is ready. Complete your vehicle information and availability schedule to get started.",
    type: "system",
    date: "Dec 9, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 90,
    read: true,
    actionLabel: "Driver Overview",
    actionPath: "/driver",
  },
];

const notificationConfig = {
  ride: {
    label: "Ride Request",
    color: "#75B9FF",
    background: "rgba(75,155,255,0.13)",
    Icon: CarFront,
  },
  trip: {
    label: "Trip Update",
    color: "#75D6A0",
    background: "rgba(75,200,130,0.13)",
    Icon: Route,
  },
  message: {
    label: "Passenger Message",
    color: "#C58BE8",
    background: "rgba(197,139,232,0.13)",
    Icon: MessageCircle,
  },
  earnings: {
    label: "Earnings & Payouts",
    color: lightGold,
    background: "rgba(214,174,85,0.13)",
    Icon: Wallet,
  },
  vehicle: {
    label: "Vehicle Reminder",
    color: "#E7A36C",
    background: "rgba(231,163,108,0.13)",
    Icon: Wrench,
  },
  availability: {
    label: "Availability",
    color: "#75D6A0",
    background: "rgba(75,200,130,0.13)",
    Icon: CalendarDays,
  },
  system: {
    label: "System",
    color: "#AAAAAA",
    background: "rgba(150,150,150,0.13)",
    Icon: Settings,
  },
};

function loadNotifications(): DriverNotification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed: unknown = JSON.parse(stored);

      if (Array.isArray(parsed)) {
        return parsed as DriverNotification[];
      }
    }
  } catch {
    // Use the sample notifications if stored data is unavailable.
  }

  return initialNotifications;
}

function DriverNotifications() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [notifications, setNotifications] =
    useState<DriverNotification[]>(loadNotifications);

  const [activeFilter, setActiveFilter] = useState<"All" | "Unread" | "Read">(
    "All",
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-notifications-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-notification-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".driver-notifications-content", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // The page remains usable if browser storage is unavailable.
    }
  }, [notifications]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const readCount = notifications.length - unreadCount;

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications
      .filter((item) => {
        const matchesReadFilter =
          activeFilter === "All" ||
          (activeFilter === "Unread" && !item.read) ||
          (activeFilter === "Read" && item.read);

        const matchesCategory =
          activeCategory === "All" || item.type === activeCategory;

        const matchesSearch =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.message.toLowerCase().includes(query);

        return matchesReadFilter && matchesCategory && matchesSearch;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [notifications, activeFilter, activeCategory, search]);

  const markAsRead = (id: number) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        read: true,
      })),
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    setShowClearModal(false);
  };

  const filters = [
    { label: "All" as const, count: notifications.length },
    { label: "Unread" as const, count: unreadCount },
    { label: "Read" as const, count: readCount },
  ];

  const categories = [
    { label: "All", value: "All" },
    { label: "Ride Requests", value: "ride" },
    { label: "Trip Updates", value: "trip" },
    { label: "Messages", value: "message" },
    { label: "Earnings", value: "earnings" },
    { label: "Vehicle", value: "vehicle" },
    { label: "Availability", value: "availability" },
    { label: "System", value: "system" },
  ];

  const stats = [
    {
      label: "Total Notifications",
      value: notifications.length,
      description: "All driver updates",
      color: gold,
      Icon: Bell,
    },
    {
      label: "Unread",
      value: unreadCount,
      description: "Require your attention",
      color: "#75B9FF",
      Icon: AlertCircle,
    },
    {
      label: "Read",
      value: readCount,
      description: "Already reviewed",
      color: "#75D6A0",
      Icon: CheckCheck,
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  return (
    <div ref={pageRef} className="driver-notifications-page text-white">
      {/* Header */}
      <div className="driver-notifications-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / NOTIFICATIONS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">My Notifications</h2>
            <p className="mb-0" style={{ color: muted }}>
              Stay updated about ride requests, trips, earnings and your driver
              account.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={markAllAsRead}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: "rgba(214,174,85,0.1)",
                border: "1px solid rgba(214,174,85,0.25)",
                color: lightGold,
                borderRadius: "9px",
                opacity: unreadCount === 0 ? 0.45 : 1,
              }}
            >
              <CheckCheck size={16} />
              Mark All Read
            </button>

            <button
              type="button"
              disabled={notifications.length === 0}
              onClick={() => setShowClearModal(true)}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: "#292929",
                border: "1px solid #414141",
                color: "#ddd",
                borderRadius: "9px",
                opacity: notifications.length === 0 ? 0.45 : 1,
              }}
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.Icon;

          return (
            <div className="col-12 col-sm-4" key={stat.label}>
              <div
                className="driver-notification-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 41,
                      height: 41,
                      borderRadius: "11px",
                      color: stat.color,
                      background: `${stat.color}18`,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                <h3 className="fw-bold mb-1">{stat.value}</h3>
                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notification feed */}
      <section
        className="driver-notifications-content p-3 p-lg-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Activity Feed</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Important updates from your driver account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            className="btn d-flex align-items-center gap-2"
            style={{
              background: "#292929",
              border: "1px solid #414141",
              color: "#ddd",
              borderRadius: "9px",
            }}
          >
            <Filter size={16} />
            {showFilters ? "Hide Filters" : "More Filters"}
          </button>
        </div>

        {/* Search */}
        <div className="input-group mb-3">
          <span
            className="input-group-text"
            style={{
              background: "#202020",
              color: muted,
              borderColor: "#383838",
            }}
          >
            <Search size={17} />
          </span>

          <input
            type="text"
            className="form-control"
            placeholder="Search notifications..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              background: "#202020",
              border: "1px solid #383838",
              color: "#fff",
              boxShadow: "none",
            }}
          />
        </div>

        {/* Read filters */}
        <div
          className="d-flex flex-wrap gap-2 mb-3"
          role="group"
          aria-label="Notification read status"
        >
          {filters.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => setActiveFilter(filter.label)}
              className="btn btn-sm"
              style={{
                background:
                  activeFilter === filter.label
                    ? "rgba(214,174,85,0.15)"
                    : "#242424",
                border:
                  activeFilter === filter.label
                    ? `1px solid ${gold}`
                    : "1px solid #393939",
                color: activeFilter === filter.label ? lightGold : "#bbb",
                borderRadius: "8px",
                padding: "8px 13px",
              }}
            >
              {filter.label}
              <span className="ms-2">{filter.count}</span>
            </button>
          ))}
        </div>

        {/* Category filters */}
        {showFilters && (
          <div
            className="p-3 mb-3"
            style={{
              background: "#141414",
              border: "1px solid #333",
              borderRadius: "10px",
            }}
          >
            <div className="small fw-semibold mb-2" style={{ color: muted }}>
              FILTER BY CATEGORY
            </div>

            <div className="d-flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => setActiveCategory(category.value)}
                  className="btn btn-sm"
                  style={{
                    background:
                      activeCategory === category.value
                        ? "rgba(214,174,85,0.15)"
                        : "#252525",
                    border:
                      activeCategory === category.value
                        ? `1px solid ${gold}`
                        : "1px solid #393939",
                    color:
                      activeCategory === category.value ? lightGold : "#bbb",
                    borderRadius: "8px",
                  }}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div
          className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pt-2"
          style={{ borderTop: "1px solid #303030" }}
        >
          <span className="small" style={{ color: muted }}>
            Showing {filteredNotifications.length} of {notifications.length}{" "}
            notifications
          </span>

          {activeCategory !== "All" && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setActiveCategory("All")}
              style={{ color: lightGold }}
            >
              Reset category
              <X size={13} className="ms-1" />
            </button>
          )}
        </div>

        {/* Notification cards */}
        {filteredNotifications.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {filteredNotifications.map((notification) => {
              const config = notificationConfig[notification.type];
              const Icon = config.Icon;

              return (
                <article
                  key={notification.id}
                  className="p-3"
                  style={{
                    background: notification.read
                      ? "#151515"
                      : "rgba(214,174,85,0.045)",
                    border: notification.read
                      ? "1px solid #303030"
                      : "1px solid rgba(214,174,85,0.28)",
                    borderRadius: "12px",
                    transition: "border 0.2s ease",
                  }}
                >
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: "12px",
                        color: config.color,
                        background: config.background,
                      }}
                    >
                      <Icon size={21} />
                    </div>

                    <div className="flex-grow-1 min-width-0">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h6 className="fw-bold mb-0">{notification.title}</h6>

                        {!notification.read && (
                          <span
                            className="badge"
                            style={{
                              background: "rgba(75,155,255,0.15)",
                              color: "#75B9FF",
                            }}
                          >
                            Unread
                          </span>
                        )}
                      </div>

                      <p
                        className="small mb-2"
                        style={{
                          color: "#C5C5C5",
                          lineHeight: 1.6,
                        }}
                      >
                        {notification.message}
                      </p>

                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <span
                          className="small d-flex align-items-center gap-1"
                          style={{ color: muted }}
                        >
                          <Clock3 size={13} />
                          {notification.date}
                        </span>

                        <span className="small" style={{ color: config.color }}>
                          {config.label}
                        </span>
                      </div>

                      <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                        {notification.actionPath &&
                          notification.actionLabel && (
                            <Link
                              to={notification.actionPath}
                              onClick={() => markAsRead(notification.id)}
                              className="btn btn-sm d-flex align-items-center gap-2"
                              style={{
                                background: "rgba(214,174,85,0.13)",
                                color: lightGold,
                                border: "1px solid rgba(214,174,85,0.25)",
                                borderRadius: "7px",
                              }}
                            >
                              {notification.actionLabel}
                              <ArrowUpRight size={13} />
                            </Link>
                          )}

                        {!notification.read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notification.id)}
                            className="btn btn-sm d-flex align-items-center gap-1"
                            style={{
                              background: "transparent",
                              border: "1px solid #393939",
                              color: "#bbb",
                              borderRadius: "7px",
                            }}
                          >
                            <Check size={14} />
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      title="Delete notification"
                      aria-label={`Delete ${notification.title}`}
                      onClick={() => deleteNotification(notification.id)}
                      className="btn btn-sm flex-shrink-0"
                      style={{
                        color: "#888",
                        background: "transparent",
                        borderRadius: "8px",
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <div
              className="mx-auto d-flex align-items-center justify-content-center mb-3"
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                background: "rgba(214,174,85,0.09)",
                color: gold,
              }}
            >
              <Bell size={30} />
            </div>

            <h6 className="fw-bold mb-2">
              {notifications.length === 0
                ? "You're all caught up"
                : "No notifications found"}
            </h6>

            <p className="small mb-0" style={{ color: muted }}>
              {notifications.length === 0
                ? "New driver updates will appear here."
                : "Try changing your search or notification filters."}
            </p>

            {(search || activeFilter !== "All" || activeCategory !== "All") && (
              <button
                type="button"
                className="btn btn-sm mt-3"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                  setActiveCategory("All");
                }}
                style={{
                  background: gold,
                  color: "#111",
                  borderRadius: "8px",
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Clear all confirmation */}
      {showClearModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 2200,
            background: "rgba(0,0,0,0.78)",
            backdropFilter: "blur(6px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowClearModal(false);
            }
          }}
        >
          <div
            className="w-100 p-4 text-center"
            style={{
              maxWidth: "420px",
              background: "#191919",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "15px",
            }}
          >
            <div
              className="mx-auto d-flex align-items-center justify-content-center mb-3"
              style={{
                width: 55,
                height: 55,
                borderRadius: "50%",
                color: "#E58C8C",
                background: "rgba(229,140,140,0.12)",
              }}
            >
              <Trash2 size={24} />
            </div>

            <h5 className="fw-bold mb-2">Clear All Notifications?</h5>

            <p className="small mb-4" style={{ color: muted }}>
              This will remove all {notifications.length} notifications from
              your driver workspace. This action cannot be undone.
            </p>

            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="btn"
                style={{
                  background: "#292929",
                  color: "#ddd",
                  borderRadius: "8px",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={clearAllNotifications}
                className="btn fw-semibold d-flex align-items-center gap-2"
                style={{
                  background: "#B94A4A",
                  color: "#fff",
                  borderRadius: "8px",
                }}
              >
                <Trash2 size={15} />
                Clear Notifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DriverNotifications;
