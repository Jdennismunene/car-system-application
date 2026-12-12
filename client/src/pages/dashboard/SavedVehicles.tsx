import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Heart,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  Eye,
  Trash2,
  ArrowRight,
  CarFront,
  SlidersHorizontal,
  X,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import gsap from "gsap";

import { vehicles, LISTING_VEHICLE_ID_OFFSET } from "./ExploreVehicles";

import { useListings } from "../../context/ListingsContext";
import { useSavedVehicles } from "../../context/SavedVehiclesContext";

interface SavedVehicle {
  id: number;
  name: string;
  brand: string;
  year: number;
  category: string;
  condition: string;
  price: number;
  mileage: string;
  fuel: string;
  transmission: string;
  location: string;
  image: string;
  description: string;
}

const demoDescriptions: Record<number, string> = {
  1: "A premium SUV offering excellent comfort, reliability and off-road capability. Ideal for family travel and long-distance driving.",
  2: "A stylish and sporty sedan combining impressive performance, modern technology and premium interior comfort.",
  3: "A refined luxury sedan with sophisticated styling, advanced features and a comfortable driving experience.",
  4: "A practical and elegant crossover with a comfortable cabin, responsive handling and excellent everyday usability.",
  5: "A performance-focused hatchback with sporty styling, impressive acceleration and practical everyday functionality.",
  6: "A premium crossover featuring a sleek exterior, comfortable interior and a smooth driving experience.",
};

const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

