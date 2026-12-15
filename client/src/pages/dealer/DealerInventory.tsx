
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  CarFront,
  MapPin,
  Eye,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Gauge,
  Fuel,
  CheckCircle2,
  Clock3,
  XCircle,
  TrendingUp,
  X,
  RefreshCw,
} from "lucide-react";
import gsap from "gsap";
import { api } from "../../services/api";

type VehicleStatus = "Active" | "Pending" | "Rejected" | "Sold";

interface VehiclePhoto {
  image?: string;
  image_url?: string;
  url?: string;
}

interface VehicleApi {
  id: number;
  make: string;
  model: string;
  variant?: string;
  year: number;
  price?: number | string | null;
  rental_daily_rate?: number | string | null;
  purpose?: string;
  county?: string;
  town?: string;
  location?: string;
  mileage_km?: number;
  fuel_type?: string;
  transmission?: string;
  condition?: string;
  body_type?: string;
  status?: string;
  views_count?: number;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
  photos?: VehiclePhoto[];
}

interface DealerVehicle {
  id: number;
  name: string;
  brand: string;
  year: number;
  price: number;
  purpose: string;
  location: string;
  mileage: string;
  fuel: string;
  transmission: string;
  status: VehicleStatus;
  views: number;
  dateAdded: string;
  image: string;
  rejectionReason: string;
}

type VehicleApiResponse =
  | VehicleApi[]
  | {
      results?: VehicleApi[];
    };

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin;

const formatPrice = (price: number) =>
  `KES ${price.toLocaleString("en-KE")}`;

const getStatus = (status?: string): VehicleStatus => {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return "Active";
    case "REJECTED":
      return "Rejected";
    case "SOLD":
      return "Sold";
    default:
      return "Pending";
  }
};

