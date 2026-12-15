
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  BadgeCheck,
  Clock3,
  XCircle,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Eye,
  Wallet,
  BarChart3,
  RefreshCw,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
} from "lucide-react";
import gsap from "gsap";
import { api } from "../../services/api";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

interface VehiclePhoto {
  image?: string;
  image_url?: string;
  url?: string;
}

interface DealerVehicle {
  id: number;
  make: string;
  model: string;
  variant?: string;
  year: number;
  price: number | string | null;
  rental_daily_rate?: number | string | null;
  purpose?: string;
  county?: string;
  town?: string;
  mileage_km?: number;
  fuel_type?: string;
  transmission?: string;
  status: string;
  views_count?: number;
  created_at?: string;
  photos?: (VehiclePhoto | string)[];
}

type VehicleResponse =
  | DealerVehicle[]
  | {
      results?: DealerVehicle[];
    };

function getImageUrl(vehicle: DealerVehicle): string | null {
  const photo = vehicle.photos?.[0];

  if (!photo) return null;

  const image =
    typeof photo === "string"
      ? photo
      : photo.image_url || photo.image || photo.url;

  if (!image) return null;

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, "");

  return `${apiOrigin}${image.startsWith("/") ? "" : "/"}${image}`;
}

function formatMoney(value: number | string | null | undefined): string {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    return "Not set";
  }

  return `KES ${amount.toLocaleString("en-KE")}`;
}

function formatDate(value?: string): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getVehicleName(vehicle: DealerVehicle): string {
  return `${vehicle.make} ${vehicle.model}${vehicle.variant ? ` ${vehicle.variant}` : ""}`;
}

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return {
        background: "rgba(55,190,120,0.13)",
        color: "#65C991",
        label: "Active",
      };

    case "PENDING":
      return {
        background: "rgba(214,174,85,0.13)",
        color: gold,
        label: "Pending",
      };

    case "REJECTED":
      return {
        background: "rgba(240,90,90,0.13)",
        color: "#F07878",
        label: "Rejected",
      };

    case "SOLD":
      return {
        background: "rgba(100,140,220,0.13)",
        color: "#8CAFEA",
        label: "Sold",
      };

    default:
      return {
        background: "#292929",
        color: "#ccc",
        label: status || "Unknown",
      };
  }
}

