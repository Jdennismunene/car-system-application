import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CarFront,
  ClipboardList,
  Route,
  CalendarDays,
  Wallet,
  Bell,
  UserRound,
  BadgeCheck,
  Settings,
  X,
  LogOut,
  MapPinned,
} from "lucide-react";

const gold = "#D6AE55";

function DriverDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      path: "/driver",
    },
    {
      label: "Ride Requests",
      icon: ClipboardList,
      path: "/driver/requests",
    },
    {
      label: "My Trips",
      icon: Route,
      path: "/driver/trips",
    },
    {
      label: "My Vehicle",
      icon: CarFront,
      path: "/driver/vehicle",
    },
    {
      label: "Availability",
      icon: CalendarDays,
      path: "/driver/availability",
    },
    {
      label: "Earnings",
      icon: Wallet,
      path: "/driver/earnings",
    },
    {
      label: "Notifications",
      icon: Bell,
      path: "/driver/notifications",
    },
    {
      label: "Driver Profile",
      icon: UserRound,
      path: "/driver/profile",
    },
    {
      label: "Verification",
      icon: BadgeCheck,
      path: "/driver/verification",
    },
    {
      label: "Account Settings",
      icon: Settings,
      path: "/driver/settings",
    },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div
      className="d-flex min-vh-100 driver-dashboard-layout"
      style={{
        background: "#080808",
        color: "#F5F5F5",
        overflowX: "hidden",
      }}
    >
      {/* Mobile overlay */}
      <div
        className={`driver-dashboard-overlay ${
          sidebarOpen ? "driver-dashboard-overlay-visible" : ""
        }`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`driver-dashboard-sidebar ${
          sidebarOpen ? "driver-dashboard-sidebar-open" : ""
        }`}
      >
        {/* Brand */}
        <div
          className="d-flex align-items-center justify-content-between px-4 py-4"
          style={{
            borderBottom: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div>
            <h3
              className="fw-bold mb-0"
              style={{
                color: gold,
                letterSpacing: "2px",
              }}
            >
              CaRz<span style={{ color: "#FFFFFF" }}>.</span>
            </h3>

            <small
              style={{
                color: "#888",
                fontSize: "9px",
                letterSpacing: "2px",
              }}
            >
              DRIVER PORTAL
            </small>
          </div>

          <button
            type="button"
            className="btn d-lg-none text-white"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        {/* Driver identity */}
        <div className="px-3 pt-4">
          <div
            className="d-flex align-items-center gap-3 p-3 rounded-3"
            style={{
              background: "rgba(214,174,85,0.07)",
              border: "1px solid rgba(214,174,85,0.16)",
            }}
          >
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: 42,
                height: 42,
                background: "linear-gradient(135deg, #E6C36D, #A87924)",
                color: "#090909",
                flexShrink: 0,
              }}
            >
              <CarFront size={21} />
            </div>

            <div className="overflow-hidden">
              <div className="small fw-semibold text-white">Driver Account</div>
              <small style={{ color: "#999", fontSize: 11 }}>
                Driver Workspace
              </small>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-3 pt-4 flex-grow-1 overflow-auto">
          <small
            className="px-3 fw-semibold"
            style={{
              color: "#777",
              letterSpacing: "1.5px",
              fontSize: 10,
            }}
          >
            DRIVER MANAGEMENT
          </small>

          <nav className="mt-3 d-flex flex-column gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/driver"}
                  onClick={closeSidebar}
                  className="text-decoration-none"
                  style={({ isActive }) => ({
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                    padding: "13px 15px",
                    marginBottom: 7,
                    borderRadius: 10,
                    color: isActive ? gold : "#999",
                    background: isActive
                      ? "linear-gradient(90deg, rgba(214,174,85,0.16), rgba(214,174,85,0.04))"
                      : "transparent",
                    border: isActive
                      ? "1px solid rgba(214,174,85,0.2)"
                      : "1px solid transparent",
                    fontWeight: isActive ? 600 : 400,
                    transition: "all 0.25s ease",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={18} />
                      <span>{item.label}</span>

                      {isActive && (
                        <span
                          className="ms-auto"
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: gold,
                            boxShadow: "0 0 10px rgba(214,174,85,0.7)",
                          }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom driver profile */}
        <div
          className="p-3"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div
            className="d-flex align-items-center gap-3 p-3 rounded-3"
            style={{
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(214,174,85,0.12)",
            }}
          >
            <div
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
              style={{
                width: 38,
                height: 38,
                flexShrink: 0,
                background: "linear-gradient(135deg, #D6AE55, #A87924)",
                color: "#090909",
              }}
            >
              D
            </div>

            <div className="flex-grow-1 overflow-hidden">
              <div className="small fw-semibold text-white">Driver Account</div>
              <small style={{ color: "#888", fontSize: 11 }}>
                Driver Portal
              </small>
            </div>

            <button
              type="button"
              className="btn p-1"
              title="Log out"
              aria-label="Log out"
              style={{ color: "#A5A5A5" }}
              onClick={() => {
                // Authentication logout will be connected later.
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="driver-dashboard-main flex-grow-1 min-vh-100">
        {/* Topbar */}
        <header
          className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3"
          style={{
            background: "rgba(15,15,15,0.94)",
            borderBottom: "1px solid rgba(214,174,85,0.14)",
            position: "sticky",
            top: 0,
            zIndex: 100,
            backdropFilter: "blur(16px)",
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn d-lg-none p-2"
              style={{
                color: gold,
                background: "rgba(214,174,85,0.1)",
              }}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <MapPinned size={20} />
            </button>

            <div>
              <div className="fw-semibold">Driver Workspace</div>
              <small style={{ color: "#888", fontSize: 11 }}>
                Manage your rides and driving activity
              </small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span
              className="d-none d-sm-inline-block small"
              style={{ color: "#999" }}
            >
              Driver Portal
            </span>

            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: 38,
                height: 38,
                background: "rgba(214,174,85,0.13)",
                color: gold,
              }}
            >
              <UserRound size={18} />
            </div>
          </div>
        </header>

        <main className="p-3 p-md-4 p-xl-5 driver-dashboard-content">
          <Outlet />
        </main>
      </div>

      {/* Responsive styles */}
      <style>
        {`
          .driver-dashboard-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: 270px;
            height: 100vh;
            display: flex;
            flex-direction: column;
            background: linear-gradient(180deg, #151515, #090909);
            border-right: 1px solid rgba(214,174,85,0.18);
            z-index: 1050;
            transform: translateX(0);
            transition: transform 0.35s ease;
          }

          .driver-dashboard-main {
            margin-left: 270px;
            width: calc(100% - 270px);
            min-width: 0;
          }

          .driver-dashboard-overlay {
            display: none;
          }

          @media (max-width: 991.98px) {
            .driver-dashboard-sidebar {
              transform: translateX(-100%);
              box-shadow: 15px 0 45px rgba(0,0,0,0.5);
            }

            .driver-dashboard-sidebar.driver-dashboard-sidebar-open {
              transform: translateX(0);
            }

            .driver-dashboard-main {
              margin-left: 0;
              width: 100%;
            }

            .driver-dashboard-overlay {
              display: block;
              position: fixed;
              inset: 0;
              background: rgba(0,0,0,0.75);
              backdrop-filter: blur(4px);
              z-index: 1040;
              opacity: 0;
              visibility: hidden;
              pointer-events: none;
              transition: opacity 0.3s ease, visibility 0.3s ease;
            }

            .driver-dashboard-overlay.driver-dashboard-overlay-visible {
              opacity: 1;
              visibility: visible;
              pointer-events: auto;
            }
          }

          @media (max-width: 575.98px) {
            .driver-dashboard-content {
              padding: 16px !important;
            }
          }
        `}
      </style>
    </div>
  );
}

export default DriverDashboardLayout;
