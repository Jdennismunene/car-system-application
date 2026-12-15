import { useCallback, useEffect, useRef, useState } from "react";
import {
  Users,
  Building2,
  CarFront,
  TrendingUp,
  CalendarDays,
  ShieldCheck,
  ArrowUpRight,
  Clock3,
  AlertCircle,
  RefreshCw,
  Wallet,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { api } from "../../services/api";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type ApiUser = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "DEALER" | "DRIVER";
  is_active: boolean;
  date_joined: string;
};

type ApiVehicle = {
  id: number;
  make?: string;
  model?: string;
  status?: string;
};

type DashboardData = {
  users: ApiUser[];
  vehicles: ApiVehicle[];
};

type StatCard = {
  label: string;
  value: string;
  description: string;
  Icon: typeof Users;
  color: string;
};

function extractArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) return response as T[];

  if (
    response &&
    typeof response === "object" &&
    "results" in response &&
    Array.isArray((response as { results: unknown }).results)
  ) {
    return (response as { results: T[] }).results;
  }

  return [];
}

function AdminOverview() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [data, setData] = useState<DashboardData>({
    users: [],
    vehicles: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [vehiclesError, setVehiclesError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchDashboardData = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setUsersError("");
    setVehiclesError("");

    const [usersResult, vehiclesResult] = await Promise.allSettled([
      api.get<unknown>("/accounts/admin/users/"),
      api.get<unknown>("/vehicles/"),
    ]);

    if (usersResult.status === "fulfilled") {
      setData((previous) => ({
        ...previous,
        users: extractArray<ApiUser>(usersResult.value),
      }));
    } else {
      setUsersError("Unable to load user statistics. Check your admin access.");
    }

    if (vehiclesResult.status === "fulfilled") {
      setData((previous) => ({
        ...previous,
        vehicles: extractArray<ApiVehicle>(vehiclesResult.value),
      }));
    } else {
      setVehiclesError("Unable to load vehicle records.");
    }

    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();

    const interval = window.setInterval(() => {
      fetchDashboardData(true);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [fetchDashboardData]);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".admin-overview-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".admin-stat-card", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".admin-overview-panel", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.12,
        delay: 0.25,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const totalUsers = data.users.length;
  const dealers = data.users.filter((user) => user.role === "DEALER").length;
  const drivers = data.users.filter((user) => user.role === "DRIVER").length;
  const customers = data.users.filter(
    (user) => user.role === "CUSTOMER",
  ).length;

  const activeUsers = data.users.filter((user) => user.is_active).length;

  const suspendedUsers = data.users.filter((user) => !user.is_active).length;

  const activeVehicles = data.vehicles.filter(
    (vehicle) => vehicle.status === "ACTIVE",
  ).length;

  const pendingVehicles = data.vehicles.filter(
    (vehicle) => vehicle.status === "PENDING",
  ).length;

  const statistics: StatCard[] = [
    {
      label: "Total Users",
      value: loading ? "..." : totalUsers.toLocaleString("en-KE"),
      description: usersError
        ? "Data unavailable"
        : `${customers} registered customers`,
      Icon: Users,
      color: "#75B9FF",
    },
    {
      label: "Registered Dealers",
      value: loading ? "..." : dealers.toLocaleString("en-KE"),
      description: "Dealer accounts",
      Icon: Building2,
      color: "#B995F4",
    },
    {
      label: "Registered Drivers",
      value: loading ? "..." : drivers.toLocaleString("en-KE"),
      description: "Driver accounts",
      Icon: CarFront,
      color: "#75D6A0",
    },
    {
      label: "Vehicle Records",
      value: loading ? "..." : data.vehicles.length.toLocaleString("en-KE"),
      description: vehiclesError
        ? "Data unavailable"
        : "Records returned by vehicle API",
      Icon: Wallet,
      color: gold,
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
    minWidth: 0,
  };

  const quickActions = [
    {
      title: "Manage Users",
      description: "View platform accounts",
      path: "/admin/users",
      Icon: Users,
    },
    {
      title: "Review Listings",
      description: "Manage vehicle listings",
      path: "/admin/vehicles",
      Icon: CarFront,
    },
    {
      title: "Verify Accounts",
      description: "Review account documents",
      path: "/admin/verifications",
      Icon: ShieldCheck,
    },
    {
      title: "View Bookings",
      description: "Monitor rides and rentals",
      path: "/admin/rides",
      Icon: CalendarDays,
    },
  ];

  const pendingActions = [
    {
      title: "Active Accounts",
      description: "User accounts currently enabled",
      count: activeUsers,
      Icon: Users,
      path: "/admin/users",
    },
    {
      title: "Suspended Accounts",
      description: "Accounts currently disabled",
      count: suspendedUsers,
      Icon: ShieldCheck,
      path: "/admin/users",
    },
    {
      title: "Pending Vehicle Listings",
      description: "Listings awaiting approval in returned records",
      count: pendingVehicles,
      Icon: CarFront,
      path: "/admin/vehicles",
    },
    {
      title: "Active Vehicle Listings",
      description: "Listings marked active in returned records",
      count: activeVehicles,
      Icon: Building2,
      path: "/admin/vehicles",
    },
  ];

  return (
    <div
      ref={pageRef}
      className="admin-overview-page w-100"
      style={{
        minWidth: 0,
        maxWidth: "100%",
        overflowX: "hidden",
      }}
    >
      {/* Header */}
      <div className="admin-overview-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          PLATFORM MANAGEMENT / OVERVIEW
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Welcome, Administrator</h2>
            <p className="mb-0" style={{ color: muted }}>
              Here's what's happening across your CaRz platform.
            </p>

            {lastUpdated && (
              <small className="d-block mt-2" style={{ color: "#777" }}>
                Last updated: {lastUpdated.toLocaleTimeString("en-KE")}
              </small>
            )}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div
              className="d-flex align-items-center gap-2 px-3 py-2"
              style={{
                background: "#191919",
                border: "1px solid #343434",
                borderRadius: "9px",
                color: "#ccc",
                fontSize: "13px",
              }}
            >
              <CalendarDays size={16} color={gold} />
              Platform Overview
            </div>

            <button
              type="button"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="btn d-flex align-items-center gap-2 px-3 py-2"
              style={{
                background: "rgba(214,174,85,0.12)",
                border: "1px solid rgba(214,174,85,0.3)",
                borderRadius: "9px",
                color: lightGold,
                fontSize: "13px",
              }}
            >
              <RefreshCw size={15} className={refreshing ? "spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* Errors */}
      {usersError && (
        <div
          className="alert mb-3 d-flex align-items-center gap-2"
          style={{
            background: "rgba(220,53,69,0.09)",
            border: "1px solid rgba(220,53,69,0.25)",
            color: "#ff9999",
          }}
        >
          <AlertCircle size={18} />
          {usersError}
        </div>
      )}

      {vehiclesError && (
        <div
          className="alert mb-3 d-flex align-items-center gap-2"
          style={{
            background: "rgba(220,53,69,0.09)",
            border: "1px solid rgba(220,53,69,0.25)",
            color: "#ff9999",
          }}
        >
          <AlertCircle size={18} />
          {vehiclesError}
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statistics.map((stat) => {
          const Icon = stat.Icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="admin-stat-card h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 43,
                      height: 43,
                      borderRadius: "12px",
                      background: `${stat.color}18`,
                      color: stat.color,
                    }}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="fw-bold mb-2">{stat.value}</h3>

                <span className="small" style={{ color: "#777" }}>
                  {stat.description}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Analytics */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <section
            className="admin-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Revenue Overview</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Platform income and transaction performance
                </p>
              </div>

              <Wallet size={22} color={gold} />
            </div>

            <div
              className="d-flex flex-column align-items-center justify-content-center text-center p-4"
              style={{
                minHeight: "235px",
                background: "#151515",
                border: "1px dashed #444",
                borderRadius: "12px",
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center mb-3"
                style={{
                  width: 55,
                  height: 55,
                  borderRadius: "15px",
                  background: "rgba(214,174,85,0.1)",
                }}
              >
                <TrendingUp size={26} color={gold} />
              </div>

              <h6 className="fw-bold mb-2">
                Revenue analytics not connected yet
              </h6>

              <p
                className="small mb-0"
                style={{ color: muted, maxWidth: "420px" }}
              >
                The current backend does not expose a confirmed revenue or
                transaction analytics endpoint. Revenue figures will appear here
                once those records are connected.
              </p>
            </div>

            <div
              className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3"
              style={{ borderTop: "1px solid #303030" }}
            >
              <span className="small" style={{ color: muted }}>
                Revenue data source
              </span>
              <span className="small" style={{ color: "#D6AE55" }}>
                Awaiting backend integration
              </span>
            </div>
          </section>
        </div>

        {/* Platform summary */}
        <div className="col-12 col-xl-4">
          <section
            className="admin-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <h5 className="fw-bold mb-1">Platform Activity</h5>
            <p className="small mb-4" style={{ color: muted }}>
              Current database records
            </p>

            {[
              {
                label: "Total Accounts",
                value: totalUsers,
                color: "#75B9FF",
              },
              {
                label: "Customers",
                value: customers,
                color: "#75D6A0",
              },
              {
                label: "Dealers",
                value: dealers,
                color: "#B995F4",
              },
              {
                label: "Drivers",
                value: drivers,
                color: gold,
              },
            ].map((item) => {
              const percentage =
                totalUsers > 0
                  ? Math.min((item.value / totalUsers) * 100, 100)
                  : 0;

              return (
                <div className="mb-4" key={item.label}>
                  <div className="d-flex justify-content-between gap-2 mb-2">
                    <span className="small" style={{ color: "#ccc" }}>
                      {item.label}
                    </span>
                    <span className="small fw-bold">
                      {loading ? "..." : item.value.toLocaleString("en-KE")}
                    </span>
                  </div>

                  <div
                    style={{
                      height: "7px",
                      background: "#303030",
                      borderRadius: "20px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${percentage}%`,
                        height: "100%",
                        background: item.color,
                        borderRadius: "20px",
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}

            <div
              className="p-3 mt-4"
              style={{
                background: "rgba(214,174,85,0.07)",
                border: "1px solid rgba(214,174,85,0.15)",
                borderRadius: "11px",
              }}
            >
              <div className="d-flex align-items-center gap-2 mb-1">
                <Activity size={17} color={gold} />
                <span
                  className="small fw-semibold"
                  style={{ color: lightGold }}
                >
                  Live database counts
                </span>
              </div>

              <p className="small mb-0" style={{ color: muted }}>
                Account totals are calculated from records returned by the admin
                users API.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Account and listing status */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-5">
          <section
            className="admin-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Account & Listing Status</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Status information from available API records
                </p>
              </div>

              <AlertCircle size={20} color={gold} />
            </div>

            {pendingActions.map((item) => {
              const Icon = item.Icon;

              return (
                <Link
                  to={item.path}
                  key={item.title}
                  className="d-flex align-items-center gap-3 py-3 text-decoration-none"
                  style={{ borderBottom: "1px solid #292929" }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "10px",
                      background: "rgba(214,174,85,0.1)",
                      color: gold,
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="small fw-semibold text-white">
                      {item.title}
                    </div>
                    <small style={{ color: muted }}>{item.description}</small>
                  </div>

                  <span
                    className="badge"
                    style={{
                      color: lightGold,
                      background: "rgba(214,174,85,0.14)",
                    }}
                  >
                    {loading ? "..." : item.count}
                  </span>
                </Link>
              );
            })}
          </section>
        </div>

        {/* Recent activity */}
        <div className="col-12 col-lg-7">
          <section
            className="admin-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Recent Activity</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Latest platform events
                </p>
              </div>

              <Clock3 size={19} color={gold} />
            </div>

            <div
              className="d-flex flex-column align-items-center justify-content-center text-center p-4"
              style={{
                minHeight: "250px",
                background: "#151515",
                borderRadius: "12px",
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center mb-3"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "14px",
                  background: "rgba(214,174,85,0.1)",
                }}
              >
                <Clock3 size={24} color={gold} />
              </div>

              <h6 className="fw-bold mb-2">Activity feed not connected</h6>

              <p
                className="small mb-0"
                style={{ color: muted, maxWidth: "400px" }}
              >
                New registrations, bookings, listing submissions, and other
                platform events will appear here after the admin activity
                endpoint is implemented.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Quick Actions */}
      <section className="admin-overview-panel p-3 p-lg-4" style={panelStyle}>
        <div className="mb-4">
          <h5 className="fw-bold mb-1">Quick Management</h5>
          <p className="small mb-0" style={{ color: muted }}>
            Jump directly to important administrative sections.
          </p>
        </div>

        <div className="row g-3">
          {quickActions.map((action) => {
            const Icon = action.Icon;

            return (
              <div className="col-12 col-sm-6 col-xl-3" key={action.title}>
                <Link
                  to={action.path}
                  className="d-flex align-items-center gap-3 p-3 h-100 text-decoration-none"
                  style={{
                    background: "#202020",
                    border: "1px solid #353535",
                    borderRadius: "11px",
                    transition: "border-color 0.2s ease",
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 43,
                      height: 43,
                      borderRadius: "11px",
                      color: gold,
                      background: "rgba(214,174,85,0.1)",
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="small fw-semibold text-white mb-1">
                      {action.title}
                    </div>
                    <small style={{ color: muted }}>{action.description}</small>
                  </div>

                  <ArrowUpRight size={16} color={gold} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <div
        className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4"
        style={{ color: "#666" }}
      >
        <small>CaRz Administration Dashboard</small>
        <small>
          {lastUpdated
            ? `Updated ${lastUpdated.toLocaleTimeString("en-KE")}`
            : "Loading platform data..."}
        </small>
      </div>
    </div>
  );
}

export default AdminOverview;