function DealerOverview() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [vehicles, setVehicles] = useState<DealerVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVehicles = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<VehicleResponse>(
        "/vehicles/mine/"
      );

      const records = Array.isArray(response)
        ? response
        : response.results || [];

      setVehicles(records);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your dealership information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    if (loading || error) return;

    const context = gsap.context(() => {
      gsap.from(".dealer-welcome", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-stat-card", {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.from(".dealer-dashboard-panel", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.1,
        delay: 0.15,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, [loading, error]);

  const statistics = useMemo(() => {
    const total = vehicles.length;

    const active = vehicles.filter(
      (vehicle) => vehicle.status?.toUpperCase() === "ACTIVE"
    ).length;

    const pending = vehicles.filter(
      (vehicle) => vehicle.status?.toUpperCase() === "PENDING"
    ).length;

    const rejected = vehicles.filter(
      (vehicle) => vehicle.status?.toUpperCase() === "REJECTED"
    ).length;

    const sold = vehicles.filter(
      (vehicle) => vehicle.status?.toUpperCase() === "SOLD"
    ).length;

    const views = vehicles.reduce(
      (sum, vehicle) => sum + Number(vehicle.views_count || 0),
      0
    );

    const saleVehicles = vehicles.filter(
      (vehicle) =>
        vehicle.purpose !== "RENT" &&
        vehicle.price !== null &&
        Number(vehicle.price) > 0
    );

    const averagePrice = saleVehicles.length
      ? saleVehicles.reduce(
          (sum, vehicle) => sum + Number(vehicle.price || 0),
          0
        ) / saleVehicles.length
      : 0;

    return {
      total,
      active,
      pending,
      rejected,
      sold,
      views,
      averagePrice,
    };
  }, [vehicles]);

  const recentVehicles = useMemo(
    () =>
      [...vehicles]
        .sort(
          (a, b) =>
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
        )
        .slice(0, 5),
    [vehicles]
  );

  const panelStyle = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214,174,85,0.13)",
    borderRadius: "18px",
  };

  const mutedText = {
    color: muted,
  };

  const stats = [
    {
      title: "Total Vehicles",
      value: statistics.total,
      description: "All your submitted listings",
      icon: CarFront,
      color: gold,
    },
    {
      title: "Active Listings",
      value: statistics.active,
      description: "Approved and publicly visible",
      icon: BadgeCheck,
      color: "#65C991",
    },
    {
      title: "Pending Approval",
      value: statistics.pending,
      description: "Awaiting administrator review",
      icon: Clock3,
      color: lightGold,
    },
    {
      title: "Rejected Listings",
      value: statistics.rejected,
      description: "Listings requiring attention",
      icon: XCircle,
      color: "#F07878",
    },
  ];

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-white"
        style={{ minHeight: "60vh" }}
      >
        <div
          className="spinner-border mb-3"
          style={{ color: gold }}
          role="status"
        />
        <p style={mutedText}>Loading your dealership information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-4 text-white"
        style={panelStyle}
      >
        <h5 className="fw-bold mb-2">Unable to load dealer overview</h5>

        <p className="small mb-3" style={{ color: "#F07878" }}>
          {error}
        </p>

        <button
          type="button"
          onClick={fetchVehicles}
          className="btn fw-semibold d-inline-flex align-items-center gap-2"
          style={{
            background: gold,
            color: "#111",
            borderRadius: "9px",
          }}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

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
            Dealer Overview
          </h2>

          <p className="mb-0" style={mutedText}>
            Here's what's happening with your dealership today.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchVehicles}
            className="btn d-flex align-items-center gap-2"
            disabled={loading}
            style={{
              background: "#202020",
              border: "1px solid #383838",
              color: gold,
              borderRadius: "10px",
              padding: "11px 14px",
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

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
                onMouseEnter={(event) => {
                  event.currentTarget.style.transform = "translateY(-5px)";
                  event.currentTarget.style.borderColor =
                    "rgba(214,174,85,0.45)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.transform = "translateY(0)";
                  event.currentTarget.style.borderColor =
                    "rgba(214,174,85,0.13)";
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
                      color: stat.color,
                    }}
                  >
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight size={17} color={stat.color} />
                </div>

                <div
                  className="fw-bold mb-1"
                  style={{ fontSize: "1.9rem", color: "#fff" }}
                >
                  {stat.value.toLocaleString("en-KE")}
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

      {/* Business snapshot */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div
            className="dealer-dashboard-panel p-3 p-lg-4 h-100"
            style={panelStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-4">
              <BarChart3 color={gold} size={21} />
              <div>
                <h5 className="fw-bold mb-1">Inventory Performance</h5>
                <p className="small mb-0" style={mutedText}>
                  Distribution of your submitted vehicle listings
                </p>
              </div>
            </div>

            {statistics.total === 0 ? (
              <div className="text-center py-5">
                <CarFront size={42} color={gold} className="mb-3" />
                <h6 className="fw-semibold">No vehicles yet</h6>
                <p className="small mb-3" style={mutedText}>
                  Add your first vehicle to start building your inventory.
                </p>
                <Link
                  to="/dealer/add-vehicle"
                  className="btn btn-sm fw-semibold"
                  style={{ background: gold, color: "#111" }}
                >
                  Add Your First Vehicle
                </Link>
              </div>
            ) : (
              <>
                {[
                  {
                    label: "Active",
                    value: statistics.active,
                    color: "#65C991",
                  },
                  {
                    label: "Pending",
                    value: statistics.pending,
                    color: gold,
                  },
                  {
                    label: "Rejected",
                    value: statistics.rejected,
                    color: "#F07878",
                  },
                  {
                    label: "Sold",
                    value: statistics.sold,
                    color: "#8CAFEA",
                  },
                ].map((item) => {
                  const percentage =
                    (item.value / statistics.total) * 100;

                  return (
                    <div className="mb-4" key={item.label}>
                      <div className="d-flex justify-content-between mb-2">
                        <span className="small fw-semibold">
                          {item.label}
                        </span>
                        <span className="small" style={mutedText}>
                          {item.value} vehicles (
                          {percentage.toFixed(1)}%)
                        </span>
                      </div>

                      <div
                        className="progress"
                        style={{
                          height: "9px",
                          background: "#292929",
                          borderRadius: "20px",
                        }}
                      >
                        <div
                          className="progress-bar"
                          style={{
                            width: `${percentage}%`,
                            background: item.color,
                            borderRadius: "20px",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="small mt-4" style={mutedText}>
                  Distribution is calculated from your actual vehicle records.
                </div>
              </>
            )}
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
                  Average Asking Price
                </div>
                <div className="fw-semibold">
                  {statistics.averagePrice
                    ? formatMoney(statistics.averagePrice)
                    : "Not available"}
                </div>
              </div>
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
                <div className="fw-semibold">
                  {statistics.views.toLocaleString("en-KE")}
                </div>
              </div>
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
                <CarFront size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Vehicles Sold
                </div>
                <div className="fw-semibold">
                  {statistics.sold}
                </div>
              </div>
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
                <Clock3 size={20} />
              </div>
              <div className="flex-grow-1">
                <div className="small" style={mutedText}>
                  Awaiting Approval
                </div>
                <div className="fw-semibold">
                  {statistics.pending}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent vehicles */}
      <div
        className="dealer-dashboard-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Recent Vehicle Listings</h5>
            <p className="small mb-0" style={mutedText}>
              Your latest vehicles submitted to CaRz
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

        {recentVehicles.length === 0 ? (
          <div className="text-center py-5">
            <CarFront size={40} color={gold} className="mb-3" />
            <h6 className="fw-semibold">Your inventory is empty</h6>
            <p className="small mb-3" style={mutedText}>
              Vehicles you submit will appear here.
            </p>
            <Link
              to="/dealer/add-vehicle"
              className="btn btn-sm fw-semibold"
              style={{ background: gold, color: "#111" }}
            >
              Add Vehicle
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr style={{ borderBottom: "1px solid #333" }}>
                  {["Vehicle", "Price", "Views", "Status", "Date Added"].map(
                    (heading) => (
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
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {recentVehicles.map((vehicle) => {
                  const status = getStatusStyle(vehicle.status);
                  const image = getImageUrl(vehicle);

                  const price =
                    vehicle.purpose === "RENT"
                      ? formatMoney(vehicle.rental_daily_rate)
                      : formatMoney(vehicle.price);

                  return (
                    <tr
                      key={vehicle.id}
                      style={{ borderBottom: "1px solid #292929" }}
                    >
                      <td
                        className="py-3"
                        style={{
                          background: "transparent",
                          borderColor: "#292929",
                          minWidth: "220px",
                        }}
                      >
                        <div className="d-flex align-items-center gap-3">
                          {image ? (
                            <img
                              src={image}
                              alt={getVehicleName(vehicle)}
                              style={{
                                width: 62,
                                height: 48,
                                objectFit: "cover",
                                borderRadius: "8px",
                                background: "#292929",
                              }}
                            />
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center"
                              style={{
                                width: 62,
                                height: 48,
                                borderRadius: "8px",
                                background: "#292929",
                                color: gold,
                              }}
                            >
                              <CarFront size={25} />
                            </div>
                          )}

                          <div>
                            <div className="fw-semibold small">
                              {getVehicleName(vehicle)}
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
                        {price}
                        {vehicle.purpose === "RENT" && (
                          <span className="d-block" style={mutedText}>
                            Per day
                          </span>
                        )}
                      </td>

                      <td
                        className="small"
                        style={{
                          background: "transparent",
                          color: "#ddd",
                          borderColor: "#292929",
                        }}
                      >
                        {Number(vehicle.views_count || 0).toLocaleString(
                          "en-KE"
                        )}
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
                            background: status.background,
                            color: status.color,
                            fontWeight: 500,
                          }}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td
                        className="small text-nowrap"
                        style={{
                          background: "transparent",
                          color: muted,
                          borderColor: "#292929",
                        }}
                      >
                        {formatDate(vehicle.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <Link
            to="/dealer/add-vehicle"
            className="d-flex align-items-center gap-3 p-3 h-100 text-decoration-none"
            style={{
              background: "#202020",
              border: "1px solid #303030",
              borderRadius: "12px",
              color: "#fff",
            }}
          >
            <Plus size={23} color={gold} />
            <div className="flex-grow-1">
              <div className="fw-semibold small">Add New Vehicle</div>
              <div className="small" style={mutedText}>
                Submit another listing
              </div>
            </div>
            <ArrowUpRight size={17} color={gold} />
          </Link>
        </div>

        <div className="col-12 col-md-4">
          <Link
            to="/dealer/inventory"
            className="d-flex align-items-center gap-3 p-3 h-100 text-decoration-none"
            style={{
              background: "#202020",
              border: "1px solid #303030",
              borderRadius: "12px",
              color: "#fff",
            }}
          >
            <CarFront size={23} color={gold} />
            <div className="flex-grow-1">
              <div className="fw-semibold small">Manage Inventory</div>
              <div className="small" style={mutedText}>
                Review your submitted vehicles
              </div>
            </div>
            <ArrowUpRight size={17} color={gold} />
          </Link>
        </div>

        <div className="col-12 col-md-4">
          <Link
            to="/dealer/profile"
            className="d-flex align-items-center gap-3 p-3 h-100 text-decoration-none"
            style={{
              background: "#202020",
              border: "1px solid #303030",
              borderRadius: "12px",
              color: "#fff",
            }}
          >
            <Settings2 size={23} color={gold} />
            <div className="flex-grow-1">
              <div className="fw-semibold small">Dealer Profile</div>
              <div className="small" style={mutedText}>
                Manage dealership information
              </div>
            </div>
            <ArrowUpRight size={17} color={gold} />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="d-flex flex-wrap justify-content-between gap-2 pb-3">
        <span className="small" style={mutedText}>
          CaRz Dealer Workspace
        </span>

        <span
          className="small d-flex align-items-center gap-2"
          style={mutedText}
        >
          <CarFront size={14} />
          Live inventory data from your CaRz account
        </span>
      </div>
    </div>
  );
}

export default DealerOverview;
