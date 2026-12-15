
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  CarFront,
  MessageCircle,
  CalendarDays,
  BadgeCheck,
  Settings,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Trash2,
  Check,
  CheckCheck,
  Search,
  Filter,
  X,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";

import { api } from "../../services/api";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type NotificationType =
  | "listing"
  | "inquiry"
  | "booking"
  | "verification"
  | "sales"
  | "system";

type FilterType = "All" | "Unread" | "Read";

interface ApiNotification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  actor: number | null;
  actor_name: string | null;
  vehicle: number | null;
  vehicle_name: string | null;
  inquiry: number | null;
  inquiry_id: number | null;
  link_url: string;
  metadata: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

interface NotificationResponse {
  count?: number;
  results?: ApiNotification[];
}

interface DealerNotification {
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

const notificationConfig: Record<
  NotificationType,
  {
    label: string;
    color: string;
    background: string;
    Icon: LucideIcon;
  }
> = {
  listing: {
    label: "Vehicle Listing",
    color: gold,
    background: "rgba(214,174,85,0.13)",
    Icon: CarFront,
  },
  inquiry: {
    label: "Customer Inquiry",
    color: "#75B9FF",
    background: "rgba(75,155,255,0.13)",
    Icon: MessageCircle,
  },
  booking: {
    label: "Booking",
    color: "#C58BE8",
    background: "rgba(197,139,232,0.13)",
    Icon: CalendarDays,
  },
  verification: {
    label: "Verification",
    color: "#75D6A0",
    background: "rgba(75,200,130,0.13)",
    Icon: BadgeCheck,
  },
  sales: {
    label: "Sales",
    color: "#75D6A0",
    background: "rgba(75,200,130,0.13)",
    Icon: CheckCircle2,
  },
  system: {
    label: "System",
    color: "#AAAAAA",
    background: "rgba(150,150,150,0.13)",
    Icon: Settings,
  },
};

function getNotificationType(value: string): NotificationType {
  switch (value) {
    case "INQUIRY_RECEIVED":
    case "INQUIRY_MESSAGE":
      return "inquiry";

    case "VEHICLE_APPROVED":
    case "VEHICLE_REJECTED":
      return "listing";

    case "VEHICLE_SOLD":
    case "VEHICLE_RENTED":
      return "sales";

    case "SYSTEM":
      return "system";

    default:
      return "system";
  }
}

function getActionLabel(type: NotificationType): string {
  switch (type) {
    case "inquiry":
      return "View Inquiry";
    case "listing":
      return "View Inventory";
    case "booking":
      return "Review Booking";
    case "verification":
      return "View Verification";
    case "sales":
      return "View Analytics";
    default:
      return "View Details";
  }
}

function formatNotificationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (sameDay) {
    return `Today, ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapNotification(item: ApiNotification): DealerNotification {
  const type = getNotificationType(item.notification_type);

  return {
    id: item.id,
    title: item.title,
    message: item.message,
    type,
    date: formatNotificationDate(item.created_at),
    timestamp: new Date(item.created_at).getTime(),
    read: item.is_read,
    actionLabel: getActionLabel(type),
    actionPath: item.link_url || undefined,
  };
}

function DealerNotifications() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [notifications, setNotifications] = useState<
    DealerNotification[]
  >([]);

  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [activeFilter, setActiveFilter] =
    useState<FilterType>("All");

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  const [actionError, setActionError] = useState("");

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  // Fetch notifications and unread count from Django.
  const fetchNotifications = async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [notificationResponse, countResponse] = await Promise.all([
        api.get<ApiNotification[] | NotificationResponse>(
          "/notifications/"
        ),
        api.get<{ unread_count: number }>(
          "/notifications/unread-count/"
        ),
      ]);

      const items = Array.isArray(notificationResponse)
        ? notificationResponse
        : notificationResponse.results || [];

      setNotifications(items.map(mapNotification));
      setUnreadCount(countResponse.unread_count ?? 0);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      setError(
        "Unable to load your notifications. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const context = gsap.context(() => {
      gsap.from(".dealer-notifications-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-notification-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".dealer-notifications-content", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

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
          activeCategory === "All" ||
          item.type === activeCategory;

        const matchesSearch =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.message.toLowerCase().includes(query);

        return (
          matchesReadFilter &&
          matchesCategory &&
          matchesSearch
        );
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [notifications, activeFilter, activeCategory, search]);

  // Mark one notification as read on the backend.
  const markAsRead = async (id: number) => {
    const notification = notifications.find(
      (item) => item.id === id
    );

    if (!notification || notification.read) return;

    try {
      await api.patch(`/notifications/${id}/read/`, {});

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read: true } : item
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      setActionError("Could not update this notification. Please try again.");
    }
  };

  // Mark all notifications as read on the backend.
  const markAllAsRead = async () => {
    if (unreadCount === 0 || actionLoading) return;

    setActionLoading(true);
    setActionError("");

    try {
      await api.patch("/notifications/mark-all-read/", {});

      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
      setActionError("Could not mark all notifications as read.");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete one notification from the database.
  const deleteNotification = async (id: number) => {
    const notification = notifications.find(
      (item) => item.id === id
    );

    if (!notification) return;

    try {
      await api.delete(`/notifications/${id}/`);

      setNotifications((current) =>
        current.filter((item) => item.id !== id)
      );

      if (!notification.read) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
      setActionError("Could not delete this notification.");
    }
  };

  // Delete every notification using the existing individual delete endpoint.
  const clearAllNotifications = async () => {
    if (actionLoading || notifications.length === 0) return;

    setActionLoading(true);
    setActionError("");

    try {
      await Promise.all(
        notifications.map((item) =>
          api.delete(`/notifications/${item.id}/`)
        )
      );

      setNotifications([]);
      setUnreadCount(0);
      setShowClearModal(false);
    } catch (err) {
      console.error("Failed to clear notifications:", err);
      setActionError(
        "Some notifications could not be deleted. Refresh and try again."
      );

      await fetchNotifications(true);
    } finally {
      setActionLoading(false);
    }
  };

  const filters: { label: FilterType; count: number }[] = [
    { label: "All", count: notifications.length },
    { label: "Unread", count: unreadCount },
    { label: "Read", count: readCount },
  ];

  const categories = [
    { label: "All", value: "All" },
    { label: "Listings", value: "listing" },
    { label: "Inquiries", value: "inquiry" },
    { label: "Bookings", value: "booking" },
    { label: "Verification", value: "verification" },
    { label: "Sales", value: "sales" },
    { label: "System", value: "system" },
  ];

  const stats = [
    {
      label: "Total Notifications",
      value: notifications.length,
      description: "All business updates",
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

  return (
    <div ref={pageRef} className="dealer-notifications-page text-white">
      {/* Header */}
      <div className="dealer-notifications-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / NOTIFICATIONS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Business Notifications</h2>
            <p className="mb-0" style={{ color: muted }}>
              Stay informed about your listings, customers, bookings and dealership activity.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fetchNotifications(true)}
              disabled={refreshing || loading}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: "#292929",
                border: "1px solid #414141",
                color: "#ddd",
                borderRadius: "9px",
              }}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              disabled={unreadCount === 0 || actionLoading}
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
              disabled={notifications.length === 0 || actionLoading}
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

      {/* Error messages */}
      {(error || actionError) && (
        <div
          className="alert d-flex justify-content-between align-items-center gap-2 mb-3"
          style={{
            background: "rgba(185,74,74,0.12)",
            color: "#F0A0A0",
            border: "1px solid rgba(185,74,74,0.3)",
          }}
        >
          <span>{error || actionError}</span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setError("");
              setActionError("");
              fetchNotifications(true);
            }}
            style={{ color: "#F0A0A0" }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.Icon;

          return (
            <div className="col-12 col-sm-4" key={stat.label}>
              <div
                className="dealer-notification-stat h-100 p-3 p-lg-4"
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

                <h3 className="fw-bold mb-1">
                  {loading ? "—" : stat.value}
                </h3>
                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Activity feed */}
      <section
        className="dealer-notifications-content p-3 p-lg-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Your Activity Feed</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Important updates from your dealer account.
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
        <div className="d-flex flex-wrap gap-2 mb-3">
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
                color:
                  activeFilter === filter.label ? lightGold : "#bbb",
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
                      activeCategory === category.value
                        ? lightGold
                        : "#bbb",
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
            Showing {filteredNotifications.length} of {notifications.length} notifications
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

        {/* Loading */}
        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border"
              role="status"
              style={{ color: gold }}
            />
            <p className="small mt-3 mb-0" style={{ color: muted }}>
              Loading your notifications...
            </p>
          </div>
        ) : filteredNotifications.length > 0 ? (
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

                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h6 className="fw-bold mb-0">
                          {notification.title}
                        </h6>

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
                        style={{ color: "#C5C5C5", lineHeight: 1.6 }}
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
                        {notification.actionPath && (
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
                            {notification.actionLabel || "View Details"}
                            <ExternalLink size={13} />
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
                ? "New business updates will appear here."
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
              This will permanently delete all {notifications.length} notifications from your account.
            </p>

            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                disabled={actionLoading}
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
                disabled={actionLoading}
                onClick={clearAllNotifications}
                className="btn fw-semibold d-flex align-items-center gap-2"
                style={{
                  background: "#B94A4A",
                  color: "#fff",
                  borderRadius: "8px",
                }}
              >
                <Trash2 size={15} />
                {actionLoading ? "Deleting..." : "Clear Notifications"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerNotifications;