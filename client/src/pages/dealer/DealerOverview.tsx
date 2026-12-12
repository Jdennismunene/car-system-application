import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  BadgeCheck,
  Clock3,
  MessageCircle,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowUpRight,
  Eye,
  CalendarDays,
  Wallet,
  BarChart3,
  Users,
  CircleDollarSign,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

const stats = [
  {
    title: "Total Vehicles",
    value: "48",
    change: "+12.5%",
    positive: true,
    description: "Compared to last month",
    icon: CarFront,
  },
  {
    title: "Active Listings",
    value: "36",
    change: "+8.2%",
    positive: true,
    description: "Currently visible",
    icon: BadgeCheck,
  },
  {
    title: "Pending Approval",
    value: "08",
    change: "Needs attention",
    positive: null,
    description: "Awaiting review",
    icon: Clock3,
  },
  {
    title: "Customer Inquiries",
    value: "124",
    change: "+18.4%",
    positive: true,
    description: "Compared to last month",
    icon: MessageCircle,
  },
];

const monthlySales = [
  { month: "Jan", sales: 32 },
  { month: "Feb", sales: 45 },
  { month: "Mar", sales: 38 },
  { month: "Apr", sales: 60 },
  { month: "May", sales: 52 },
  { month: "Jun", sales: 75 },
  { month: "Jul", sales: 64 },
  { month: "Aug", sales: 88 },
  { month: "Sep", sales: 72 },
  { month: "Oct", sales: 95 },
  { month: "Nov", sales: 82 },
  { month: "Dec", sales: 100 },
];

const recentVehicles = [
  {
    name: "Toyota Land Cruiser Prado",
    year: "2022",
    price: "KES 8,500,000",
    status: "Active",
    views: 342,
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=300",
  },
  {
    name: "Mercedes-Benz C200",
    year: "2021",
    price: "KES 5,800,000",
    status: "Pending",
    views: 186,
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=300",
  },
  {
    name: "BMW X5",
    year: "2023",
    price: "KES 12,000,000",
    status: "Active",
    views: 529,
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=300",
  },
  {
    name: "Mazda CX-5",
    year: "2020",
    price: "KES 3,900,000",
    status: "Rejected",
    views: 94,
    image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=300",
  },
];

const recentInquiries = [
  {
    name: "James Mwangi",
    vehicle: "Toyota Land Cruiser Prado",
    message: "Is the vehicle still available?",
    time: "12 minutes ago",
    initials: "JM",
  },
  {
    name: "Sarah Wanjiku",
    vehicle: "BMW X5",
    message: "Can I schedule a viewing?",
    time: "45 minutes ago",
    initials: "SW",
  },
  {
    name: "Brian Otieno",
    vehicle: "Mercedes-Benz C200",
    message: "Would you consider a lower offer?",
    time: "2 hours ago",
    initials: "BO",
  },
];

