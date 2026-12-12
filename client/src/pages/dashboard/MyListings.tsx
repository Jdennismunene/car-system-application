
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  CarFront,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";

import { useListings } from "../../context/ListingsContext";
import type { ListingStatus } from "../../context/ListingsContext";

const gold = "#D6AE55";

type ListingFilter = "All" | ListingStatus;

function MyListings() {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);

  // Shared listings data
  const { listings, deleteListing } = useListings();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<ListingFilter>("All");

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".listings-heading", {
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".listing-stat", {
        opacity: 0,
        y: 20,
        stagger: 0.12,
        duration: 0.6,
        delay: 0.1,
      });

      gsap.from(".listing-card", {
        opacity: 0,
        y: 25,
        stagger: 0.12,
        duration: 0.6,
        delay: 0.2,
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  // Listing statistics
  const counts = {
    All: listings.length,
    Active: listings.filter((item) => item.status === "Active").length,
    Pending: listings.filter((item) => item.status === "Pending").length,
    Rejected: listings.filter((item) => item.status === "Rejected").length,
  };

  // Search and filter
  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        `${listing.name} ${listing.location} ${listing.category} ${listing.make} ${listing.model}`
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        activeFilter === "All" || listing.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [listings, search, activeFilter]);

  const formatPrice = (price: number) =>
    `KES ${price.toLocaleString("en-KE")}`;

  const formatMileage = (mileage: number) =>
    `${mileage.toLocaleString("en-KE")} km`;

  const statusStyle = (status: ListingStatus) => {
    if (status === "Active") {
      return {
        color: "#79D69A",
        background: "rgba(60,180,100,0.12)",
        icon: CheckCircle2,
      };
    }

    if (status === "Pending") {
      return {
        color: gold,
        background: "rgba(214,174,85,0.12)",
        icon: Clock3,
      };
    }

    return {
      color: "#F08080",
      background: "rgba(240,100,100,0.12)",
      icon: AlertCircle,
    };
  };

  const handleDeleteListing = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this listing?",
    );

    if (confirmed) {
      deleteListing(id);
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "#111",
    color: "#eee",
    border: "1px solid rgba(214,174,85,0.2)",
    borderRadius: "9px",
    fontSize: "13px",
    padding: "12px",
  };

  const goToAddVehicle = () => {
    navigate("/dashboard/add-vehicle");
  };

  const goToEditVehicle = (id: number) => {
    navigate(`/dashboard/edit-vehicle/${id}`);
  };

  const goToVehicleDetails = (id: number) => {
    navigate(`/dashboard/vehicles/${id}`);
  };

  return (
    <div ref={pageRef} className="container-fluid px-0">
      {/* PAGE HEADING */}
      <section className="listings-heading mb-4">
        <p
          className="text-uppercase mb-2"
          style={{
            color: gold,
            letterSpacing: "3px",
            fontSize: "11px",
            fontWeight: 700,
          }}
        >
          SELL WITH CARZ
        </p>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2
              className="fw-bold mb-2"
              style={{
                color: "#F5F5F5",
                fontSize: "clamp(25px, 3vw, 34px)",
              }}
            >
              My Listings
            </h2>

            <p className="mb-0" style={{ color: "#888", fontSize: "14px" }}>
              Manage and monitor all your listed vehicles.
            </p>
          </div>

          <button
            type="button"
            onClick={goToAddVehicle}
            className="btn d-flex align-items-center gap-2 px-4 py-3"
            style={{
              background: "linear-gradient(135deg, #F2D58A, #B88932)",
              color: "#111",
              fontWeight: 700,
              fontSize: "13px",
              borderRadius: "9px",
              border: "none",
            }}
          >
            <Plus size={18} />
            Add New Listing
          </button>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="row g-3 mb-4">
        {[
          { title: "Total Listings", value: counts.All, icon: CarFront },
          { title: "Active Listings", value: counts.Active, icon: CheckCircle2 },
          { title: "Pending Review", value: counts.Pending, icon: Clock3 },
          { title: "Rejected Listings", value: counts.Rejected, icon: AlertCircle },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-6 col-xl-3" key={stat.title}>
              <div
                className="listing-stat p-3 p-md-4 h-100"
                style={{
                  background: "linear-gradient(145deg, #191919, #101010)",
                  border: "1px solid rgba(214,174,85,0.14)",
                  borderRadius: "13px",
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span style={{ color: "#999", fontSize: "12px" }}>
                    {stat.title}
                  </span>

                  <Icon size={19} color={gold} />
                </div>

                <h3 className="fw-bold mb-0" style={{ color: "#F5F5F5" }}>
                  {stat.value.toString().padStart(2, "0")}
                </h3>
              </div>
            </div>
          );
        })}
      </section>

      {/* LISTINGS CONTENT */}
      <section
        className="p-3 p-md-4"
        style={{
          background: "#111",
          border: "1px solid rgba(214,174,85,0.13)",
          borderRadius: "14px",
        }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1" style={{ color: "#eee" }}>
              Your Vehicles
            </h5>

            <p className="mb-0" style={{ color: "#777", fontSize: "12px" }}>
              Review and manage your marketplace listings.
            </p>
          </div>

          <div
            className="position-relative"
            style={{ minWidth: "220px", maxWidth: "100%" }}
          >
            <Search
              size={16}
              className="position-absolute"
              style={{
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#888",
              }}
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your listings..."
              aria-label="Search your listings"
              className="form-control"
              style={{
                ...inputStyle,
                paddingLeft: "37px",
              }}
            />
          </div>
        </div>

        {/* STATUS FILTERS */}
        <div className="d-flex flex-wrap gap-2 mb-4">
          {(["All", "Active", "Pending", "Rejected"] as ListingFilter[]).map(
            (filter) => (
              <button
                type="button"
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className="btn btn-sm px-3 py-2"
                style={{
                  background:
                    activeFilter === filter
                      ? "rgba(214,174,85,0.16)"
                      : "#191919",
                  border:
                    activeFilter === filter
                      ? `1px solid ${gold}`
                      : "1px solid rgba(255,255,255,0.08)",
                  color: activeFilter === filter ? gold : "#999",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              >
                {filter} ({counts[filter]})
              </button>
            ),
          )}
        </div>

        {/* VEHICLE CARDS */}
        {filteredListings.length > 0 ? (
          <div className="row g-3">
            {filteredListings.map((listing) => {
              const status = statusStyle(listing.status);
              const StatusIcon = status.icon;

              return (
                <div className="col-12 col-xl-6" key={listing.id}>
                  <article
                    className="listing-card h-100 overflow-hidden"
                    style={{
                      background: "#181818",
                      border: "1px solid rgba(214,174,85,0.12)",
                      borderRadius: "12px",
                    }}
                  >
                    <div className="row g-0 h-100">
                      <div className="col-12 col-sm-5 position-relative">
                        <img
                          src={listing.image}
                          alt={listing.name}
                          className="w-100 h-100"
                          loading="lazy"
                          style={{
                            minHeight: "220px",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      <div className="col-12 col-sm-7 p-3">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <span
                            className="d-inline-flex align-items-center gap-1 px-2 py-1"
                            style={{
                              color: status.color,
                              background: status.background,
                              borderRadius: "6px",
                              fontSize: "10px",
                            }}
                          >
                            <StatusIcon size={12} />
                            {listing.status}
                          </span>

                          <span style={{ color: "#777", fontSize: "10px" }}>
                            #{listing.id.toString().slice(-5)}
                          </span>
                        </div>

                        <h6 className="fw-bold mb-1" style={{ color: "#eee" }}>
                          {listing.name}
                        </h6>

                        <p style={{ color: "#888", fontSize: "11px" }}>
                          {listing.year} · {listing.category} ·{" "}
                          {formatMileage(listing.mileage)}
                        </p>

                        <h5 className="fw-bold mb-3" style={{ color: gold }}>
                          {formatPrice(listing.price)}
                        </h5>

                        <div
                          className="d-flex flex-wrap gap-3 mb-3"
                          style={{ color: "#888", fontSize: "11px" }}
                        >
                          <span className="d-flex align-items-center gap-1">
                            <MapPin size={13} color={gold} />
                            {listing.location}
                          </span>

                          <span className="d-flex align-items-center gap-1">
                            <CalendarDays size={13} color={gold} />
                            {listing.date}
                          </span>
                        </div>

                        {listing.status === "Rejected" && (
                          <p
                            className="mb-3"
                            style={{ color: "#F08080", fontSize: "11px" }}
                          >
                            This listing needs attention before it can be
                            published.
                          </p>
                        )}

                        <div
                          className="d-flex align-items-center gap-2 pt-3"
                          style={{
                            borderTop: "1px solid rgba(255,255,255,0.07)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => goToVehicleDetails(listing.id)}
                            className="btn btn-sm d-flex align-items-center gap-1"
                            style={{
                              background: "rgba(214,174,85,0.12)",
                              color: gold,
                              border: "1px solid rgba(214,174,85,0.2)",
                              fontSize: "11px",
                            }}
                          >
                            <Eye size={13} /> View
                          </button>

                          <button
                            type="button"
                            onClick={() => goToEditVehicle(listing.id)}
                            className="btn btn-sm d-flex align-items-center gap-1"
                            style={{
                              background: "#222",
                              color: "#ccc",
                              border: "1px solid #333",
                              fontSize: "11px",
                            }}
                          >
                            <Pencil size={13} /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteListing(listing.id)}
                            className="btn btn-sm ms-auto"
                            aria-label={`Delete ${listing.name}`}
                            style={{
                              background: "rgba(240,100,100,0.1)",
                              color: "#F08080",
                              border: "1px solid rgba(240,100,100,0.2)",
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <CarFront size={40} color={gold} className="mb-3" />

            <h5 style={{ color: "#eee" }}>No listings found</h5>

            <p style={{ color: "#888", fontSize: "13px" }}>
              Try another search or add a new vehicle listing.
            </p>

            <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="btn btn-sm"
                style={{
                  background: "#222",
                  color: "#DDD",
                  border: "1px solid #444",
                }}
              >
                Clear Search
              </button>

              <button
                type="button"
                onClick={goToAddVehicle}
                className="btn btn-sm d-inline-flex align-items-center justify-content-center gap-2"
                style={{
                  background: gold,
                  color: "#111",
                  fontWeight: 600,
                }}
              >
                <Plus size={15} />
                Add Vehicle
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default MyListings;