const getImageUrl = (photos?: VehiclePhoto[]) => {
  if (!photos?.length) return "";

  const photo = photos[0];
  const url = photo.image || photo.image_url || photo.url;

  if (!url) return "";

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${API_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
};

const mapVehicle = (vehicle: VehicleApi): DealerVehicle => {
  const isRental =
    vehicle.purpose === "RENT" || vehicle.purpose === "BOTH";

  const price = isRental
    ? vehicle.rental_daily_rate
    : vehicle.price;

  return {
    id: vehicle.id,
    name: [vehicle.model, vehicle.variant]
      .filter(Boolean)
      .join(" "),
    brand: vehicle.make,
    year: vehicle.year,
    price: Number(price || 0),
    purpose: vehicle.purpose || "SALE",
    location:
      [vehicle.town, vehicle.county]
        .filter(Boolean)
        .join(", ") ||
      vehicle.location ||
      "Location not provided",
    mileage: `${Number(vehicle.mileage_km || 0).toLocaleString("en-KE")} km`,
    fuel: (vehicle.fuel_type || "N/A").replaceAll("_", " "),
    transmission: (vehicle.transmission || "N/A").replaceAll("_", " "),
    status: getStatus(vehicle.status),
    views: Number(vehicle.views_count || 0),
    dateAdded: vehicle.created_at || "",
    image: getImageUrl(vehicle.photos),
    rejectionReason: vehicle.rejection_reason || "",
  };
};

function DealerInventory() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [vehicles, setVehicles] = useState<DealerVehicle[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [selectedVehicle, setSelectedVehicle] =
    useState<DealerVehicle | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<DealerVehicle | null>(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const fetchVehicles = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<VehicleApiResponse>(
        "/vehicles/mine/"
      );

      const vehicleList = Array.isArray(response)
        ? response
        : response.results || [];

      setVehicles(vehicleList.map(mapVehicle));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your vehicle inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchVehicles();
  }, []);

  useEffect(() => {
    if (loading || error) return;

    const context = gsap.context(() => {
      gsap.from(".inventory-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".inventory-stat", {
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.6,
        delay: 0.1,
      });

      gsap.from(".inventory-table-panel", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        delay: 0.2,
      });
    }, pageRef);

    return () => context.revert();
  }, [loading, error]);

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const searchText =
        `${vehicle.name} ${vehicle.brand} ${vehicle.location} ${vehicle.year}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        vehicle.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.dateAdded).getTime() -
          new Date(a.dateAdded).getTime()
        );
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.dateAdded).getTime() -
          new Date(b.dateAdded).getTime()
        );
      }

      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "price-low") return a.price - b.price;

      return b.views - a.views;
    });

    return result;
  }, [vehicles, search, statusFilter, sortBy]);

  const counts = useMemo(
    () => ({
      All: vehicles.length,
      Active: vehicles.filter((v) => v.status === "Active").length,
      Pending: vehicles.filter((v) => v.status === "Pending").length,
      Rejected: vehicles.filter((v) => v.status === "Rejected").length,
      Sold: vehicles.filter((v) => v.status === "Sold").length,
    }),
    [vehicles]
  );

  const totalViews = vehicles.reduce(
    (total, vehicle) => total + vehicle.views,
    0
  );

  const deleteVehicle = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await api.delete(`/vehicles/${deleteTarget.id}/`);

      setVehicles((current) =>
        current.filter((vehicle) => vehicle.id !== deleteTarget.id)
      );

      setDeleteTarget(null);
      setSelectedVehicle(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete this vehicle."
      );
    } finally {
      setDeleting(false);
    }
  };

  const panelStyle = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "17px",
  };

  const statusStyle = (status: VehicleStatus) => {
    const styles = {
      Active: {
        background: "rgba(55,190,120,0.13)",
        color: "#65C991",
        icon: CheckCircle2,
      },
      Pending: {
        background: "rgba(214,174,85,0.13)",
        color: gold,
        icon: Clock3,
      },
      Rejected: {
        background: "rgba(240,90,90,0.13)",
        color: "#F07878",
        icon: XCircle,
      },
      Sold: {
        background: "rgba(100,150,230,0.13)",
        color: "#8BB7FF",
        icon: CheckCircle2,
      },
    };

    return styles[status];
  };

  return (
    <div ref={pageRef} className="dealer-inventory-page text-white">
      {/* Header */}
      <div className="inventory-header d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div
            className="small fw-bold mb-2"
            style={{ color: gold, letterSpacing: "2px" }}
          >
            DEALER WORKSPACE / INVENTORY
          </div>

          <h2 className="fw-bold mb-2">Vehicle Inventory</h2>

          <p className="mb-0" style={{ color: muted }}>
            Manage, monitor, and organize your submitted vehicle listings.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => void fetchVehicles()}
            disabled={loading}
            className="btn d-flex align-items-center gap-2"
            style={{
              background: "#292929",
              color: "#fff",
              borderRadius: "10px",
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/dealer/add-vehicle"
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
              color: "#111",
              borderRadius: "10px",
              padding: "12px 18px",
            }}
          >
            <Plus size={18} />
            Add New Vehicle
          </Link>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-5" style={panelStyle}>
          <div
            className="spinner-border mb-3"
            style={{ color: gold }}
            role="status"
          />
          <p className="mb-0" style={{ color: muted }}>
            Loading your vehicle inventory...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="p-4 text-center" style={panelStyle}>
          <XCircle size={38} color="#F07878" className="mb-3" />

          <h5 className="fw-bold">Unable to load inventory</h5>

          <p className="small" style={{ color: muted }}>
            {error}
          </p>

          <button
            type="button"
            onClick={() => void fetchVehicles()}
            className="btn fw-semibold"
            style={{ background: gold, color: "#111" }}
          >
            <RefreshCw size={15} className="me-2" />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Statistics */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Vehicles",
                value: counts.All,
                icon: CarFront,
              },
              {
                label: "Active Listings",
                value: counts.Active,
                icon: CheckCircle2,
              },
              {
                label: "Pending Approval",
                value: counts.Pending,
                icon: Clock3,
              },
              {
                label: "Total Views",
                value: totalViews.toLocaleString("en-KE"),
                icon: TrendingUp,
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="col-6 col-xl-3" key={stat.label}>
                  <div
                    className="inventory-stat p-3 p-lg-4 h-100"
                    style={panelStyle}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="small" style={{ color: muted }}>
                        {stat.label}
                      </span>

                      <Icon size={19} color={gold} />
                    </div>

                    <h3 className="fw-bold mb-0">{stat.value}</h3>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inventory panel */}
          <div
            className="inventory-table-panel p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Your Vehicles</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  {filteredVehicles.length} vehicles found
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <div className="position-relative">
                  <Search
                    size={17}
                    className="position-absolute top-50 translate-middle-y"
                    style={{ left: 12, color: muted }}
                  />

                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search vehicles..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      width: "220px",
                      maxWidth: "100%",
                      paddingLeft: "38px",
                      background: "#202020",
                      border: "1px solid #383838",
                      color: "#fff",
                      borderRadius: "9px",
                    }}
                  />
                </div>

                <div className="d-flex align-items-center gap-2">
                  <SlidersHorizontal size={17} color={gold} />

                  <select
                    className="form-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      width: "145px",
                      background: "#202020",
                      color: "#fff",
                      border: "1px solid #383838",
                    }}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="price-high">Highest price</option>
                    <option value="price-low">Lowest price</option>
                    <option value="views">Most viewed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Status filters */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              {(["All", "Active", "Pending", "Rejected", "Sold"] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className="btn btn-sm d-flex align-items-center gap-2"
                    style={{
                      background:
                        statusFilter === status
                          ? "rgba(214,174,85,0.16)"
                          : "#202020",
                      border:
                        statusFilter === status
                          ? `1px solid ${gold}`
                          : "1px solid #383838",
                      color:
                        statusFilter === status ? lightGold : "#aaa",
                      borderRadius: "8px",
                      padding: "8px 13px",
                    }}
                  >
                    {status}
                    <span
                      className="rounded-pill px-2"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        fontSize: "0.7rem",
                      }}
                    >
                      {counts[status]}
                    </span>
                  </button>
                )
              )}
            </div>

            {/* Vehicle table */}
            {filteredVehicles.length > 0 ? (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr style={{ borderBottom: "1px solid #383838" }}>
                      {[
                        "Vehicle",
                        "Price",
                        "Location",
                        "Performance",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="small py-3"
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
                    {filteredVehicles.map((vehicle) => {
                      const badge = statusStyle(vehicle.status);
                      const StatusIcon = badge.icon;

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
                            }}
                          >
                            <div className="d-flex align-items-center gap-3">
                              {vehicle.image ? (
                                <img
                                  src={vehicle.image}
                                  alt={vehicle.name}
                                  style={{
                                    width: 76,
                                    height: 57,
                                    objectFit: "cover",
                                    borderRadius: "9px",
                                  }}
                                />
                              ) : (
                                <div
                                  className="d-flex align-items-center justify-content-center"
                                  style={{
                                    width: 76,
                                    height: 57,
                                    borderRadius: "9px",
                                    background: "#292929",
                                  }}
                                >
                                  <CarFront color={gold} size={25} />
                                </div>
                              )}

                              <div>
                                <div className="fw-semibold small text-nowrap">
                                  {vehicle.brand} {vehicle.name}
                                </div>

                                <div
                                  className="small mt-1"
                                  style={{ color: muted }}
                                >
                                  {vehicle.year} • {vehicle.mileage}
                                </div>

                                <div
                                  className="small mt-1 d-flex align-items-center gap-1"
                                  style={{ color: muted }}
                                >
                                  <Fuel size={12} />
                                  {vehicle.fuel}
                                  <span className="mx-1">•</span>
                                  <Gauge size={12} />
                                  {vehicle.transmission}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td
                            className="fw-semibold small text-nowrap"
                            style={{
                              background: "transparent",
                              color: lightGold,
                              borderColor: "#292929",
                            }}
                          >
                            {vehicle.price
                              ? formatPrice(vehicle.price)
                              : "Price not set"}

                            {vehicle.purpose === "RENT" && (
                              <small
                                className="d-block"
                                style={{ color: muted }}
                              >
                                Per day
                              </small>
                            )}
                          </td>

                          <td
                            className="small"
                            style={{
                              background: "transparent",
                              color: "#ccc",
                              borderColor: "#292929",
                            }}
                          >
                            <MapPin size={13} className="me-1" color={gold} />
                            {vehicle.location}
                          </td>

                          <td
                            style={{
                              background: "transparent",
                              borderColor: "#292929",
                            }}
                          >
                            <div className="small d-flex align-items-center gap-2">
                              <Eye size={14} color={gold} />
                              <span>{vehicle.views} views</span>
                            </div>
                          </td>

                          <td
                            style={{
                              background: "transparent",
                              borderColor: "#292929",
                            }}
                          >
                            <span
                              className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                              style={{
                                background: badge.background,
                                color: badge.color,
                                fontWeight: 500,
                              }}
                            >
                              <StatusIcon size={12} />
                              {vehicle.status}
                            </span>
                          </td>

                          <td
                            style={{
                              background: "transparent",
                              borderColor: "#292929",
                            }}
                          >
                            <div className="d-flex gap-1">
                              <button
                                type="button"
                                title="View details"
                                onClick={() => setSelectedVehicle(vehicle)}
                                className="btn btn-sm"
                                style={{
                                  background: "#242424",
                                  color: gold,
                                  border: "1px solid #383838",
                                }}
                              >
                                <Eye size={15} />
                              </button>

                              <Link
                                to={`/dealer/edit-vehicle/${vehicle.id}`}
                                title="Edit vehicle"
                                className="btn btn-sm"
                                style={{
                                  background: "#242424",
                                  color: "#ddd",
                                  border: "1px solid #383838",
                                }}
                              >
                                <Pencil size={15} />
                              </Link>

                              <button
                                type="button"
                                title="Delete vehicle"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteTarget(vehicle);
                                }}
                                className="btn btn-sm"
                                style={{
                                  background: "rgba(240,90,90,0.1)",
                                  color: "#F07878",
                                  border: "1px solid rgba(240,90,90,0.2)",
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-5">
                <CarFront size={46} color={gold} className="mb-3" />

                <h5 className="fw-bold">
                  {vehicles.length === 0
                    ? "Your inventory is empty"
                    : "No vehicles found"}
                </h5>

                <p
                  className="small mb-3"
                  style={{ color: muted }}
                >
                  {vehicles.length === 0
                    ? "You have not submitted any vehicles yet. Add your first vehicle to get started."
                    : "Try changing your search or status filter."}
                </p>

                {vehicles.length === 0 && (
                  <Link
                    to="/dealer/add-vehicle"
                    className="btn fw-semibold"
                    style={{ background: gold, color: "#111" }}
                  >
                    <Plus size={17} className="me-1" />
                    Add Your First Vehicle
                  </Link>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Vehicle details modal */}
      {selectedVehicle && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 1200,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onClick={() => setSelectedVehicle(null)}
        >
          <div
            className="w-100 p-3 p-lg-4"
            style={{
              maxWidth: "540px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              borderRadius: "18px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Vehicle Details</h5>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedVehicle(null)}
                style={{ color: "#fff" }}
              >
                <X size={20} />
              </button>
            </div>

            {selectedVehicle.image ? (
              <img
                src={selectedVehicle.image}
                alt={selectedVehicle.name}
                className="w-100 mb-3"
                style={{
                  height: "210px",
                  objectFit: "cover",
                  borderRadius: "12px",
                }}
              />
            ) : (
              <div
                className="d-flex align-items-center justify-content-center mb-3"
                style={{
                  height: "150px",
                  background: "#292929",
                  borderRadius: "12px",
                }}
              >
                <CarFront size={50} color={gold} />
              </div>
            )}

            <h5 className="fw-bold">
              {selectedVehicle.brand} {selectedVehicle.name}
            </h5>

            <h4 className="fw-bold mb-3" style={{ color: lightGold }}>
              {formatPrice(selectedVehicle.price)}
              {selectedVehicle.purpose === "RENT" && (
                <small className="fs-6" style={{ color: muted }}>
                  {" "} / day
                </small>
              )}
            </h4>

            <div className="row g-3 mb-3">
              {[
                ["Year", selectedVehicle.year],
                ["Mileage", selectedVehicle.mileage],
                ["Fuel", selectedVehicle.fuel],
                ["Transmission", selectedVehicle.transmission],
                ["Location", selectedVehicle.location],
                [
                  "Date Added",
                  selectedVehicle.dateAdded
                    ? new Date(selectedVehicle.dateAdded).toLocaleDateString()
                    : "Not available",
                ],
                ["Views", selectedVehicle.views],
                ["Status", selectedVehicle.status],
              ].map(([label, value]) => (
                <div className="col-6" key={String(label)}>
                  <div className="small" style={{ color: muted }}>
                    {label}
                  </div>
                  <div className="small fw-semibold">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {selectedVehicle.rejectionReason && (
              <div
                className="p-3 mt-3 rounded"
                style={{
                  background: "rgba(240,90,90,0.1)",
                  color: "#F07878",
                }}
              >
                <strong className="small">Rejection reason</strong>
                <p className="small mb-0 mt-1">
                  {selectedVehicle.rejectionReason}
                </p>
              </div>
            )}

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                className="btn flex-grow-1"
                onClick={() => setSelectedVehicle(null)}
                style={{
                  background: "#292929",
                  color: "#fff",
                }}
              >
                Close
              </button>

              <Link
                to={`/dealer/edit-vehicle/${selectedVehicle.id}`}
                className="btn flex-grow-1 fw-semibold"
                style={{
                  background: gold,
                  color: "#111",
                }}
              >
                <Pencil size={15} className="me-2" />
                Edit Listing
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 1300,
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(7px)",
          }}
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="p-4 w-100 text-center"
            style={{
              maxWidth: "420px",
              background: "#191919",
              border: "1px solid rgba(240,90,90,0.25)",
              borderRadius: "17px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="mx-auto d-flex align-items-center justify-content-center mb-3"
              style={{
                width: 55,
                height: 55,
                borderRadius: "50%",
                background: "rgba(240,90,90,0.12)",
                color: "#F07878",
              }}
            >
              <Trash2 size={24} />
            </div>

            <h5 className="fw-bold mb-2">Delete Vehicle?</h5>

            <p className="small mb-3" style={{ color: muted }}>
              Are you sure you want to delete{" "}
              <strong className="text-white">
                {deleteTarget.brand} {deleteTarget.name}
              </strong>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <div className="small mb-3" style={{ color: "#F07878" }}>
                {deleteError}
              </div>
            )}

            <div className="d-flex gap-2">
              <button
                type="button"
                disabled={deleting}
                className="btn flex-grow-1"
                onClick={() => setDeleteTarget(null)}
                style={{
                  background: "#292929",
                  color: "#fff",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                className="btn flex-grow-1 fw-semibold"
                onClick={() => void deleteVehicle()}
                style={{
                  background: "#D9534F",
                  color: "#fff",
                }}
              >
                {deleting ? "Deleting..." : "Delete Vehicle"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerInventory;
