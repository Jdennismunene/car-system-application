import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  CarFront,
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  Eye,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  CalendarDays,
  UserRound,
  AlertCircle,
  Image as ImageIcon,
  Check,
  X,
} from "lucide-react";
import { api } from "../../services/api";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#AFA18F";

type VehiclePhoto = {
  id: number;
  image?: string;
  image_url?: string;
  caption?: string;
  is_primary?: boolean;
};

type Vehicle = {
  id: number;
  make: string;
  model: string;
  registration_number?: string;
  variant?: string;
  year: number;
  condition: string;
  body_type: string;
  transmission: string;
  fuel_type: string;
  engine_capacity_cc?: number;
  mileage_km?: number;
  color?: string;
  purpose: string;
  price?: number | null;
  rental_daily_rate?: number | null;
  county?: string;
  town?: string;
  location?: string;
  description?: string;
  status: string;
  rejection_reason?: string;
  owner_name?: string;
  owner_email?: string;
  views_count?: number;
  is_featured?: boolean;
  created_at?: string;
  photos?: VehiclePhoto[];
};

type VehicleApiResponse = {
  results?: Vehicle[];
  count?: number;
};

type StatusFilter = "ALL" | "PENDING" | "ACTIVE" | "REJECTED";

const formatLabel = (value?: string) => {
  if (!value) return "Not specified";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatPrice = (value?: number | null) => {
  if (value === null || value === undefined) return "Not specified";

  return `KES ${Number(value).toLocaleString("en-KE")}`;
};

const formatDate = (value?: string) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return {
        color: "#75D6A0",
        background: "rgba(55,180,105,0.12)",
        border: "1px solid rgba(55,180,105,0.25)",
      };

    case "REJECTED":
      return {
        color: "#FF8585",
        background: "rgba(220,70,70,0.12)",
        border: "1px solid rgba(220,70,70,0.25)",
      };

    case "PENDING":
      return {
        color: lightGold,
        background: "rgba(214,174,85,0.12)",
        border: "1px solid rgba(214,174,85,0.25)",
      };

    default:
      return {
        color: "#AAAAAA",
        background: "rgba(150,150,150,0.1)",
        border: "1px solid rgba(150,150,150,0.2)",
      };
  }
};

function AdminVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [rejectingVehicle, setRejectingVehicle] = useState<Vehicle | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const fetchVehicles = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setRefreshing(true);
      }

      setError("");

      const response = await api.get<VehicleApiResponse | Vehicle[]>(
        "/vehicles/",
      );

      const data = Array.isArray(response) ? response : response?.results || [];

      setVehicles(data);
    } catch (err: any) {
      console.error("Failed to fetch admin vehicles:", err);

      setError(
        err?.message ||
          "Unable to load vehicle listings. Please check your admin access and backend connection.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchVehicles();
      }
    }, 20000);

    const handleFocus = () => {
      fetchVehicles();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchVehicles();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchVehicles]);

  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return vehicles.filter((vehicle) => {
      const matchesStatus =
        statusFilter === "ALL" || vehicle.status === statusFilter;

      const searchableText = [
        vehicle.make,
        vehicle.model,
        vehicle.variant,
        vehicle.owner_name,
        vehicle.owner_email,
        vehicle.county,
        vehicle.town,
        vehicle.registration_number,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [vehicles, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: vehicles.length,
      pending: vehicles.filter((vehicle) => vehicle.status === "PENDING")
        .length,
      active: vehicles.filter((vehicle) => vehicle.status === "ACTIVE").length,
      rejected: vehicles.filter((vehicle) => vehicle.status === "REJECTED")
        .length,
    }),
    [vehicles],
  );

  const updateVehicleStatus = async (
    vehicle: Vehicle,
    newStatus: "ACTIVE" | "REJECTED",
    reason = "",
  ) => {
    try {
      setUpdatingId(vehicle.id);
      setError("");
      setSuccess("");

      await api.patch(`/vehicles/admin/${vehicle.id}/status/`, {
        status: newStatus,
        ...(newStatus === "REJECTED" ? { rejection_reason: reason } : {}),
      });

      setSuccess(
        newStatus === "ACTIVE"
          ? `${vehicle.make} ${vehicle.model} has been approved successfully.`
          : `${vehicle.make} ${vehicle.model} has been rejected.`,
      );

      setRejectingVehicle(null);
      setRejectionReason("");
      setSelectedVehicle(null);

      await fetchVehicles();
    } catch (err: any) {
      console.error("Vehicle status update failed:", err);

      setError(
        err?.message ||
          "The vehicle status could not be updated. Please try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = () => {
    if (!rejectingVehicle) return;

    if (!rejectionReason.trim()) {
      setError("Please provide a reason for rejecting this vehicle.");
      return;
    }

    updateVehicleStatus(rejectingVehicle, "REJECTED", rejectionReason.trim());
  };

  const statCards = [
    {
      label: "Total Listings",
      value: stats.total,
      icon: CarFront,
      color: lightGold,
    },
    {
      label: "Pending Review",
      value: stats.pending,
      icon: Clock3,
      color: "#F2D58A",
    },
    {
      label: "Approved Listings",
      value: stats.active,
      icon: CheckCircle2,
      color: "#75D6A0",
    },
    {
      label: "Rejected Listings",
      value: stats.rejected,
      icon: XCircle,
      color: "#FF8585",
    },
  ];

  const inputStyle = {
    background: "#171717",
    color: "#FFFFFF",
    border: "1px solid #333333",
    borderRadius: "10px",
    outline: "none",
  };

  const actionButtonStyle = {
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: 600,
  } as const;

  return (
    <div className="container-fluid px-0">
      {/* Page heading */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <div
            className="small mb-2"
            style={{ color: gold, letterSpacing: "1.5px" }}
          >
            MARKETPLACE MANAGEMENT
          </div>

          <h3 className="fw-bold mb-1 text-white">Vehicle Listings</h3>

          <p className="mb-0" style={{ color: muted, fontSize: "13px" }}>
            Review dealer submissions and manage vehicle approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchVehicles(true)}
          disabled={refreshing}
          className="btn d-flex align-items-center gap-2"
          style={{
            background: "rgba(214,174,85,0.12)",
            color: lightGold,
            border: "1px solid rgba(214,174,85,0.3)",
            borderRadius: "10px",
            fontSize: "13px",
            padding: "10px 15px",
          }}
        >
          <RefreshCw size={16} className={refreshing ? "spin-animation" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div
          className="d-flex align-items-start gap-2 p-3 mb-3"
          style={{
            background: "rgba(220,70,70,0.1)",
            border: "1px solid rgba(220,70,70,0.25)",
            color: "#FF9999",
            borderRadius: "10px",
            fontSize: "13px",
          }}
        >
          <AlertCircle size={18} className="flex-shrink-0" />
          <span className="flex-grow-1">{error}</span>
          <button
            type="button"
            className="btn p-0"
            onClick={() => setError("")}
            style={{ color: "#FF9999" }}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div
          className="d-flex align-items-center gap-2 p-3 mb-3"
          style={{
            background: "rgba(55,180,105,0.1)",
            border: "1px solid rgba(55,180,105,0.25)",
            color: "#75D6A0",
            borderRadius: "10px",
            fontSize: "13px",
          }}
        >
          <CheckCircle2 size={18} />
          <span className="flex-grow-1">{success}</span>
          <button
            type="button"
            className="btn p-0"
            onClick={() => setSuccess("")}
            style={{ color: "#75D6A0" }}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div className="col-6 col-xl-3" key={item.label}>
              <div
                className="h-100 p-3 p-md-4"
                style={{
                  background: "#171717",
                  border: "1px solid #292929",
                  borderRadius: "14px",
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 39,
                      height: 39,
                      borderRadius: "11px",
                      background: `${item.color}18`,
                      color: item.color,
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <span
                    className="small"
                    style={{ color: "#777", fontSize: "11px" }}
                  >
                    LIVE DATA
                  </span>
                </div>

                <h3 className="fw-bold text-white mb-1">
                  {loading ? "—" : item.value.toLocaleString()}
                </h3>

                <div style={{ color: muted, fontSize: "12px" }}>
                  {item.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div
        className="p-3 p-md-4 mb-4"
        style={{
          background: "#171717",
          border: "1px solid #292929",
          borderRadius: "14px",
        }}
      >
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-5">
            <div className="position-relative">
              <Search
                size={17}
                className="position-absolute"
                style={{
                  left: "13px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#888",
                }}
              />

              <input
                type="text"
                className="form-control ps-5"
                placeholder="Search vehicle, dealer, location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{ ...inputStyle, height: "44px", fontSize: "13px" }}
              />
            </div>
          </div>

          <div className="col-12 col-lg-7">
            <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
              {(["ALL", "PENDING", "ACTIVE", "REJECTED"] as StatusFilter[]).map(
                (filter) => {
                  const active = statusFilter === filter;

                  return (
                    <button
                      type="button"
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className="btn"
                      style={{
                        color: active ? "#111" : "#AAAAAA",
                        background: active ? gold : "#202020",
                        border: active ? `1px solid ${gold}` : "1px solid #333",
                        borderRadius: "8px",
                        fontSize: "11px",
                        fontWeight: 700,
                        padding: "9px 13px",
                      }}
                    >
                      {filter === "ALL" ? "All Listings" : formatLabel(filter)}
                    </button>
                  );
                },
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle listings */}
      <div
        className="p-3 p-md-4"
        style={{
          background: "#171717",
          border: "1px solid #292929",
          borderRadius: "14px",
        }}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <div>
            <h5 className="fw-bold text-white mb-1">Submitted Vehicles</h5>
            <p className="mb-0" style={{ color: muted, fontSize: "12px" }}>
              {filteredVehicles.length} listing
              {filteredVehicles.length === 1 ? "" : "s"} found
            </p>
          </div>

          <span style={{ color: "#777", fontSize: "11px" }}>
            Auto-refreshes every 20 seconds
          </span>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border"
              role="status"
              style={{ color: gold, width: "2rem", height: "2rem" }}
            />
            <p className="mt-3 mb-0" style={{ color: muted, fontSize: "13px" }}>
              Loading vehicle listings...
            </p>
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center py-5">
            <CarFront size={42} color="#666" />
            <h6 className="text-white mt-3">No vehicles found</h6>
            <p className="mb-0" style={{ color: muted, fontSize: "13px" }}>
              {vehicles.length === 0
                ? "Vehicle submissions will appear here when dealers add them."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filteredVehicles.map((vehicle) => {
              const primaryPhoto =
                vehicle.photos?.find((photo) => photo.is_primary) ||
                vehicle.photos?.[0];

              const imageUrl = primaryPhoto?.image_url || primaryPhoto?.image;

              const statusStyle = getStatusStyle(vehicle.status);
              const isUpdating = updatingId === vehicle.id;

              return (
                <div
                  key={vehicle.id}
                  className="p-3"
                  style={{
                    background: "#101010",
                    border: "1px solid #303030",
                    borderRadius: "12px",
                  }}
                >
                  <div className="row g-3 align-items-center">
                    {/* Vehicle image */}
                    <div className="col-12 col-sm-4 col-lg-3 col-xl-2">
                      <div
                        className="position-relative overflow-hidden"
                        style={{
                          height: "145px",
                          background: "#202020",
                          borderRadius: "10px",
                        }}
                      >
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={`${vehicle.make} ${vehicle.model}`}
                            className="w-100 h-100"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                            <ImageIcon size={34} color="#666" />
                          </div>
                        )}

                        <span
                          className="position-absolute top-0 start-0 m-2 px-2 py-1"
                          style={{
                            background: "rgba(0,0,0,0.8)",
                            color: lightGold,
                            fontSize: "10px",
                            borderRadius: "5px",
                          }}
                        >
                          #{vehicle.id}
                        </span>
                      </div>
                    </div>

                    {/* Vehicle details */}
                    <div className="col-12 col-sm-8 col-lg-5 col-xl-5">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <h6 className="text-white fw-bold mb-0">
                          {vehicle.make} {vehicle.model}
                        </h6>

                        <span
                          className="px-2 py-1"
                          style={{
                            ...statusStyle,
                            fontSize: "9px",
                            borderRadius: "5px",
                            fontWeight: 700,
                          }}
                        >
                          {formatLabel(vehicle.status)}
                        </span>
                      </div>

                      {vehicle.variant && (
                        <div
                          className="mb-2"
                          style={{ color: muted, fontSize: "12px" }}
                        >
                          {vehicle.variant}
                        </div>
                      )}

                      <div className="d-flex flex-wrap gap-3 mb-2">
                        <span
                          className="d-flex align-items-center gap-1"
                          style={{ color: muted, fontSize: "11px" }}
                        >
                          <CalendarDays size={13} color={gold} />
                          {vehicle.year}
                        </span>

                        <span
                          className="d-flex align-items-center gap-1"
                          style={{ color: muted, fontSize: "11px" }}
                        >
                          <Gauge size={13} color={gold} />
                          {Number(vehicle.mileage_km || 0).toLocaleString()} km
                        </span>

                        <span
                          className="d-flex align-items-center gap-1"
                          style={{ color: muted, fontSize: "11px" }}
                        >
                          <Fuel size={13} color={gold} />
                          {formatLabel(vehicle.fuel_type)}
                        </span>
                      </div>

                      <div className="d-flex flex-wrap gap-3">
                        <span
                          className="d-flex align-items-center gap-1"
                          style={{ color: muted, fontSize: "11px" }}
                        >
                          <Settings2 size={13} color={gold} />
                          {formatLabel(vehicle.transmission)}
                        </span>

                        <span
                          className="d-flex align-items-center gap-1"
                          style={{ color: muted, fontSize: "11px" }}
                        >
                          <MapPin size={13} color={gold} />
                          {[vehicle.town, vehicle.county]
                            .filter(Boolean)
                            .join(", ") || "Location unavailable"}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div
                          className="text-white fw-bold"
                          style={{ color: lightGold, fontSize: "15px" }}
                        >
                          {vehicle.purpose === "RENT"
                            ? `${formatPrice(vehicle.rental_daily_rate)} / day`
                            : formatPrice(vehicle.price)}
                        </div>
                        <small style={{ color: "#777", fontSize: "10px" }}>
                          {formatLabel(vehicle.purpose)} · Submitted{" "}
                          {formatDate(vehicle.created_at)}
                        </small>
                      </div>
                    </div>

                    {/* Dealer details */}
                    <div className="col-12 col-lg-4 col-xl-3">
                      <div
                        className="p-3 h-100"
                        style={{
                          background: "#191919",
                          border: "1px solid #303030",
                          borderRadius: "9px",
                        }}
                      >
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <UserRound size={15} color={gold} />
                          <span
                            style={{
                              color: muted,
                              fontSize: "10px",
                              letterSpacing: "0.5px",
                            }}
                          >
                            DEALER INFORMATION
                          </span>
                        </div>

                        <div
                          className="text-white fw-semibold mb-1"
                          style={{ fontSize: "12px" }}
                        >
                          {vehicle.owner_name || "Dealer"}
                        </div>

                        <div
                          className="text-break"
                          style={{ color: "#888", fontSize: "11px" }}
                        >
                          {vehicle.owner_email || "Email unavailable"}
                        </div>

                        {vehicle.rejection_reason && (
                          <div
                            className="mt-2"
                            style={{ color: "#FF9999", fontSize: "11px" }}
                          >
                            Reason: {vehicle.rejection_reason}
                          </div>
                        )}

                        <button
                          type="button"
                          className="btn btn-sm mt-3 w-100"
                          onClick={() => setSelectedVehicle(vehicle)}
                          style={{
                            background: "rgba(214,174,85,0.1)",
                            color: lightGold,
                            border: "1px solid rgba(214,174,85,0.25)",
                            fontSize: "11px",
                            borderRadius: "7px",
                          }}
                        >
                          <Eye size={14} className="me-1" />
                          View Details
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="col-12 col-xl-2">
                      <div className="d-flex flex-wrap flex-xl-column gap-2">
                        {vehicle.status !== "ACTIVE" && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              updateVehicleStatus(vehicle, "ACTIVE")
                            }
                            className="btn flex-grow-1"
                            style={{
                              ...actionButtonStyle,
                              background: "rgba(55,180,105,0.13)",
                              color: "#75D6A0",
                              border: "1px solid rgba(55,180,105,0.3)",
                              padding: "9px 10px",
                            }}
                          >
                            <Check size={14} className="me-1" />
                            {isUpdating ? "Updating..." : "Approve"}
                          </button>
                        )}

                        {vehicle.status !== "REJECTED" && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => {
                              setRejectingVehicle(vehicle);
                              setRejectionReason("");
                              setError("");
                            }}
                            className="btn flex-grow-1"
                            style={{
                              ...actionButtonStyle,
                              background: "rgba(220,70,70,0.1)",
                              color: "#FF8585",
                              border: "1px solid rgba(220,70,70,0.25)",
                              padding: "9px 10px",
                            }}
                          >
                            <X size={14} className="me-1" />
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vehicle details modal */}
      {selectedVehicle && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 3000,
            background: "rgba(0,0,0,0.82)",
          }}
          onClick={() => setSelectedVehicle(null)}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "650px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "15px",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="text-white fw-bold mb-0">Vehicle Details</h5>

              <button
                type="button"
                className="btn p-1"
                onClick={() => setSelectedVehicle(null)}
                style={{ color: "#FFFFFF" }}
              >
                <X size={21} />
              </button>
            </div>

            {selectedVehicle.photos?.length ? (
              <div className="d-flex gap-2 overflow-auto mb-3">
                {selectedVehicle.photos.map((photo) => {
                  const src = photo.image_url || photo.image;

                  return src ? (
                    <img
                      key={photo.id}
                      src={src}
                      alt={photo.caption || "Vehicle"}
                      style={{
                        width: "150px",
                        height: "105px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        flexShrink: 0,
                      }}
                    />
                  ) : null;
                })}
              </div>
            ) : (
              <div
                className="d-flex align-items-center justify-content-center mb-3"
                style={{
                  height: "110px",
                  background: "#222",
                  borderRadius: "8px",
                  color: muted,
                }}
              >
                No vehicle photos uploaded
              </div>
            )}

            <h5 className="fw-bold mb-1" style={{ color: lightGold }}>
              {selectedVehicle.make} {selectedVehicle.model}
            </h5>

            <p style={{ color: muted, fontSize: "12px" }}>
              {selectedVehicle.variant || "No variant specified"} · Listing #
              {selectedVehicle.id}
            </p>

            <div className="row g-3 mb-3">
              {[
                ["Year", selectedVehicle.year],
                ["Condition", formatLabel(selectedVehicle.condition)],
                ["Body Type", formatLabel(selectedVehicle.body_type)],
                ["Transmission", formatLabel(selectedVehicle.transmission)],
                ["Fuel", formatLabel(selectedVehicle.fuel_type)],
                [
                  "Engine",
                  selectedVehicle.engine_capacity_cc
                    ? `${selectedVehicle.engine_capacity_cc} CC`
                    : "Not specified",
                ],
                [
                  "Mileage",
                  `${Number(selectedVehicle.mileage_km || 0).toLocaleString()} km`,
                ],
                ["Color", selectedVehicle.color || "Not specified"],
                ["Purpose", formatLabel(selectedVehicle.purpose)],
                [
                  "Price",
                  selectedVehicle.purpose === "RENT"
                    ? `${formatPrice(selectedVehicle.rental_daily_rate)} / day`
                    : formatPrice(selectedVehicle.price),
                ],
                [
                  "Location",
                  [selectedVehicle.town, selectedVehicle.county]
                    .filter(Boolean)
                    .join(", ") || "Not specified",
                ],
                ["Submitted", formatDate(selectedVehicle.created_at)],
              ].map(([label, value]) => (
                <div className="col-6" key={String(label)}>
                  <small
                    className="d-block mb-1"
                    style={{ color: "#888", fontSize: "10px" }}
                  >
                    {label}
                  </small>
                  <span className="text-white" style={{ fontSize: "12px" }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div
              className="p-3 mb-3"
              style={{
                background: "#101010",
                borderRadius: "9px",
                border: "1px solid #303030",
              }}
            >
              <small className="d-block mb-2" style={{ color: gold }}>
                DESCRIPTION
              </small>
              <p
                className="mb-0"
                style={{ color: "#CCCCCC", fontSize: "12px", lineHeight: 1.7 }}
              >
                {selectedVehicle.description || "No description provided."}
              </p>
            </div>

            <div className="d-flex gap-2">
              {selectedVehicle.status !== "ACTIVE" && (
                <button
                  type="button"
                  disabled={updatingId === selectedVehicle.id}
                  className="btn flex-grow-1"
                  onClick={() => updateVehicleStatus(selectedVehicle, "ACTIVE")}
                  style={{
                    background: "rgba(55,180,105,0.13)",
                    color: "#75D6A0",
                    border: "1px solid rgba(55,180,105,0.3)",
                    borderRadius: "8px",
                  }}
                >
                  Approve Listing
                </button>
              )}

              <button
                type="button"
                className="btn flex-grow-1"
                onClick={() => setSelectedVehicle(null)}
                style={{
                  background: "#252525",
                  color: "#FFFFFF",
                  border: "1px solid #383838",
                  borderRadius: "8px",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection reason modal */}
      {rejectingVehicle && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 3100,
            background: "rgba(0,0,0,0.82)",
          }}
          onClick={() => setRejectingVehicle(null)}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "460px",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "14px",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="text-white fw-bold mb-0">
                Reject Vehicle Listing
              </h5>

              <button
                type="button"
                className="btn p-1"
                onClick={() => setRejectingVehicle(null)}
                style={{ color: "#FFFFFF" }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ color: muted, fontSize: "13px" }}>
              You are rejecting{" "}
              <strong className="text-white">
                {rejectingVehicle.make} {rejectingVehicle.model}
              </strong>
              . Provide a reason that the dealer can use to correct the listing.
            </p>

            <textarea
              className="form-control mb-3"
              rows={4}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Enter the reason for rejection..."
              style={{
                ...inputStyle,
                resize: "vertical",
                fontSize: "13px",
              }}
            />

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn flex-grow-1"
                onClick={() => setRejectingVehicle(null)}
                style={{
                  background: "#252525",
                  color: "#FFFFFF",
                  border: "1px solid #383838",
                  borderRadius: "8px",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  !rejectionReason.trim() || updatingId === rejectingVehicle.id
                }
                className="btn flex-grow-1"
                onClick={handleReject}
                style={{
                  background: "#A83E3E",
                  color: "#FFFFFF",
                  border: "1px solid #C05252",
                  borderRadius: "8px",
                  opacity: !rejectionReason.trim() ? 0.5 : 1,
                }}
              >
                {updatingId === rejectingVehicle.id
                  ? "Rejecting..."
                  : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .spin-animation {
          animation: carz-spin 1s linear infinite;
        }

        @keyframes carz-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        input::placeholder,
        textarea::placeholder {
          color: #777 !important;
        }
      `}</style>
    </div>
  );
}

export default AdminVehicles;
