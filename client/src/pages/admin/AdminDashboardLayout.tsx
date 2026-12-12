import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CarFront,
  Route,
  CalendarDays,
  ShieldCheck,
  BarChart3,
  Bell,
  Settings,
  Menu,
  X,
  ChevronRight,
  Crown,
  UserRound,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    label: "USER MANAGEMENT",
    items: [
      {
        name: "All Users",
        path: "/admin/users",
        icon: Users,
      },
      {
        name: "Dealers",
        path: "/admin/dealers",
        icon: Building2,
      },
      {
        name: "Drivers",
        path: "/admin/drivers",
        icon: UserRound,
      },
    ],
  },
  {
    label: "MARKETPLACE",
    items: [
      {
        name: "Vehicle Listings",
        path: "/admin/vehicles",
        icon: CarFront,
      },
      {
        name: "Ride Bookings",
        path: "/admin/rides",
        icon: Route,
      },
      {
        name: "Car Rentals",
        path: "/admin/rentals",
        icon: CalendarDays,
      },
    ],
  },
  {
    label: "PLATFORM MANAGEMENT",
    items: [
      {
        name: "Verifications",
        path: "/admin/verifications",
        icon: ShieldCheck,
      },
      {
        name: "Reports & Analytics",
        path: "/admin/reports",
        icon: BarChart3,
      },
      {
        name: "Notifications",
        path: "/admin/notifications",
        icon: Bell,
      },
      {
        name: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

const pageTitles: Record<string, string> = {
  "/admin": "Admin Overview",
  "/admin/users": "User Management",
  "/admin/dealers": "Dealer Management",
  "/admin/drivers": "Driver Management",
  "/admin/vehicles": "Vehicle Listings",
  "/admin/rides": "Ride Bookings",
  "/admin/rentals": "Car Rentals",
  "/admin/verifications": "Verification Centre",
  "/admin/reports": "Reports & Analytics",
  "/admin/notifications": "Notifications",
  "/admin/settings": "Admin Settings",
};

function AdminDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  const currentTitle = pageTitles[location.pathname] || "Admin Workspace";

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".admin-page-content", {
        opacity: 0,
        y: 15,
        duration: 0.45,
        ease: "power2.out",
      });
    }, pageRef);

    return () => context.revert();
  }, [location.pathname]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const sidebarContent = (
    <>
      {/* Brand */}
      <div
        className="d-flex align-items-center gap-3 px-4 py-4"
        style={{ borderBottom: "1px solid #292929" }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 43,
            height: 43,
            borderRadius: "12px",
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#111",
          }}
        >
          <CarFront size={25} />
        </div>

        <div className="flex-grow-1">
          <h5
            className="fw-bold mb-0"
            style={{ color: lightGold, letterSpacing: "1px" }}
          >
            CaRz
          </h5>
          <small style={{ color: muted, letterSpacing: "1.5px" }}>
            ADMIN PORTAL
          </small>
        </div>

        <button
          type="button"
          className="btn d-lg-none p-1"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          style={{ color: "#fff" }}
        >
          <X size={22} />
        </button>
      </div>

      {/* Admin identity */}
      <div
        className="mx-3 mt-4 mb-3 p-3 d-flex align-items-center gap-3"
        style={{
          background: "rgba(214,174,85,0.07)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: "12px",
        }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#111",
          }}
        >
          <Crown size={20} />
        </div>

        <div className="overflow-hidden">
          <div className="fw-semibold text-white small">Platform Admin</div>
          <small style={{ color: gold }}>Administrator</small>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 pb-4 flex-grow-1">
        {navigation.map((group) => (
          <div className="mb-4" key={group.label}>
            <div
              className="px-3 mb-2"
              style={{
                color: "#777",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "1.5px",
              }}
            >
              {group.label}
            </div>

            <div className="d-flex flex-column gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={"end" in item ? item.end : false}
                    onClick={() => setSidebarOpen(false)}
                    className="text-decoration-none d-flex align-items-center gap-3 px-3 py-2"
                    style={({ isActive }) => ({
                      color: isActive ? lightGold : "#aaa",
                      background: isActive
                        ? "linear-gradient(90deg, rgba(214,174,85,0.17), rgba(214,174,85,0.04))"
                        : "transparent",
                      border: isActive
                        ? "1px solid rgba(214,174,85,0.2)"
                        : "1px solid transparent",
                      borderRadius: "9px",
                      fontSize: "13px",
                      fontWeight: isActive ? 600 : 500,
                      transition: "all 0.2s ease",
                    })}
                  >
                    <Icon size={17} />
                    <span className="flex-grow-1">{item.name}</span>
                    {item.path === "/admin" && <ChevronRight size={14} />}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar footer */}
      <div
        className="p-3 mx-3 mb-3"
        style={{
          borderTop: "1px solid #292929",
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <ShieldCheck size={17} color={gold} />
          <small style={{ color: muted }}>CaRz Platform Management</small>
        </div>
        <small className="d-block mt-2" style={{ color: "#666" }}>
          Administration Workspace
        </small>
      </div>
    </>
  );

  return (
    <div className="min-vh-100 text-white" style={{ background: "#080808" }}>
      {/* Desktop Sidebar */}
      <aside
        className="d-none d-lg-flex flex-column position-fixed top-0 start-0 h-100"
        style={{
          width: "270px",
          zIndex: 1050,
          background: "#111",
          borderRight: "1px solid rgba(214,174,85,0.13)",
          overflowY: "auto",
        }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <div
        className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
        style={{
          zIndex: 2000,
          visibility: sidebarOpen ? "visible" : "hidden",
          pointerEvents: sidebarOpen ? "auto" : "none",
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          onClick={() => setSidebarOpen(false)}
          style={{
            background: "rgba(0,0,0,0.75)",
            opacity: sidebarOpen ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        />

        <aside
          className="position-absolute top-0 start-0 h-100 d-flex flex-column"
          style={{
            width: "min(290px, 85vw)",
            background: "#111",
            borderRight: "1px solid rgba(214,174,85,0.2)",
            transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.3s ease",
            overflowY: "auto",
          }}
        >
          {sidebarContent}
        </aside>
      </div>

      {/* Main Workspace */}
      <main
        className="admin-main-workspace min-vh-100"
        style={{
          width: "auto",
          minWidth: 0,
        }}
      >
        {/* Topbar */}
        <header
          className="position-sticky top-0 d-flex align-items-center justify-content-between gap-3 px-3 px-lg-4"
          style={{
            height: "76px",
            zIndex: 1000,
            background: "rgba(12,12,12,0.94)",
            backdropFilter: "blur(15px)",
            borderBottom: "1px solid rgba(214,174,85,0.13)",
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn d-lg-none p-2"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              style={{
                color: lightGold,
                background: "#202020",
                border: "1px solid #383838",
                borderRadius: "9px",
              }}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="small d-none d-sm-block" style={{ color: muted }}>
                CaRz Administration
              </div>
              <h5 className="fw-bold mb-0">{currentTitle}</h5>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 gap-md-3">
            <NavLink
              to="/admin/notifications"
              className="position-relative d-flex align-items-center justify-content-center text-decoration-none"
              aria-label="Notifications"
              style={{
                width: 40,
                height: 40,
                color: lightGold,
                background: "#202020",
                border: "1px solid #383838",
                borderRadius: "10px",
              }}
            >
              <Bell size={18} />
            </NavLink>

            <div
              className="d-flex align-items-center justify-content-center"
              title="Platform Administrator"
              style={{
                width: 39,
                height: 39,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#111",
              }}
            >
              <Crown size={18} />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div
          ref={pageRef}
          className="admin-page-content p-3 p-md-4 p-xl-4"
          style={{
            maxWidth: "1800px",
            margin: "0 auto",
            minHeight: "calc(100vh - 76px)",
          }}
        >
          <Outlet />
        </div>
      </main>

      {/* Desktop content offset */}
      <style>{`
  @media (min-width: 992px) {
    .admin-main-workspace {
      margin-left: 270px;
    }
  }
`}</style>
    </div>
  );
}

export default AdminDashboardLayout;
