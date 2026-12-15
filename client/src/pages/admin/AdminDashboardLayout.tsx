import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, CarFront, Menu, X, Crown } from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";

const navigation = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "All Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    name: "Vehicle Listings",
    path: "/admin/vehicles",
    icon: CarFront,
  },
];

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/users": "All Users",
  "/admin/vehicles": "Vehicle Listings",
};

function AdminDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  const currentTitle = pageTitles[location.pathname] || "Admin Dashboard";

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".admin-page-content", {
        opacity: 0,
        y: 10,
        duration: 0.35,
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
        className="d-flex align-items-center gap-2 px-3 py-3"
        style={{ borderBottom: "1px solid #292929" }}
      >
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#111",
          }}
        >
          <CarFront size={21} />
        </div>

        <div className="flex-grow-1">
          <h5
            className="fw-bold mb-0"
            style={{ color: lightGold, letterSpacing: "1px" }}
          >
            CaRz
          </h5>
          <small
            style={{
              color: "#888",
              fontSize: 9,
              letterSpacing: "1.2px",
            }}
          >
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
          <X size={20} />
        </button>
      </div>

      {/* Admin Profile */}
      <div
        className="mx-3 my-3 p-2 d-flex align-items-center gap-2"
        style={{
          background: "rgba(214,174,85,0.07)",
          border: "1px solid rgba(214,174,85,0.15)",
          borderRadius: 9,
        }}
      >
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#111",
          }}
        >
          <Crown size={17} />
        </div>

        <div>
          <div className="text-white fw-semibold" style={{ fontSize: 12 }}>
            Platform Admin
          </div>
          <small style={{ color: gold, fontSize: 10 }}>Administrator</small>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 flex-grow-1">
        <small
          className="d-block px-2 mb-2"
          style={{
            color: "#777",
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "1.2px",
          }}
        >
          MAIN MENU
        </small>

        <div className="d-flex flex-column gap-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end || false}
                onClick={() => setSidebarOpen(false)}
                className="text-decoration-none d-flex align-items-center gap-2 px-3 py-2"
                style={({ isActive }) => ({
                  color: isActive ? lightGold : "#aaa",
                  background: isActive
                    ? "rgba(214,174,85,0.12)"
                    : "transparent",
                  border: isActive
                    ? "1px solid rgba(214,174,85,0.2)"
                    : "1px solid transparent",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: isActive ? 600 : 500,
                  transition: "all 0.2s ease",
                })}
              >
                <Icon size={16} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div
        className="px-3 py-3 mx-3 mb-2"
        style={{ borderTop: "1px solid #292929" }}
      >
        <small style={{ color: "#777", fontSize: 10 }}>
          CaRz Platform Administration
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
          width: 230,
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
            width: "min(260px, 85vw)",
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
      <main className="admin-main-workspace min-vh-100" style={{ minWidth: 0 }}>
        {/* Compact Topbar */}
        <header
          className="position-sticky top-0 d-flex align-items-center justify-content-between px-3 px-lg-4"
          style={{
            height: 60,
            zIndex: 1000,
            background: "rgba(12,12,12,0.96)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(214,174,85,0.13)",
          }}
        >
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn d-lg-none p-2"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              style={{
                color: lightGold,
                background: "#202020",
                border: "1px solid #383838",
                borderRadius: 8,
              }}
            >
              <Menu size={19} />
            </button>

            <div>
              <small
                className="d-none d-sm-block"
                style={{ color: "#888", fontSize: 10 }}
              >
                CaRz Administration
              </small>
              <h6 className="fw-bold mb-0">{currentTitle}</h6>
            </div>
          </div>

          <div
            className="d-flex align-items-center justify-content-center"
            title="Platform Administrator"
            style={{
              width: 33,
              height: 33,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #F2D58A, #B88932)",
              color: "#111",
            }}
          >
            <Crown size={16} />
          </div>
        </header>

        {/* Page Content */}
        <div
          ref={pageRef}
          className="admin-page-content p-3 p-md-4"
          style={{
            maxWidth: 1600,
            margin: "0 auto",
            minHeight: "calc(100vh - 60px)",
          }}
        >
          <Outlet />
        </div>
      </main>

      <style>{`
        @media (min-width: 992px) {
          .admin-main-workspace {
            margin-left: 230px;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminDashboardLayout;
