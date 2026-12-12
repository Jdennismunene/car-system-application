import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  CarFront,
  CalendarCheck,
  MessageSquare,
  ShieldCheck,
  Clock,
  Filter,
  Inbox,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import gsap from "gsap";

import { useNotifications } from "../../context/NotificationsContext";

type NotificationType = "booking" | "listing" | "inquiry" | "system" | "rental";

type FilterType = "All" | "Unread" | "Read";

const notificationIcons: Record<NotificationType, LucideIcon> = {
  booking: CalendarCheck,
  listing: CarFront,
  inquiry: MessageSquare,
  system: ShieldCheck,
  rental: Clock,
};

const notificationColors: Record<NotificationType, string> = {
  booking: "#D6AE55",
  listing: "#8FCB83",
  inquiry: "#82B7E8",
  system: "#B99AE8",
  rental: "#E89B5A",
};

function getNotificationType(type: string): NotificationType {
  const validTypes: NotificationType[] = [
    "booking",
    "listing",
    "inquiry",
    "system",
    "rental",
  ];

  return validTypes.includes(type as NotificationType)
    ? (type as NotificationType)
    : "system";
}

function formatNotificationTime(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  const difference = Date.now() - parsedDate.getTime();
  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatNotificationDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (parsedDate.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (parsedDate.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Notifications() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<FilterType>("All");

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<
    number | null
  >(null);

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "Unread") {
      return notifications.filter((notification) => !notification.read);
    }

    if (activeFilter === "Read") {
      return notifications.filter((notification) => notification.read);
    }

    return notifications;
  }, [notifications, activeFilter]);

  useEffect(() => {
    if (!pageRef.current) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        ".notification-header",
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      );

      gsap.fromTo(
        ".notification-stat",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.12,
          delay: 0.15,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        ".notification-card",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          delay: 0.25,
          ease: "power3.out",
        },
      );
    }, pageRef);

    return () => context.revert();
  }, [activeFilter, notifications.length]);

  const handleDeleteNotification = (id: number) => {
    deleteNotification(id);
    setShowDeleteConfirmation(null);
  };

  const handleClearAll = () => {
    clearNotifications();
    setShowDeleteConfirmation(null);
  };

  const getCount = (filter: FilterType) => {
    if (filter === "Unread") return unreadCount;

    if (filter === "Read") {
      return notifications.length - unreadCount;
    }

    return notifications.length;
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{
        background: "#080808",
        minHeight: "100%",
        color: "#F5F5F5",
      }}
    >
      {/* HEADER */}
      <div className="notification-header mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div
              className="d-flex align-items-center gap-2 mb-2"
              style={{ color: "#D6AE55" }}
            >
              <Bell size={17} />

              <span
                className="text-uppercase fw-semibold"
                style={{ fontSize: "11px", letterSpacing: "2px" }}
              >
                Stay updated
              </span>
            </div>

            <h2 className="fw-bold mb-2" style={{ fontSize: "28px" }}>
              Notifications
            </h2>

            <p className="mb-0" style={{ color: "#929292", fontSize: "14px" }}>
              Keep track of your bookings, listings, and account activity.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: unreadCount > 0 ? "#D6AE55" : "#252525",
                color: unreadCount > 0 ? "#080808" : "#777",
                border: "none",
                borderRadius: "9px",
                padding: "11px 15px",
                fontSize: "13px",
                fontWeight: 700,
              }}
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteConfirmation(-1)}
              disabled={notifications.length === 0}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: "#191919",
                color: notifications.length > 0 ? "#E18A8A" : "#777",
                border: "1px solid #303030",
                borderRadius: "9px",
                padding: "11px 15px",
                fontSize: "13px",
              }}
            >
              <Trash2 size={15} />
              Clear all
            </button>
          </div>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="notification-stat h-100 p-3 p-md-4"
            style={{
              background: "linear-gradient(135deg, #1B1B1B, #111)",
              border: "1px solid #34302A",
              borderRadius: "13px",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Total notifications
                </p>

                <h3 className="fw-bold mb-0">{notifications.length}</h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{ background: "#D6AE5518", color: "#D6AE55" }}
              >
                <Bell size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="notification-stat h-100 p-3 p-md-4"
            style={{
              background: "linear-gradient(135deg, #1B1B1B, #111)",
              border: "1px solid #34302A",
              borderRadius: "13px",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Unread notifications
                </p>

                <h3 className="fw-bold mb-0" style={{ color: "#D6AE55" }}>
                  {unreadCount}
                </h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{ background: "#D6AE5518", color: "#D6AE55" }}
              >
                <Inbox size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="notification-stat h-100 p-3 p-md-4"
            style={{
              background: "linear-gradient(135deg, #1B1B1B, #111)",
              border: "1px solid #34302A",
              borderRadius: "13px",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Read notifications
                </p>

                <h3 className="fw-bold mb-0">
                  {notifications.length - unreadCount}
                </h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{ background: "#8FCB8318", color: "#8FCB83" }}
              >
                <CheckCheck size={23} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NOTIFICATION LIST */}
      <div
        className="p-3 p-md-4"
        style={{
          background: "#111",
          border: "1px solid #292929",
          borderRadius: "15px",
        }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Your activity</h5>

            <p className="mb-0" style={{ color: "#888", fontSize: "12px" }}>
              Your latest updates and alerts.
            </p>
          </div>

          <div
            className="d-flex flex-wrap align-items-center gap-2"
            style={{ color: "#999", fontSize: "12px" }}
          >
            <Filter size={15} />
            <span>Filter:</span>

            <div
              className="d-flex gap-1 p-1"
              style={{
                background: "#080808",
                border: "1px solid #303030",
                borderRadius: "9px",
              }}
            >
              {(["All", "Unread", "Read"] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className="btn"
                  style={{
                    background:
                      activeFilter === filter ? "#D6AE55" : "transparent",
                    color: activeFilter === filter ? "#080808" : "#999",
                    border: "none",
                    borderRadius: "6px",
                    padding: "7px 10px",
                    fontSize: "12px",
                    fontWeight: activeFilter === filter ? 700 : 500,
                  }}
                >
                  {filter}
                  <span className="ms-1">({getCount(filter)})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredNotifications.length > 0 ? (
          <div className="d-flex flex-column gap-2">
            {filteredNotifications.map((notification) => {
              const type = getNotificationType(notification.type);
              const Icon = notificationIcons[type];
              const iconColor = notificationColors[type];

              return (
                <div
                  key={notification.id}
                  className="notification-card position-relative p-3"
                  style={{
                    background: notification.read ? "#171717" : "#211D14",
                    border: notification.read
                      ? "1px solid #292929"
                      : "1px solid #5B4928",
                    borderRadius: "11px",
                    transition: "all 0.25s ease",
                  }}
                >
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "45px",
                        height: "45px",
                        background: `${iconColor}18`,
                        color: iconColor,
                      }}
                    >
                      <Icon size={21} />
                    </div>

                    <div className="flex-grow-1 min-width-0">
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                        <div className="d-flex align-items-center flex-wrap gap-2">
                          <h6
                            className="fw-bold mb-0"
                            style={{ fontSize: "14px" }}
                          >
                            {notification.title}
                          </h6>

                          {!notification.read && (
                            <span
                              style={{
                                width: "7px",
                                height: "7px",
                                borderRadius: "50%",
                                background: "#D6AE55",
                              }}
                            />
                          )}
                        </div>

                        <span
                          style={{
                            color: "#888",
                            fontSize: "11px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatNotificationTime(notification.date)}
                        </span>
                      </div>

                      <p
                        className="my-2"
                        style={{
                          color: "#A7A7A7",
                          fontSize: "13px",
                          lineHeight: 1.7,
                        }}
                      >
                        {notification.message}
                      </p>

                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span
                          style={{
                            color: "#777",
                            fontSize: "11px",
                          }}
                        >
                          {formatNotificationDate(notification.date)}
                        </span>

                        <div className="d-flex flex-wrap gap-2">
                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              className="btn d-flex align-items-center gap-1"
                              style={{
                                background: "#D6AE5515",
                                color: "#D6AE55",
                                border: "1px solid #6B542C",
                                borderRadius: "7px",
                                fontSize: "11px",
                                padding: "6px 9px",
                              }}
                            >
                              <Check size={13} />
                              Mark as read
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setShowDeleteConfirmation(notification.id)
                            }
                            className="btn d-flex align-items-center gap-1"
                            style={{
                              background: "#242020",
                              color: "#D88A8A",
                              border: "1px solid #493232",
                              borderRadius: "7px",
                              fontSize: "11px",
                              padding: "6px 9px",
                            }}
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
              style={{
                width: "75px",
                height: "75px",
                background: "#D6AE5515",
                color: "#D6AE55",
              }}
            >
              <Inbox size={32} />
            </div>

            <h5 className="fw-bold mb-2">No notifications found</h5>

            <p className="mb-0" style={{ color: "#888", fontSize: "13px" }}>
              {activeFilter === "Unread"
                ? "You're all caught up! There are no unread notifications."
                : activeFilter === "Read"
                  ? "You don't have any read notifications yet."
                  : "Your notifications will appear here when you receive updates."}
            </p>
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirmation !== null && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
            zIndex: 2000,
          }}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "420px",
              background: "#171717",
              border: "1px solid #5B4928",
              borderRadius: "16px",
              boxShadow: "0 20px 70px rgba(0,0,0,0.5)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div
                className="rounded-3 p-3"
                style={{ background: "#E18A8A18", color: "#E18A8A" }}
              >
                <Trash2 size={23} />
              </div>

              <button
                type="button"
                onClick={() => setShowDeleteConfirmation(null)}
                className="btn p-1"
                style={{ color: "#999" }}
              >
                <X size={21} />
              </button>
            </div>

            <h5 className="fw-bold mb-2">
              {showDeleteConfirmation === -1
                ? "Clear all notifications?"
                : "Delete notification?"}
            </h5>

            <p
              className="mb-4"
              style={{
                color: "#999",
                fontSize: "13px",
                lineHeight: 1.7,
              }}
            >
              {showDeleteConfirmation === -1
                ? "This will permanently remove all notifications from your CaRz notification center."
                : "This notification will be permanently removed from your notifications list."}
            </p>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirmation(null)}
                className="btn"
                style={{
                  background: "#292929",
                  color: "#DDD",
                  border: "1px solid #444",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "13px",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() =>
                  showDeleteConfirmation === -1
                    ? handleClearAll()
                    : handleDeleteNotification(showDeleteConfirmation)
                }
                className="btn"
                style={{
                  background: "#B84D4D",
                  color: "#FFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "13px",
                  fontWeight: 700,
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;