function DealerOverview() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-welcome", {
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".dealer-stat-card", {
        opacity: 0,
        y: 25,
        duration: 0.65,
        stagger: 0.12,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".dealer-dashboard-panel", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.3,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const panelStyle = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214,174,85,0.13)",
    borderRadius: "18px",
  };

  const mutedText = {
    color: muted,
  };

  return (
    <div ref={pageRef} className="dealer-overview-page text-white">
      {/* Welcome section */}
      <div className="dealer-welcome d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div
            className="d-inline-flex align-items-center gap-2 mb-2"
            style={{
              color: gold,
              fontSize: "0.75rem",
              letterSpacing: "2px",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: gold,
                boxShadow: `0 0 10px ${gold}`,
              }}
            />
            DEALER WORKSPACE
          </div>

          <h2 className="fw-bold mb-2" style={{ fontSize: "1.8rem" }}>
            Welcome back, Dealer!
          </h2>

          <p className="mb-0" style={mutedText}>
            Here's what's happening with your dealership today.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link
            to="/dealer/inventory"
            className="btn d-flex align-items-center gap-2"
            style={{
              border: `1px solid ${gold}`,
              color: gold,
              borderRadius: "10px",
              padding: "11px 16px",
            }}
          >
            <CarFront size={17} />
            Manage Inventory
          </Link>

          <Link
            to="/dealer/add-vehicle"
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
              color: "#111",
              borderRadius: "10px",
              padding: "11px 17px",
            }}
          >
            <Plus size={18} />
            Add Vehicle
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
              <div
                className="dealer-stat-card h-100 p-3 p-lg-4"
                style={{
                  ...panelStyle,
                  transition: "transform 0.25s ease, border-color 0.25s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.borderColor = "rgba(214,174,85,0.45)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "rgba(214,174,85,0.13)";
                }}
              >
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 45,
                      height: 45,
                      borderRadius: "13px",
                      background: "rgba(214,174,85,0.12)",
                      color: gold,
                    }}
                  >
                    <Icon size={22} />
                  </div>

                  <span
                    className="small"
                    style={{
                      color:
                        stat.positive === true
                          ? "#65C991"
                          : stat.positive === false
                            ? "#F07878"
                            : gold,
                    }}
                  >
                    {stat.positive === true && (
                      <TrendingUp size={14} className="me-1" />
                    )}
                    {stat.positive === false && (
                      <TrendingDown size={14} className="me-1" />
                    )}
                    {stat.change}
                  </span>
                </div>

                <div
                  className="fw-bold mb-1"
                  style={{ fontSize: "1.9rem", color: "#fff" }}
                >
                  {stat.value}
                </div>

                <div className="fw-semibold mb-1">{stat.title}</div>

                <div className="small" style={mutedText}>
                  {stat.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue and performance */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div
            className="dealer-dashboard-panel p-3 p-lg-4 h-100"
            style={panelStyle}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Sales Performance</h5>
                <p className="small mb-0" style={mutedText}>
                  Your dealership's monthly sales overview
                </p>
              </div>

              <select
                className="form-select form-select-sm"
                defaultValue="2026"
                style={{
                  width: "110px",
                  background: "#202020",
                  color: "#fff",
                  border: "1px solid #383838",
                }}
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
              </select>
            </div>

            <div className="d-flex flex-wrap gap-4 mb-4">
              <div>
                <div className="small mb-1" style={mutedText}>
                  Total Revenue
                </div>
                <div className="fw-bold fs-3">KES 24.8M</div>
                <div className="small" style={{ color: "#65C991" }}>
                  <TrendingUp size={14} className="me-1" />
                  16.8% this year
                </div>
              </div>

              <div>
                <div className="small mb-1" style={mutedText}>
                  Vehicles Sold
                </div>
                <div className="fw-bold fs-3">32</div>
                <div className="small" style={{ color: "#65C991" }}>
                  <TrendingUp size={14} className="me-1" />8 more than last year
                </div>
              </div>
            </div>

            <div
              className="d-flex align-items-end justify-content-between gap-2"
              style={{ height: "190px" }}
            >
              {monthlySales.map((item) => (
                <div
                  key={item.month}
                  className="d-flex flex-column align-items-center justify-content-end flex-fill h-100"
                  style={{ minWidth: 0 }}
                >
                  <div
                    className="w-100 rounded-top"
                    title={`${item.month}: ${item.sales}%`}
                    style={{
                      height: `${item.sales}%`,
                      maxWidth: "32px",
                      minHeight: "8px",
                      background:
                        item.month === "Dec"
                          ? `linear-gradient(180deg, ${lightGold}, ${gold})`
                          : "linear-gradient(180deg, rgba(214,174,85,0.65), rgba(184,137,50,0.2))",
                      boxShadow:
                        item.month === "Dec"
                          ? `0 0 16px rgba(214,174,85,0.2)`
                          : "none",
                      transition: "height 0.3s ease",
                    }}
                  />

                  <span
                    className="small mt-2"
                    style={{
                      color: muted,
                      fontSize: "0.65rem",
                    }}
                  >
                    {item.month}
                  </span>
                </div>
              ))}
            </div>

            <div className="d-flex align-items-center gap-2 mt-3">
              <span
                style={{
                  width: 8,
                  height: 8,
                  background: gold,
                  borderRadius: "2px",
                }}
              />
              <span className="small" style={mutedText}>
                Monthly sales performance (illustrative)
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div
            className="dealer-dashboard-panel p-3 p-lg-4 h-100"
            style={panelStyle}
          >
            <h5 className="fw-bold mb-1">Business Snapshot</h5>
            <p className="small mb-4" style={mutedText}>
              Your dealership at a glance
            </p>

            <div
              className="d-flex align-items-center gap-3 py-3"
              style={{ borderBottom: "1px solid #292929" }}
            >
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: 42,
                  height: 42,
                  background: "rgba(214,174,85,0.12)",
                  color: gold,
                }}
              >
                <Wallet size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Average Vehicle Price
                </div>
                <div className="fw-semibold">KES 5.4M</div>
              </div>
              <ArrowUpRight size={17} color="#65C991" />
            </div>

            <div
              className="d-flex align-items-center gap-3 py-3"
              style={{ borderBottom: "1px solid #292929" }}
            >
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: 42,
                  height: 42,
                  background: "rgba(214,174,85,0.12)",
                  color: gold,
                }}
              >
                <Eye size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Total Listing Views
                </div>
                <div className="fw-semibold">12,840</div>
              </div>
              <ArrowUpRight size={17} color="#65C991" />
            </div>

            <div
              className="d-flex align-items-center gap-3 py-3"
              style={{ borderBottom: "1px solid #292929" }}
            >
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: 42,
                  height: 42,
                  background: "rgba(214,174,85,0.12)",
                  color: gold,
                }}
              >
                <Users size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Interested Customers
                </div>
                <div className="fw-semibold">86</div>
              </div>
              <ArrowUpRight size={17} color="#65C991" />
            </div>

            <div className="d-flex align-items-center gap-3 pt-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: 42,
                  height: 42,
                  background: "rgba(214,174,85,0.12)",
                  color: gold,
                }}
              >
                <CircleDollarSign size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Completed Sales
                </div>
                <div className="fw-semibold">32 Vehicles</div>
              </div>
              <ArrowUpRight size={17} color="#65C991" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent vehicles */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div
            className="dealer-dashboard-panel p-3 p-lg-4 h-100"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Recent Vehicle Listings</h5>
                <p className="small mb-0" style={mutedText}>
                  Recently added vehicles in your inventory
                </p>
              </div>

              <Link
                to="/dealer/inventory"
                className="small text-decoration-none d-flex align-items-center gap-1"
                style={{ color: gold }}
              >
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr style={{ borderBottom: "1px solid #333" }}>
                    {["Vehicle", "Price", "Views", "Status"].map((heading) => (
                      <th
                        key={heading}
                        className="small fw-semibold py-3"
                        style={{
                          background: "transparent",
                          color: muted,
                          border: "none",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {recentVehicles.map((vehicle) => (
                    <tr
                      key={vehicle.name}
                      style={{ borderBottom: "1px solid #292929" }}
                    >
                      <td
                        className="py-3"
                        style={{
                          background: "transparent",
                          borderColor: "#292929",
                        }}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={vehicle.image}
                            alt={vehicle.name}
                            style={{
                              width: 62,
                              height: 48,
                              objectFit: "cover",
                              borderRadius: "8px",
                            }}
                          />
                          <div>
                            <div className="fw-semibold small">
                              {vehicle.name}
                            </div>
                            <div className="small" style={mutedText}>
                              {vehicle.year}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td
                        className="small fw-semibold text-nowrap"
                        style={{
                          background: "transparent",
                          color: lightGold,
                          borderColor: "#292929",
                        }}
                      >
                        {vehicle.price}
                      </td>

                      <td
                        className="small"
                        style={{
                          background: "transparent",
                          color: "#ddd",
                          borderColor: "#292929",
                        }}
                      >
                        {vehicle.views}
                      </td>

                      <td
                        style={{
                          background: "transparent",
                          borderColor: "#292929",
                        }}
                      >
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={{
                            background:
                              vehicle.status === "Active"
                                ? "rgba(55,190,120,0.13)"
                                : vehicle.status === "Pending"
                                  ? "rgba(214,174,85,0.13)"
                                  : "rgba(240,90,90,0.13)",
                            color:
                              vehicle.status === "Active"
                                ? "#65C991"
                                : vehicle.status === "Pending"
                                  ? gold
                                  : "#F07878",
                            fontWeight: 500,
                          }}
                        >
                          {vehicle.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="col-12 col-xl-4">
          <div
            className="dealer-dashboard-panel p-3 p-lg-4 h-100"
            style={panelStyle}
          >
            <h5 className="fw-bold mb-1">Quick Actions</h5>
            <p className="small mb-4" style={mutedText}>
              Manage your dealership efficiently
            </p>

            {[
              {
                title: "Add New Vehicle",
                description: "Publish a new vehicle listing",
                icon: Plus,
                link: "/dealer/add-vehicle",
              },
              {
                title: "Manage Inventory",
                description: "View and update your vehicles",
                icon: CarFront,
                link: "/dealer/inventory",
              },
              {
                title: "Customer Inquiries",
                description: "Respond to interested buyers",
                icon: MessageCircle,
                link: "/dealer/inquiries",
              },
              {
                title: "View Analytics",
                description: "Track your dealership performance",
                icon: BarChart3,
                link: "/dealer/analytics",
              },
            ].map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  to={action.link}
                  className="d-flex align-items-center gap-3 p-3 mb-2 text-decoration-none"
                  style={{
                    background: "#202020",
                    border: "1px solid #303030",
                    borderRadius: "12px",
                    color: "#fff",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = gold;
                    e.currentTarget.style.background = "#26231b";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#303030";
                    e.currentTarget.style.background = "#202020";
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "11px",
                      background: "rgba(214,174,85,0.12)",
                      color: gold,
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-semibold small">{action.title}</div>
                    <div className="small" style={{ color: muted }}>
                      {action.description}
                    </div>
                  </div>

                  <ArrowUpRight size={17} color={gold} />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent inquiries */}
      <div
        className="dealer-dashboard-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Recent Customer Inquiries</h5>
            <p className="small mb-0" style={mutedText}>
              Keep track of customers interested in your vehicles
            </p>
          </div>

          <Link
            to="/dealer/inquiries"
            className="small text-decoration-none d-flex align-items-center gap-1"
            style={{ color: gold }}
          >
            View inquiries <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="row g-3">
          {recentInquiries.map((inquiry) => (
            <div className="col-12 col-md-4" key={inquiry.name}>
              <div
                className="p-3 h-100"
                style={{
                  background: "#202020",
                  border: "1px solid #303030",
                  borderRadius: "13px",
                }}
              >
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="d-flex align-items-center justify-content-center fw-bold"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      background: "rgba(214,174,85,0.15)",
                      color: gold,
                    }}
                  >
                    {inquiry.initials}
                  </div>

                  <div>
                    <div className="fw-semibold small">{inquiry.name}</div>
                    <div className="small" style={mutedText}>
                      {inquiry.time}
                    </div>
                  </div>
                </div>

                <div className="small mb-2" style={{ color: gold }}>
                  {inquiry.vehicle}
                </div>

                <p className="small mb-0" style={{ color: "#ccc" }}>
                  "{inquiry.message}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer note */}
      <div className="d-flex flex-wrap justify-content-between gap-2 pb-3">
        <span className="small" style={mutedText}>
          CaRz Dealer Workspace
        </span>

        <span
          className="small d-flex align-items-center gap-2"
          style={mutedText}
        >
          <CalendarDays size={14} />
          Dashboard data is currently illustrative
        </span>
      </div>
    </div>
  );
}

export default DealerOverview;
