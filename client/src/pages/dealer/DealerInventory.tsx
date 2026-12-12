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
} from "lucide-react";
import gsap from "gsap";

type VehicleStatus = "Active" | "Pending" | "Rejected" | "Sold";

interface DealerVehicle {
  id: number;
  name: string;
  brand: string;
  year: number;
  price: number;
  location: string;
  mileage: string;
  fuel: string;
  transmission: string;
  status: VehicleStatus;
  views: number;
  inquiries: number;
  dateAdded: string;
  image: string;
}

const initialVehicles: DealerVehicle[] = [
  {
    id: 1,
    name: "Land Cruiser Prado TX",
    brand: "Toyota",
    year: 2022,
    price: 8500000,
    location: "Nairobi, Kenya",
    mileage: "28,000 km",
    fuel: "Diesel",
    transmission: "Automatic",
    status: "Active",
    views: 342,
    inquiries: 18,
    dateAdded: "2026-12-02",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=500",
  },
  {
    id: 2,
    name: "C200 AMG Line",
    brand: "Mercedes-Benz",
    year: 2021,
    price: 5800000,
    location: "Mombasa, Kenya",
    mileage: "35,000 km",
    fuel: "Petrol",
    transmission: "Automatic",
    status: "Pending",
    views: 186,
    inquiries: 9,
    dateAdded: "2026-12-05",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=500",
  },
  {
    id: 3,
    name: "X5 xDrive40i",
    brand: "BMW",
    year: 2023,
    price: 12000000,
    location: "Nairobi, Kenya",
    mileage: "12,000 km",
    fuel: "Petrol",
    transmission: "Automatic",
    status: "Active",
    views: 529,
    inquiries: 27,
    dateAdded: "2026-12-04",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500",
  },
  {
    id: 4,
    name: "CX-5 Touring",
    brand: "Mazda",
    year: 2020,
    price: 3900000,
    location: "Kisumu, Kenya",
    mileage: "48,000 km",
    fuel: "Petrol",
    transmission: "Automatic",
    status: "Rejected",
    views: 94,
    inquiries: 2,
    dateAdded: "2026-11-28",
    image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=500",
  },
  {
    id: 5,
    name: "Harrier Premium",
    brand: "Toyota",
    year: 2021,
    price: 4200000,
    location: "Nakuru, Kenya",
    mileage: "41,000 km",
    fuel: "Petrol",
    transmission: "Automatic",
    status: "Sold",
    views: 418,
    inquiries: 21,
    dateAdded: "2026-11-20",
    image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=500",
  },
  {
    id: 6,
    name: "Golf GTI",
    brand: "Volkswagen",
    year: 2022,
    price: 4500000,
    location: "Eldoret, Kenya",
    mileage: "22,000 km",
    fuel: "Petrol",
    transmission: "Automatic",
    status: "Active",
    views: 276,
    inquiries: 13,
    dateAdded: "2026-12-07",
    image: "https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=500",
  },
];

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999";

const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

function DealerInventory() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [vehicles, setVehicles] = useState<DealerVehicle[]>(initialVehicles);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedVehicle, setSelectedVehicle] = useState<DealerVehicle | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<DealerVehicle | null>(null);

  useEffect(() => {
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
        delay: 0.25,
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const searchText =
        `${vehicle.name} ${vehicle.brand} ${vehicle.location}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || vehicle.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
        );
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime()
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
    [vehicles],
  );

  const deleteVehicle = () => {
    if (!deleteTarget) return;

    setVehicles((current) =>
      current.filter((vehicle) => vehicle.id !== deleteTarget.id),
    );

    setDeleteTarget(null);
    setSelectedVehicle(null);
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
            Manage, monitor, and organize all your vehicle listings.
          </p>
        </div>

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
            value: vehicles
              .reduce((total, vehicle) => total + vehicle.views, 0)
              .toLocaleString(),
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
      <div className="inventory-table-panel p-3 p-lg-4" style={panelStyle}>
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
                  color: statusFilter === status ? lightGold : "#aaa",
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
            ),
          )}
        </div>

        {/* Vehicle table */}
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

                        <div>
                          <div className="fw-semibold small text-nowrap">
                            {vehicle.brand} {vehicle.name}
                          </div>

                          <div className="small mt-1" style={{ color: muted }}>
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
                      {formatPrice(vehicle.price)}
                    </td>

                    <td
                      className="small text-nowrap"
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
                      <div className="small d-flex align-items-center gap-2 mb-1">
                        <Eye size={14} color={gold} />
                        <span>{vehicle.views} views</span>
                      </div>

                      <div className="small" style={{ color: muted }}>
                        {vehicle.inquiries} inquiries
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

                        <button
                          type="button"
                          title="Edit vehicle"
                          onClick={() => setSelectedVehicle(vehicle)}
                          className="btn btn-sm"
                          style={{
                            background: "#242424",
                            color: "#ddd",
                            border: "1px solid #383838",
                          }}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          title="Delete vehicle"
                          onClick={() => setDeleteTarget(vehicle)}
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

        {filteredVehicles.length === 0 && (
          <div className="text-center py-5">
            <CarFront size={42} color={gold} className="mb-3" />

            <h6 className="fw-bold">No vehicles found</h6>

            <p className="small mb-0" style={{ color: muted }}>
              Try changing your search or status filter.
            </p>
          </div>
        )}
      </div>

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

            <h5 className="fw-bold">
              {selectedVehicle.brand} {selectedVehicle.name}
            </h5>

            <h4 className="fw-bold mb-3" style={{ color: lightGold }}>
              {formatPrice(selectedVehicle.price)}
            </h4>

            <div className="row g-3 mb-3">
              {[
                ["Year", selectedVehicle.year],
                ["Mileage", selectedVehicle.mileage],
                ["Fuel", selectedVehicle.fuel],
                ["Transmission", selectedVehicle.transmission],
                ["Location", selectedVehicle.location],
                ["Date Added", selectedVehicle.dateAdded],
              ].map(([label, value]) => (
                <div className="col-6" key={label}>
                  <div className="small" style={{ color: muted }}>
                    {label}
                  </div>
                  <div className="small fw-semibold">{value}</div>
                </div>
              ))}
            </div>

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

              <button
                type="button"
                className="btn flex-grow-1 fw-semibold"
                onClick={() => {
                  setSelectedVehicle(null);
                }}
                style={{
                  background: gold,
                  color: "#111",
                }}
              >
                <Pencil size={15} className="me-2" />
                Edit Listing
              </button>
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
          onClick={() => setDeleteTarget(null)}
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

            <p className="small mb-4" style={{ color: muted }}>
              Are you sure you want to delete{" "}
              <strong className="text-white">
                {deleteTarget.brand} {deleteTarget.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="d-flex gap-2">
              <button
                type="button"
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
                className="btn flex-grow-1 fw-semibold"
                onClick={deleteVehicle}
                style={{
                  background: "#D9534F",
                  color: "#fff",
                }}
              >
                Delete Vehicle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerInventory;
