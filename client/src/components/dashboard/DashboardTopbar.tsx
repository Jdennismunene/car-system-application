import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  Menu,
  CarFront,
  X,
  CheckCheck,
  ArrowRight,
  Inbox,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";

import { useNotifications } from "../../context/NotificationsContext";

interface DashboardTopbarProps {
  onMenuClick: () => void;
}

function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const topbarRef = useRef<HTMLDivElement | null>(null);

  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();

  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  const gold = "#D6AE55";

  useEffect(() => {
    if (!topbarRef.current) return;

    const animation = gsap.fromTo(
      topbarRef.current,
      { opacity: 0, y: -15 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
      },
    );

    return () => {
      animation.kill();
    };
  }, []);

  const openNotifications = () => {
    setNotificationsOpen(false);
    navigate("/dashboard/notifications");
  };

  const handleNotificationClick = (id: number) => {
    markAsRead(id);
    openNotifications();
  };

  const formatNotificationDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
    });
  };

  const recentNotifications = notifications.slice(0, 4);

  return (
    <header
      ref={topbarRef}
      className="position-sticky top-0 w-100"
      style={{
        zIndex: 1030,
        background: "rgba(12,12,12,0.88)",
        backdropFilter: "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        borderBottom: "1px solid rgba(214,174,85,0.15)",
      }}
    >
      <div className="d-flex align-items-center justify-content-between gap-3 px-3 px-md-4 py-3">
        {/* LEFT SECTION */}
        <div className="d-flex align-items-center gap-3 flex-grow-1">
          {/* MOBILE MENU */}
          <button
            type="button"
            className="btn d-lg-none p-2"
            onClick={onMenuClick}
            style={{
              color: gold,
              background: "rgba(214,174,85,0.08)",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "10px",
            }}
            aria-label="Open dashboard menu"
          >
            <Menu size={20} />
          </button>

          {/* SEARCH */}
          <div
            className="position-relative d-none d-sm-flex align-items-center"
            style={{ width: "min(100%, 390px)" }}
          >
            <Search
              size={18}
              className="position-absolute"
              style={{
                left: "15px",
                color: gold,
                pointerEvents: "none",
              }}
            />

            <input
              type="search"
              className="form-control"
              placeholder="Search vehicles, bookings..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{
                background: "rgba(255,255,255,0.045)",
                border: "1px solid rgba(214,174,85,0.17)",
                borderRadius: "12px",
                color: "#FFFFFF",
                padding: "12px 42px",
                fontSize: "13px",
                boxShadow: "none",
              }}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="btn position-absolute end-0 p-2 me-1"
                style={{ color: "#888888" }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* MOBILE BRAND */}
          <div className="d-sm-none d-flex align-items-center gap-2">
            <CarFront size={20} color={gold} />
            <span
              className="fw-bold"
              style={{ color: gold, letterSpacing: "1px" }}
            >
              CaRz.
            </span>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="d-flex align-items-center gap-2 gap-md-3">
          {/* NOTIFICATIONS */}
          <div className="position-relative">
            <button
              type="button"
              className="btn position-relative d-flex align-items-center justify-content-center"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              style={{
                width: "42px",
                height: "42px",
                color: "#D5D5D5",
                background: "rgba(255,255,255,0.045)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px",
              }}
              aria-label={`Notifications, ${unreadCount} unread`}
              aria-expanded={notificationsOpen}
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span
                  className="position-absolute d-flex align-items-center justify-content-center rounded-pill"
                  style={{
                    minWidth: "17px",
                    height: "17px",
                    top: "-5px",
                    right: "-5px",
                    padding: "0 4px",
                    background: gold,
                    color: "#080808",
                    fontSize: "9px",
                    fontWeight: 800,
                    border: "2px solid #0C0C0C",
                  }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                className="position-absolute end-0 mt-3 p-3"
                style={{
                  width: "340px",
                  maxWidth: "calc(100vw - 30px)",
                  background: "#171717",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "16px",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
                  maxHeight: "min(500px, 75vh)",
                  overflowY: "auto",
                }}
              >
                {/* DROPDOWN HEADER */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <strong className="small">Notifications</strong>

                    <div style={{ color: "#888", fontSize: "10px" }}>
                      {unreadCount} unread notification
                      {unreadCount !== 1 ? "s" : ""}
                    </div>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="btn p-1 d-flex align-items-center gap-1"
                      style={{
                        color: gold,
                        fontSize: "10px",
                      }}
                    >
                      <CheckCheck size={13} />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* NOTIFICATION LIST */}
                {recentNotifications.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {recentNotifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => handleNotificationClick(notification.id)}
                        className="btn text-start p-3 rounded-3 w-100"
                        style={{
                          background: notification.read
                            ? "rgba(255,255,255,0.025)"
                            : "rgba(214,174,85,0.075)",
                          border: notification.read
                            ? "1px solid rgba(255,255,255,0.06)"
                            : "1px solid rgba(214,174,85,0.15)",
                          color: "#FFFFFF",
                        }}
                      >
                        <div className="d-flex gap-2 align-items-start">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: "34px",
                              height: "34px",
                              background: "rgba(214,174,85,0.12)",
                              color: gold,
                            }}
                          >
                            <CarFront size={17} />
                          </div>

                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between gap-2">
                              <span
                                className="small fw-semibold"
                                style={{ color: "#F5F5F5" }}
                              >
                                {notification.title}
                              </span>

                              {!notification.read && (
                                <span
                                  className="rounded-circle flex-shrink-0 mt-1"
                                  style={{
                                    width: "7px",
                                    height: "7px",
                                    background: gold,
                                  }}
                                />
                              )}
                            </div>

                            <p
                              className="mb-1 mt-1"
                              style={{
                                color: "#999",
                                fontSize: "11px",
                                lineHeight: 1.5,
                              }}
                            >
                              {notification.message}
                            </p>

                            <small
                              style={{
                                color: "#777",
                                fontSize: "9px",
                              }}
                            >
                              {formatNotificationDate(notification.date)}
                            </small>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Inbox size={30} color="#777" />

                    <p
                      className="small fw-semibold mt-2 mb-1"
                      style={{ color: "#ddd" }}
                    >
                      You're all caught up!
                    </p>

                    <small style={{ color: "#777" }}>
                      No notifications available.
                    </small>
                  </div>
                )}

                {/* VIEW ALL */}
                <button
                  type="button"
                  onClick={openNotifications}
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2 mt-3"
                  style={{
                    background: gold,
                    color: "#090909",
                    border: "none",
                    borderRadius: "9px",
                    padding: "10px",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  View all notifications
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>

          {/* PROFILE */}
          <div className="position-relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="btn d-flex align-items-center gap-2 p-1"
              style={{
                color: "#FFFFFF",
                border: "1px solid rgba(214,174,85,0.18)",
                background: "rgba(255,255,255,0.035)",
                borderRadius: "30px",
              }}
              aria-expanded={profileOpen}
            >
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                style={{
                  width: "35px",
                  height: "35px",
                  background: "linear-gradient(135deg, #F2D58A, #A87924)",
                  color: "#090909",
                  fontSize: "13px",
                }}
              >
                U
              </div>

              <div className="d-none d-md-block text-start">
                <div className="small fw-semibold">User Account</div>
                <small style={{ color: "#888888", fontSize: "10px" }}>
                  Customer
                </small>
              </div>

              <ChevronDown
                size={15}
                className="me-2 d-none d-md-block"
                color="#A5A5A5"
              />
            </button>

            {profileOpen && (
              <div
                className="position-absolute end-0 mt-3 p-2"
                style={{
                  width: "220px",
                  background: "#171717",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "15px",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
                }}
              >
                <div
                  className="px-3 py-2 mb-2"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="small fw-semibold">User Account</div>
                  <small style={{ color: "#888888" }}>Customer account</small>
                </div>

                <Link
                  to="/dashboard/profile"
                  onClick={() => setProfileOpen(false)}
                  className="d-flex align-items-center gap-2 text-decoration-none p-2 rounded-2"
                  style={{ color: "#C5C5C5", fontSize: "13px" }}
                >
                  <UserRound size={16} color={gold} />
                  My Profile
                </Link>

                <Link
                  to="/dashboard/settings"
                  onClick={() => setProfileOpen(false)}
                  className="d-flex align-items-center gap-2 text-decoration-none p-2 rounded-2"
                  style={{ color: "#C5C5C5", fontSize: "13px" }}
                >
                  <Settings size={16} color={gold} />
                  Account Settings
                </Link>

                <Link
                  to="/dashboard/notifications"
                  onClick={() => setProfileOpen(false)}
                  className="d-flex align-items-center gap-2 text-decoration-none p-2 rounded-2"
                  style={{ color: "#C5C5C5", fontSize: "13px" }}
                >
                  <CheckCheck size={16} color={gold} />
                  Notifications
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default DashboardTopbar;
