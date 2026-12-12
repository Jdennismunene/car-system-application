import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CarFront,
  ShoppingCart,
  KeyRound,
  MapPinned,
  Wrench,
  Heart,
  Settings,
  UserRound,
  X,
  LogOut,
  MessageCircle,
} from "lucide-react";

import DashboardTopbar from "../../components/dashboard/DashboardTopbar";

const gold = "#D6AE55";

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Explore Cars", icon: CarFront, path: "/dashboard/vehicles" },
    { label: "My Listings", icon: ShoppingCart, path: "/dashboard/listings" },
    { label: "Inquiries", icon: MessageCircle, path: "/dashboard/inquiries" },
    { label: "Car Rentals", icon: KeyRound, path: "/dashboard/rentals" },
    { label: "Ride Bookings", icon: MapPinned, path: "/dashboard/rides" },
    { label: "Car Parts", icon: Wrench, path: "/dashboard/parts" },
    { label: "Saved Vehicles", icon: Heart, path: "/dashboard/saved" },
    { label: "My Profile", icon: UserRound, path: "/dashboard/profile" },
    { label: "Settings", icon: Settings, path: "/dashboard/settings" },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div
      className="d-flex min-vh-100 dashboard-layout"
      style={{
        background: "#080808",
        color: "#F5F5F5",
        overflowX: "hidden",
      }}
    >
      {/* MOBILE OVERLAY */}
      <div
        className={`dashboard-overlay ${
          sidebarOpen ? "dashboard-overlay-visible" : ""
        }`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* SIDEBAR */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "dashboard-sidebar-open" : ""
        }`}
      >
        {/* BRAND */}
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
                color: "#888888",
                fontSize: "9px",
                letterSpacing: "2px",
              }}
            >
              PREMIUM AUTOMOTIVE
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

        {/* NAVIGATION */}
        <div className="px-3 pt-4 flex-grow-1 overflow-auto">
          <small
            className="px-3 fw-semibold"
            style={{
              color: "#777777",
              letterSpacing: "1.5px",
              fontSize: "10px",
            }}
          >
            MAIN MENU
          </small>

          <nav className="mt-3 d-flex flex-column gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={closeSidebar}
                  className="text-decoration-none"
                  style={({ isActive }) => ({
                    display: "flex",
                    alignItems: "center",
                    gap: "13px",
                    padding: "13px 15px",
                    marginBottom: "7px",
                    borderRadius: "10px",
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
                            width: "6px",
                            height: "6px",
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

        {/* BOTTOM PROFILE */}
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
                width: "38px",
                height: "38px",
                flexShrink: 0,
                background: "linear-gradient(135deg, #D6AE55, #A87924)",
                color: "#090909",
              }}
            >
              U
            </div>

            <div className="flex-grow-1 overflow-hidden">
              <div className="small fw-semibold text-white">User Account</div>

              <small style={{ color: "#888888", fontSize: "11px" }}>
                Customer
              </small>
            </div>

            <button
              type="button"
              className="btn p-1"
              title="Log out"
              aria-label="Log out"
              style={{ color: "#A5A5A5" }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="dashboard-main flex-grow-1 min-vh-100">
        <DashboardTopbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-3 p-md-4 p-xl-5 dashboard-page-content">
          <Outlet />
        </main>
      </div>

      {/* RESPONSIVE STYLES */}
      <style>
        {`
          .dashboard-sidebar {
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
            box-shadow: none;
          }

          .dashboard-main {
            margin-left: 270px;
            width: calc(100% - 270px);
            min-width: 0;
          }

          .dashboard-overlay {
            display: none;
          }

          @media (max-width: 991.98px) {
            .dashboard-sidebar {
              transform: translateX(-100%);
              box-shadow: 15px 0 45px rgba(0,0,0,0.5);
            }

            .dashboard-sidebar.dashboard-sidebar-open {
              transform: translateX(0);
            }

            .dashboard-main {
              margin-left: 0;
              width: 100%;
            }

            .dashboard-overlay {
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

            .dashboard-overlay.dashboard-overlay-visible {
              opacity: 1;
              visibility: visible;
              pointer-events: auto;
            }
          }

          @media (max-width: 575.98px) {
            .dashboard-page-content {
              padding: 16px !important;
            }
          }
        `}
      </style>
    </div>
  );
}

export default DashboardLayout;
