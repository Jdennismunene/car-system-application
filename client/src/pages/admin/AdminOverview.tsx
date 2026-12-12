import { useEffect, useRef } from "react";
import {
  Users,
  Building2,
  CarFront,
  Wallet,
  TrendingUp,
  CalendarDays,
  ShieldCheck,
  ArrowUpRight,
  Clock3,
  AlertCircle,
  Route,
  UserPlus,
  ClipboardList,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

const statistics = [
  {
    label: "Total Users",
    value: "2,845",
    change: "+12.8%",
    positive: true,
    description: "Compared to last month",
    Icon: Users,
    color: "#75B9FF",
  },
  {
    label: "Registered Dealers",
    value: "186",
    change: "+8.4%",
    positive: true,
    description: "Compared to last month",
    Icon: Building2,
    color: "#B995F4",
  },
  {
    label: "Registered Drivers",
    value: "324",
    change: "+15.2%",
    positive: true,
    description: "Compared to last month",
    Icon: CarFront,
    color: "#75D6A0",
  },
  {
    label: "Platform Revenue",
    value: "KES 845K",
    change: "+9.6%",
    positive: true,
    description: "Compared to last month",
    Icon: Wallet,
    color: gold,
  },
];

const monthlyRevenue = [
  { month: "Jan", value: 42 },
  { month: "Feb", value: 55 },
  { month: "Mar", value: 48 },
  { month: "Apr", value: 68 },
  { month: "May", value: 60 },
  { month: "Jun", value: 76 },
  { month: "Jul", value: 65 },
  { month: "Aug", value: 85 },
  { month: "Sep", value: 72 },
  { month: "Oct", value: 91 },
  { month: "Nov", value: 82 },
  { month: "Dec", value: 100 },
];

const activities = [
  {
    title: "New dealer registration",
    description: "Prime Motors registered a dealer account.",
    time: "12 minutes ago",
    Icon: Building2,
    color: "#75B9FF",
  },
  {
    title: "Vehicle listing submitted",
    description: "Toyota Harrier 2022 submitted for approval.",
    time: "35 minutes ago",
    Icon: CarFront,
    color: gold,
  },
  {
    title: "New driver registration",
    description: "A new driver joined the CaRz platform.",
    time: "1 hour ago",
    Icon: UserPlus,
    color: "#75D6A0",
  },
  {
    title: "Ride booking received",
    description: "A passenger submitted a new ride request.",
    time: "2 hours ago",
    Icon: Route,
    color: "#B995F4",
  },
];

const quickActions = [
  {
    title: "Manage Users",
    description: "View and manage platform accounts",
    path: "/admin/users",
    Icon: Users,
  },
  {
    title: "Review Listings",
    description: "Manage submitted vehicles",
    path: "/admin/vehicles",
    Icon: CarFront,
  },
  {
    title: "Verify Accounts",
    description: "Review pending documents",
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

function AdminOverview() {
  const pageRef = useRef<HTMLDivElement | null>(null);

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

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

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
          </div>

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
        </div>
      </div>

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

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span
                    className="d-flex align-items-center gap-1 small fw-semibold"
                    style={{ color: "#75D6A0" }}
                  >
                    <TrendingUp size={14} />
                    {stat.change}
                  </span>

                  <span className="small" style={{ color: "#777" }}>
                    {stat.description}
                  </span>
                </div>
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
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Revenue Overview</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Monthly platform revenue performance
                </p>
              </div>

              <div
                className="px-3 py-2 small"
                style={{
                  color: lightGold,
                  background: "rgba(214,174,85,0.1)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "8px",
                }}
              >
                2026
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex flex-wrap align-items-end gap-2">
                <h2 className="fw-bold mb-0">KES 845,000</h2>
                <span
                  className="small fw-semibold mb-1"
                  style={{ color: "#75D6A0" }}
                >
                  <TrendingUp size={14} className="me-1" />
                  9.6%
                </span>
              </div>
              <small style={{ color: muted }}>Total recorded revenue</small>
            </div>

            {/* Revenue chart */}
            <div
              className="d-flex align-items-end gap-2 gap-sm-3"
              style={{ height: "210px" }}
            >
              {monthlyRevenue.map((item) => (
                <div
                  key={item.month}
                  className="d-flex flex-column align-items-center justify-content-end flex-grow-1 h-100"
                  style={{ minWidth: 0 }}
                >
                  <div
                    className="w-100 position-relative"
                    title={`${item.month}: ${item.value}%`}
                    style={{
                      height: `${item.value}%`,
                      minHeight: "8px",
                      background:
                        item.month === "Dec"
                          ? "linear-gradient(180deg, #F2D58A, #B88932)"
                          : "linear-gradient(180deg, rgba(214,174,85,0.65), rgba(184,137,50,0.18))",
                      borderRadius: "6px 6px 2px 2px",
                      transition: "height 0.3s ease",
                    }}
                  />
                  <small
                    className="mt-2"
                    style={{
                      color: muted,
                      fontSize: "10px",
                    }}
                  >
                    {item.month}
                  </small>
                </div>
              ))}
            </div>

            <div
              className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3"
              style={{ borderTop: "1px solid #303030" }}
            >
              <span className="small" style={{ color: muted }}>
                Revenue distribution across the year
              </span>
              <span className="small" style={{ color: lightGold }}>
                <span className="me-2">●</span>Monthly performance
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
              Current platform overview
            </p>

            {[
              {
                label: "Vehicle Listings",
                value: "486",
                percentage: 78,
                color: gold,
              },
              {
                label: "Active Ride Bookings",
                value: "124",
                percentage: 58,
                color: "#75B9FF",
              },
              {
                label: "Active Rentals",
                value: "68",
                percentage: 42,
                color: "#B995F4",
              },
              {
                label: "Completed Transactions",
                value: "352",
                percentage: 86,
                color: "#75D6A0",
              },
            ].map((item) => (
              <div className="mb-4" key={item.label}>
                <div className="d-flex justify-content-between gap-2 mb-2">
                  <span className="small" style={{ color: "#ccc" }}>
                    {item.label}
                  </span>
                  <span className="small fw-bold">{item.value}</span>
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
                      width: `${item.percentage}%`,
                      height: "100%",
                      background: item.color,
                      borderRadius: "20px",
                    }}
                  />
                </div>
              </div>
            ))}

            <div
              className="p-3 mt-4"
              style={{
                background: "rgba(214,174,85,0.07)",
                border: "1px solid rgba(214,174,85,0.15)",
                borderRadius: "11px",
              }}
            >
              <div className="d-flex align-items-center gap-2 mb-1">
                <TrendingUp size={17} color={gold} />
                <span
                  className="small fw-semibold"
                  style={{ color: lightGold }}
                >
                  Platform Growth
                </span>
              </div>
              <p className="small mb-0" style={{ color: muted }}>
                Activity indicators across marketplace services.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Attention and Recent Activity */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-5">
          <section
            className="admin-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Pending Actions</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Items requiring administrator attention
                </p>
              </div>

              <AlertCircle size={20} color={gold} />
            </div>

            {[
              {
                title: "Dealer Verifications",
                description: "Business accounts awaiting review",
                count: 12,
                Icon: Building2,
                path: "/admin/verifications",
              },
              {
                title: "Driver Verifications",
                description: "Driver documents awaiting review",
                count: 8,
                Icon: ShieldCheck,
                path: "/admin/verifications",
              },
              {
                title: "Vehicle Approvals",
                description: "New vehicle listings to review",
                count: 17,
                Icon: CarFront,
                path: "/admin/vehicles",
              },
              {
                title: "Open Reports",
                description: "User reports requiring attention",
                count: 5,
                Icon: ClipboardList,
                path: "/admin/reports",
              },
            ].map((item) => {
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
                    {item.count}
                  </span>
                </Link>
              );
            })}
          </section>
        </div>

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

            <div className="d-flex flex-column">
              {activities.map((activity, index) => {
                const Icon = activity.Icon;

                return (
                  <div
                    key={activity.title}
                    className="d-flex align-items-start gap-3 py-3"
                    style={{
                      borderBottom:
                        index === activities.length - 1
                          ? "none"
                          : "1px solid #292929",
                    }}
                  >
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 41,
                        height: 41,
                        borderRadius: "11px",
                        background: `${activity.color}18`,
                        color: activity.color,
                      }}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="flex-grow-1">
                      <div className="small fw-semibold mb-1">
                        {activity.title}
                      </div>
                      <p
                        className="small mb-1"
                        style={{ color: muted, lineHeight: 1.5 }}
                      >
                        {activity.description}
                      </p>
                      <small style={{ color: "#777" }}>{activity.time}</small>
                    </div>
                  </div>
                );
              })}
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
        <small>Platform management workspace</small>
      </div>
    </div>
  );
}

export default AdminOverview;