function SavedVehicles() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const { listings } = useListings();
  const { savedIds, removeSaved } = useSavedVehicles();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedVehicle, setSelectedVehicle] = useState<SavedVehicle | null>(
    null,
  );

  const categories = ["All", "SUV", "Sedan", "Hatchback"];

  // Combine marketplace vehicles with active seller listings.
  const marketplaceVehicles = useMemo<SavedVehicle[]>(() => {
    const demoVehicles: SavedVehicle[] = vehicles.map((vehicle) => ({
      ...vehicle,
      mileage: `${vehicle.mileage.toLocaleString("en-KE")} km`,
      description:
        demoDescriptions[vehicle.id] ||
        `${vehicle.name} offers a comfortable and reliable driving experience.`,
    }));

    const sellerVehicles: SavedVehicle[] = listings
      .filter((listing) => listing.status === "Active")
      .map((listing) => ({
        id: LISTING_VEHICLE_ID_OFFSET + listing.id,
        name: listing.name,
        brand: listing.make,
        year: listing.year,
        category: listing.category,
        price: listing.price,
        mileage: `${listing.mileage.toLocaleString("en-KE")} km`,
        fuel: listing.fuel,
        transmission: listing.transmission,
        location: listing.location,
        condition: listing.condition,
        image: listing.images?.[0] || listing.image || "",
        description:
          listing.description ||
          `${listing.name} is available from a registered CaRz marketplace seller.`,
      }));

    return [...demoVehicles, ...sellerVehicles];
  }, [listings]);

  // Resolve saved IDs into their actual marketplace vehicle details.
  const savedVehicles = useMemo(() => {
    const marketplaceMap = new Map(
      marketplaceVehicles.map((vehicle) => [vehicle.id, vehicle]),
    );

    return savedIds
      .map((id) => marketplaceMap.get(id))
      .filter((vehicle): vehicle is SavedVehicle => vehicle !== undefined);
  }, [savedIds, marketplaceVehicles]);

  useEffect(() => {
    if (!pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".saved-header", {
        y: 25,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });

      gsap.from(".saved-stat", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });

      gsap.from(".saved-card", {
        y: 35,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.25,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [savedVehicles.length]);

  const filteredVehicles = useMemo(() => {
    return savedVehicles.filter((vehicle) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        vehicle.name.toLowerCase().includes(search) ||
        vehicle.brand.toLowerCase().includes(search) ||
        vehicle.location.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "All" || vehicle.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [savedVehicles, searchTerm, selectedCategory]);

  const removeSavedVehicle = (id: number) => {
    const vehicle = savedVehicles.find((item) => item.id === id);

    if (!vehicle) return;

    const confirmed = window.confirm(
      `Remove ${vehicle.name} from your saved vehicles?`,
    );

    if (confirmed) {
      removeSaved(id);

      if (selectedVehicle?.id === id) {
        setSelectedVehicle(null);
      }
    }
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 px-xl-5 py-4"
      style={{
        background: "#080808",
        minHeight: "100vh",
        color: "#F5F5F5",
      }}
    >
      {/* PAGE HEADER */}
      <div className="saved-header mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <div
              className="d-flex align-items-center gap-2 mb-2"
              style={{ color: "#D6AE55" }}
            >
              <Heart size={17} fill="#D6AE55" />

              <span
                className="text-uppercase fw-semibold"
                style={{ fontSize: "11px", letterSpacing: "2px" }}
              >
                Your Collection
              </span>
            </div>

            <h2
              className="fw-bold mb-2"
              style={{ fontSize: "clamp(25px, 3vw, 34px)" }}
            >
              Saved Vehicles
            </h2>

            <p className="mb-0" style={{ color: "#999", fontSize: "14px" }}>
              Keep track of the vehicles you're interested in.
            </p>
          </div>

          <Link
            to="/dashboard/vehicles"
            className="btn rounded-3 d-flex align-items-center justify-content-center gap-2 px-4 py-3 fw-semibold"
            style={{
              background: "linear-gradient(135deg, #D6AE55, #B88932)",
              color: "#080808",
              border: "none",
              fontSize: "13px",
            }}
          >
            <CarFront size={17} />
            Explore Vehicles
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="saved-stat p-3 p-md-4 rounded-4 h-100"
            style={{
              background: "#151515",
              border: "1px solid rgba(214,174,85,0.2)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Total Saved Vehicles
                </p>
                <h3 className="fw-bold mb-0">{savedVehicles.length}</h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{
                  background: "rgba(214,174,85,0.12)",
                  color: "#D6AE55",
                }}
              >
                <Heart size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="saved-stat p-3 p-md-4 rounded-4 h-100"
            style={{
              background: "#151515",
              border: "1px solid rgba(214,174,85,0.2)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Available Categories
                </p>
                <h3 className="fw-bold mb-0">
                  {
                    new Set(savedVehicles.map((vehicle) => vehicle.category))
                      .size
                  }
                </h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{
                  background: "rgba(214,174,85,0.12)",
                  color: "#D6AE55",
                }}
              >
                <SlidersHorizontal size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div
            className="saved-stat p-3 p-md-4 rounded-4 h-100"
            style={{
              background: "#151515",
              border: "1px solid rgba(214,174,85,0.2)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="mb-2" style={{ color: "#999", fontSize: "13px" }}>
                  Showing Results
                </p>
                <h3 className="fw-bold mb-0">{filteredVehicles.length}</h3>
              </div>

              <div
                className="rounded-3 p-3"
                style={{
                  background: "rgba(214,174,85,0.12)",
                  color: "#D6AE55",
                }}
              >
                <CarFront size={23} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div
        className="p-3 p-md-4 rounded-4 mb-4"
        style={{
          background: "#151515",
          border: "1px solid #292929",
        }}
      >
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="position-relative">
              <Search
                size={18}
                className="position-absolute top-50 translate-middle-y"
                style={{ left: "15px", color: "#999" }}
              />

              <input
                type="text"
                className="form-control rounded-3 ps-5 py-3"
                placeholder="Search by vehicle, brand or location..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                style={{
                  background: "#202020",
                  border: "1px solid #333",
                  color: "#F5F5F5",
                  fontSize: "13px",
                  boxShadow: "none",
                }}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="btn position-absolute top-50 translate-middle-y p-0"
                  style={{ right: "15px", color: "#999" }}
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="d-flex flex-wrap align-items-center gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className="btn rounded-3 px-3 py-2"
                  style={{
                    background:
                      selectedCategory === category ? "#D6AE55" : "#202020",
                    color: selectedCategory === category ? "#080808" : "#AAA",
                    border:
                      selectedCategory === category
                        ? "1px solid #D6AE55"
                        : "1px solid #333",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <span style={{ color: "#888", fontSize: "12px" }}>
            Showing {filteredVehicles.length} of {savedVehicles.length} saved
            vehicles
          </span>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
            }}
            style={{ color: "#D6AE55", fontSize: "12px" }}
          >
            <SlidersHorizontal size={14} />
            Clear filters
          </button>
        </div>
      </div>

      {/* VEHICLE CARDS */}
      {filteredVehicles.length > 0 ? (
        <div className="row g-4">
          {filteredVehicles.map((vehicle) => (
            <div
              className="col-12 col-md-6 col-xl-4 saved-card"
              key={vehicle.id}
            >
              <div
                className="h-100 rounded-4 overflow-hidden"
                style={{
                  background: "#151515",
                  border: "1px solid #292929",
                  transition: "border-color 0.3s ease, transform 0.3s ease",
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.borderColor = "#B88932";
                  event.currentTarget.style.transform = "translateY(-5px)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.borderColor = "#292929";
                  event.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {/* VEHICLE IMAGE */}
                <div
                  className="position-relative overflow-hidden"
                  style={{ height: "220px" }}
                >
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-100 h-100"
                    style={{ objectFit: "cover" }}
                  />

                  <div
                    className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill"
                    style={{
                      background: "rgba(8,8,8,0.85)",
                      color: "#D6AE55",
                      fontSize: "11px",
                      fontWeight: 600,
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {vehicle.condition}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeSavedVehicle(vehicle.id)}
                    className="btn rounded-circle position-absolute top-0 end-0 m-3 d-flex align-items-center justify-content-center"
                    title="Remove from saved vehicles"
                    aria-label={`Remove ${vehicle.name} from saved vehicles`}
                    style={{
                      width: "38px",
                      height: "38px",
                      background: "rgba(8,8,8,0.85)",
                      color: "#D6AE55",
                      border: "1px solid rgba(214,174,85,0.3)",
                    }}
                  >
                    <Heart size={18} fill="#D6AE55" />
                  </button>

                  <div
                    className="position-absolute bottom-0 start-0 end-0 p-3"
                    style={{
                      background:
                        "linear-gradient(transparent, rgba(0,0,0,0.8))",
                    }}
                  >
                    <span
                      className="badge rounded-pill px-3 py-2"
                      style={{
                        background: "rgba(214,174,85,0.95)",
                        color: "#080808",
                        fontSize: "10px",
                      }}
                    >
                      {vehicle.category}
                    </span>
                  </div>
                </div>

                {/* VEHICLE DETAILS */}
                <div className="p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <p
                        className="mb-1 text-uppercase"
                        style={{
                          color: "#D6AE55",
                          fontSize: "10px",
                          letterSpacing: "1.5px",
                          fontWeight: 700,
                        }}
                      >
                        {vehicle.brand} • {vehicle.year}
                      </p>

                      <h5 className="fw-bold mb-0" style={{ fontSize: "16px" }}>
                        {vehicle.name}
                      </h5>
                    </div>
                  </div>

                  <h5
                    className="fw-bold my-3"
                    style={{ color: "#D6AE55", fontSize: "19px" }}
                  >
                    {formatPrice(vehicle.price)}
                  </h5>

                  <div
                    className="row g-2 py-3 my-3"
                    style={{
                      borderTop: "1px solid #292929",
                      borderBottom: "1px solid #292929",
                    }}
                  >
                    <div className="col-6">
                      <div className="d-flex align-items-center gap-2">
                        <Gauge size={15} color="#D6AE55" />
                        <span style={{ color: "#AAA", fontSize: "11px" }}>
                          {vehicle.mileage}
                        </span>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="d-flex align-items-center gap-2">
                        <Fuel size={15} color="#D6AE55" />
                        <span style={{ color: "#AAA", fontSize: "11px" }}>
                          {vehicle.fuel}
                        </span>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="d-flex align-items-center gap-2">
                        <Settings2 size={15} color="#D6AE55" />
                        <span style={{ color: "#AAA", fontSize: "11px" }}>
                          {vehicle.transmission}
                        </span>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="d-flex align-items-center gap-2">
                        <MapPin size={15} color="#D6AE55" />
                        <span
                          className="text-truncate"
                          style={{ color: "#AAA", fontSize: "11px" }}
                        >
                          {vehicle.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedVehicle(vehicle)}
                      className="btn flex-grow-1 rounded-3 py-2 d-flex align-items-center justify-content-center gap-2"
                      style={{
                        background: "linear-gradient(135deg, #D6AE55, #B88932)",
                        color: "#080808",
                        border: "none",
                        fontSize: "12px",
                        fontWeight: 700,
                      }}
                    >
                      <Eye size={15} />
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => removeSavedVehicle(vehicle.id)}
                      className="btn rounded-3 px-3"
                      title="Remove vehicle"
                      aria-label={`Remove ${vehicle.name}`}
                      style={{
                        background: "#252525",
                        color: "#D6AE55",
                        border: "1px solid #383838",
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* EMPTY STATE */
        <div
          className="rounded-4 text-center py-5 px-3"
          style={{
            background: "#151515",
            border: "1px dashed #444",
          }}
        >
          <div
            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
            style={{
              width: "85px",
              height: "85px",
              background: "rgba(214,174,85,0.1)",
              color: "#D6AE55",
            }}
          >
            <Heart size={36} />
          </div>

          <h4 className="fw-bold mb-2">
            {savedVehicles.length === 0
              ? "Your collection is empty"
              : "No vehicles found"}
          </h4>

          <p
            className="mx-auto mb-4"
            style={{
              color: "#999",
              maxWidth: "420px",
              fontSize: "14px",
              lineHeight: 1.7,
            }}
          >
            {savedVehicles.length === 0
              ? "You haven't saved any vehicles yet. Explore our marketplace and save the cars you love."
              : "We couldn't find any saved vehicles matching your search. Try changing your search or filters."}
          </p>

          <Link
            to="/dashboard/vehicles"
            className="btn rounded-3 px-4 py-3 d-inline-flex align-items-center gap-2 fw-semibold"
            style={{
              background: "linear-gradient(135deg, #D6AE55, #B88932)",
              color: "#080808",
              border: "none",
              fontSize: "13px",
            }}
          >
            Explore Vehicles
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* VEHICLE DETAILS MODAL */}
      {selectedVehicle && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 1100,
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(8px)",
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedVehicle(null);
            }
          }}
        >
          <div
            className="w-100 rounded-4 overflow-hidden"
            style={{
              maxWidth: "650px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              boxShadow: "0 20px 80px rgba(0,0,0,0.6)",
            }}
          >
            <div className="position-relative">
              <img
                src={selectedVehicle.image}
                alt={selectedVehicle.name}
                className="w-100"
                style={{ height: "260px", objectFit: "cover" }}
              />

              <button
                type="button"
                onClick={() => setSelectedVehicle(null)}
                className="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: "38px",
                  height: "38px",
                  background: "rgba(0,0,0,0.8)",
                  color: "#fff",
                  border: "1px solid #555",
                }}
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-4">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span
                  className="badge rounded-pill px-3 py-2"
                  style={{
                    background: "rgba(214,174,85,0.15)",
                    color: "#D6AE55",
                  }}
                >
                  {selectedVehicle.category}
                </span>

                <span style={{ color: "#999", fontSize: "12px" }}>
                  {selectedVehicle.condition}
                </span>
              </div>

              <h4 className="fw-bold mb-2">{selectedVehicle.name}</h4>

              <h4 className="fw-bold mb-3" style={{ color: "#D6AE55" }}>
                {formatPrice(selectedVehicle.price)}
              </h4>

              <p
                className="mb-4"
                style={{
                  color: "#AAA",
                  fontSize: "13px",
                  lineHeight: 1.8,
                }}
              >
                {selectedVehicle.description}
              </p>

              <div className="row g-3 mb-4">
                {[
                  {
                    icon: <CalendarDays size={17} />,
                    label: "Year",
                    value: selectedVehicle.year,
                  },
                  {
                    icon: <Gauge size={17} />,
                    label: "Mileage",
                    value: selectedVehicle.mileage,
                  },
                  {
                    icon: <Fuel size={17} />,
                    label: "Fuel Type",
                    value: selectedVehicle.fuel,
                  },
                  {
                    icon: <Settings2 size={17} />,
                    label: "Transmission",
                    value: selectedVehicle.transmission,
                  },
                  {
                    icon: <MapPin size={17} />,
                    label: "Location",
                    value: selectedVehicle.location,
                  },
                  {
                    icon: <ShieldCheck size={17} />,
                    label: "Condition",
                    value: selectedVehicle.condition,
                  },
                ].map((item) => (
                  <div className="col-6" key={item.label}>
                    <div
                      className="p-3 rounded-3 h-100"
                      style={{
                        background: "#222",
                        border: "1px solid #333",
                      }}
                    >
                      <div
                        className="d-flex align-items-center gap-2 mb-2"
                        style={{ color: "#D6AE55" }}
                      >
                        {item.icon}

                        <span style={{ color: "#999", fontSize: "11px" }}>
                          {item.label}
                        </span>
                      </div>

                      <p
                        className="mb-0 fw-semibold"
                        style={{ fontSize: "12px" }}
                      >
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedVehicle(null)}
                className="btn w-100 rounded-3 py-3 fw-semibold"
                style={{
                  background: "linear-gradient(135deg, #D6AE55, #B88932)",
                  color: "#080808",
                  border: "none",
                }}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavedVehicles;
