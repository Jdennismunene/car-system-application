
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Fuel,
  Gauge,
  MapPin,
  SearchX,
  SlidersHorizontal,
  Star,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import gsap from "gsap";

import { api } from "../services/api";

// --------------------------------------------------
// BACKEND TYPES
// --------------------------------------------------

interface VehiclePhoto {
  id: number;
  image?: string | null;
  image_url?: string | null;
  caption?: string;
  is_primary?: boolean;
}

interface ApiVehicle {
  id: number;
  make: string;
  model: string;
  variant?: string;
  year: number;
  condition: string;
  body_type: string;
  transmission: string;
  fuel_type: string;
  mileage_km: number;
  price: string | number | null;
  purpose: string;
  county: string;
  town: string;
  location?: string;
  is_featured: boolean;
  photos: VehiclePhoto[];
}

interface VehicleApiResponse {
  count?: number;
  results?: ApiVehicle[];
  next?: string | null;
  previous?: string | null;
}

interface Vehicle {
  id: number;
  name: string;
  variant: string;
  year: number;
  price: string;
  priceValue: number;
  mileage: string;
  transmission: string;
  fuel: string;
  location: string;
  category: string;
  condition: string;
  image: string;
  featured: boolean;
}

interface VehicleSearchFilters {
  brand: string;
  budget: string;
  location: string;
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const categories = ["All", "SUVs", "Sedans", "Hatchbacks"];

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const dark = "#15110D";

const emptyFilters: VehicleSearchFilters = {
  brand: "",
  budget: "",
  location: "",
};

const fallbackImage =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85";

// --------------------------------------------------
// FORMATTERS
// --------------------------------------------------

function formatCurrency(price: number): string {
  return `KES ${new Intl.NumberFormat("en-KE", {
    maximumFractionDigits: 0,
  }).format(price)}`;
}

function formatMileage(mileage: number): string {
  return `${new Intl.NumberFormat("en-KE").format(mileage)} km`;
}

function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getCategory(bodyType: string): string {
  switch (bodyType.toUpperCase()) {
    case "SUV":
      return "SUVs";

    case "SEDAN":
      return "Sedans";

    case "HATCHBACK":
      return "Hatchbacks";

    default:
      return formatLabel(bodyType);
  }
}

function getCondition(condition: string): string {
  switch (condition) {
    case "BRAND_NEW":
      return "Brand New";

    case "FOREIGN_USED":
      return "Foreign Used";

    case "LOCALLY_USED":
      return "Locally Used";

    default:
      return formatLabel(condition);
  }
}

function getPrimaryImage(photos: VehiclePhoto[]): string {
  if (!photos || photos.length === 0) {
    return fallbackImage;
  }

  const primaryPhoto =
    photos.find((photo) => photo.is_primary) || photos[0];

  return primaryPhoto.image_url || primaryPhoto.image || fallbackImage;
}

// --------------------------------------------------
// BACKEND DATA MAPPING
// --------------------------------------------------

function mapBackendVehicle(vehicle: ApiVehicle): Vehicle {
  const priceValue = Number(vehicle.price || 0);

  return {
    id: vehicle.id,
    name: `${vehicle.make} ${vehicle.model}`,
    variant: vehicle.variant || "Premium Vehicle",
    year: vehicle.year,
    price: priceValue > 0 ? formatCurrency(priceValue) : "Price on request",
    priceValue,
    mileage: formatMileage(vehicle.mileage_km || 0),
    transmission: formatLabel(vehicle.transmission),
    fuel: formatLabel(vehicle.fuel_type),
    location: [vehicle.town, vehicle.county]
      .filter(Boolean)
      .join(", "),
    category: getCategory(vehicle.body_type),
    condition: getCondition(vehicle.condition),
    image: getPrimaryImage(vehicle.photos || []),
    featured: vehicle.is_featured,
  };
}

// --------------------------------------------------
// FILTER HELPERS
// --------------------------------------------------

function matchesBudget(price: number, budget: string): boolean {
  switch (budget) {
    case "under-1m":
      return price < 1_000_000;

    case "1m-2m":
      return price >= 1_000_000 && price <= 2_000_000;

    case "2m-5m":
      return price > 2_000_000 && price <= 5_000_000;

    case "5m-10m":
      return price > 5_000_000 && price <= 10_000_000;

    case "above-10m":
      return price > 10_000_000;

    default:
      return true;
  }
}

function matchesBrand(vehicleName: string, brand: string): boolean {
  if (!brand) return true;

  const normalizedName = vehicleName.toLowerCase();
  const normalizedBrand = brand.toLowerCase();

  if (normalizedBrand === "mercedes") {
    return (
      normalizedName.includes("mercedes") ||
      normalizedName.includes("benz")
    );
  }

  if (normalizedBrand === "volkswagen") {
    return (
      normalizedName.includes("volkswagen") ||
      normalizedName.includes("vw")
    );
  }

  return normalizedName.includes(normalizedBrand);
}

function matchesLocation(
  vehicleLocation: string,
  selectedLocation: string,
): boolean {
  if (!selectedLocation) return true;

  const normalizedLocation = vehicleLocation.toLowerCase();

  const commonLocations = [
    "nairobi",
    "kirinyaga",
    "nakuru",
    "mombasa",
    "kisumu",
  ];

  if (selectedLocation === "other") {
    return !commonLocations.some((location) =>
      normalizedLocation.includes(location),
    );
  }

  return normalizedLocation.includes(selectedLocation.toLowerCase());
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

function FeaturedVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");

  const [searchFilters, setSearchFilters] =
    useState<VehicleSearchFilters>(emptyFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);

  // --------------------------------------------------
  // FETCH VEHICLES FROM DJANGO
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchVehicles = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get<
          VehicleApiResponse | ApiVehicle[]
        >("/vehicles/", false);

        const backendVehicles = Array.isArray(response)
          ? response
          : response.results || [];

        const mappedVehicles = backendVehicles
          // Do not display rental-only vehicles in this section.
          .filter(
            (vehicle) =>
              vehicle.purpose === "SALE" ||
              vehicle.purpose === "BOTH",
          )
          // Featured listings first.
          .sort(
            (a, b) =>
              Number(b.is_featured) - Number(a.is_featured),
          )
          .map(mapBackendVehicle);

        if (isMounted) {
          setVehicles(mappedVehicles);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load vehicles. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchVehicles();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  // --------------------------------------------------
  // RECEIVE SEARCH FROM HERO
  // --------------------------------------------------

  useEffect(() => {
    const handleVehicleSearch = (event: Event) => {
      const customEvent =
        event as CustomEvent<VehicleSearchFilters>;

      setSearchFilters({
        ...emptyFilters,
        ...customEvent.detail,
      });

      setActiveCategory("All");
    };

    window.addEventListener(
      "carz:vehicle-search",
      handleVehicleSearch,
    );

    return () => {
      window.removeEventListener(
        "carz:vehicle-search",
        handleVehicleSearch,
      );
    };
  }, []);

  // --------------------------------------------------
  // FILTER VEHICLES
  // --------------------------------------------------

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesCategory =
        activeCategory === "All" ||
        vehicle.category === activeCategory;

      const matchesSelectedBrand = matchesBrand(
        vehicle.name,
        searchFilters.brand,
      );

      const matchesPrice = matchesBudget(
        vehicle.priceValue,
        searchFilters.budget,
      );

      const matchesSelectedLocation = matchesLocation(
        vehicle.location,
        searchFilters.location,
      );

      return (
        matchesCategory &&
        matchesSelectedBrand &&
        matchesPrice &&
        matchesSelectedLocation
      );
    });
  }, [vehicles, activeCategory, searchFilters]);

  // --------------------------------------------------
  // GSAP SCROLL REVEAL
  // --------------------------------------------------

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || loading) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        ".carz-vehicles-heading",
        {
          opacity: 0,
          y: 30,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        ".carz-vehicle-card",
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "power3.out",
        },
      );
    }, section);

    return () => context.revert();
  }, [filteredVehicles, loading]);

  // --------------------------------------------------
  // CARD HOVER ANIMATIONS
  // --------------------------------------------------

  const handleCardEnter = (
    event: MouseEvent<HTMLDivElement>,
  ) => {
    const card = event.currentTarget;
    const image = card.querySelector("img");

    gsap.to(card, {
      y: -8,
      borderColor: gold,
      duration: 0.3,
      ease: "power2.out",
    });

    if (image) {
      gsap.to(image, {
        scale: 1.07,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  };

  const handleCardLeave = (
    event: MouseEvent<HTMLDivElement>,
  ) => {
    const card = event.currentTarget;
    const image = card.querySelector("img");

    gsap.to(card, {
      y: 0,
      borderColor: "rgba(214,174,85,0.2)",
      duration: 0.3,
      ease: "power2.out",
    });

    if (image) {
      gsap.to(image, {
        scale: 1,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  };

  // --------------------------------------------------
  // CLEAR FILTERS
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchFilters(emptyFilters);
    setActiveCategory("All");
  };

  const hasActiveSearch =
    Boolean(searchFilters.brand) ||
    Boolean(searchFilters.budget) ||
    Boolean(searchFilters.location);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section
      id="vehicles"
      ref={sectionRef}
      className="position-relative text-white py-5 overflow-hidden"
      style={{
        background: dark,
        scrollMarginTop: "90px",
      }}
    >
      {/* BACKGROUND DECORATION */}

      <div
        className="position-absolute top-0 end-0 rounded-circle"
        style={{
          width: "350px",
          height: "350px",
          background: "rgba(214,174,85,0.09)",
          filter: "blur(110px)",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute bottom-0 start-0 rounded-circle"
        style={{
          width: "300px",
          height: "300px",
          background: "rgba(112,69,44,0.16)",
          filter: "blur(100px)",
          pointerEvents: "none",
        }}
      />

      <div className="container-xl position-relative py-lg-5">
        {/* SECTION HEADING */}

        <div className="carz-vehicles-heading row align-items-end mb-5">
          <div className="col-lg-8">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span
                style={{
                  width: "35px",
                  height: "2px",
                  background: gold,
                }}
              />

              <span
                className="small fw-bold text-uppercase"
                style={{
                  color: lightGold,
                  letterSpacing: "3px",
                }}
              >
                Handpicked for you
              </span>
            </div>

            <h2
              className="display-5 fw-bold mb-3"
              style={{ letterSpacing: "-1px" }}
            >
              Featured{" "}
              <span
                style={{
                  background:
                    "linear-gradient(90deg, #F2D58A, #D6AE55, #A8793F)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                Vehicles.
              </span>
            </h2>

            <p
              className="mb-0"
              style={{ color: "#B8AA98", maxWidth: "600px" }}
            >
              Discover exceptional vehicles from trusted sellers.
              Your next drive could be right here.
            </p>
          </div>

          <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
            <a
              href="/vehicles"
              className="btn rounded-pill px-4 py-3 fw-semibold"
              style={{
                border: `1px solid ${gold}`,
                color: lightGold,
                background: "rgba(214,174,85,0.06)",
              }}
            >
              View All Vehicles
              <ArrowUpRight size={18} className="ms-2" />
            </a>
          </div>
        </div>

        {/* SEARCH FILTER STATUS */}

        {hasActiveSearch && (
          <div
            className="d-flex flex-wrap justify-content-between align-items-center gap-3 rounded-3 p-3 mb-4"
            style={{
              background: "rgba(214,174,85,0.08)",
              border: "1px solid rgba(214,174,85,0.25)",
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <SearchX size={19} color={gold} />

              <span className="small">
                Search filters applied:{" "}
                <strong style={{ color: lightGold }}>
                  {filteredVehicles.length} matching vehicles
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-sm rounded-pill px-3"
              style={{
                border: `1px solid ${gold}`,
                color: lightGold,
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        {/* CATEGORY FILTERS */}

        <div className="d-flex flex-wrap align-items-center gap-2 mb-5">
          <SlidersHorizontal
            size={19}
            color={gold}
            className="me-2"
          />

          {categories.map((category) => {
            const active = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className="btn rounded-pill px-4 py-2 fw-semibold"
                style={{
                  background: active
                    ? `linear-gradient(120deg, ${lightGold}, ${gold}, #A8793F)`
                    : "rgba(255,255,255,0.04)",
                  color: active ? "#17110A" : "#D1C4B3",
                  border: active
                    ? "1px solid transparent"
                    : "1px solid rgba(214,174,85,0.25)",
                  transition: "all 0.25s ease",
                }}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* VEHICLE COUNT */}

        <div className="d-flex justify-content-between align-items-center mb-4">
          <p className="small mb-0" style={{ color: "#A99B89" }}>
            Showing{" "}
            <strong style={{ color: lightGold }}>
              {filteredVehicles.length}
            </strong>{" "}
            vehicles
          </p>

          <span
            className="small d-flex align-items-center gap-2"
            style={{ color: "#A99B89" }}
          >
            <Star size={14} color={gold} />
            Premium selection
          </span>
        </div>

        {/* LOADING STATE */}

        {loading && (
          <div className="text-center py-5">
            <LoaderCircle
              size={38}
              color={gold}
              className="mb-3"
              style={{
                animation: "carz-spin 1s linear infinite",
              }}
            />

            <p style={{ color: "#B8AA98" }}>
              Loading available vehicles...
            </p>
          </div>
        )}

        {/* ERROR STATE */}

        {!loading && error && (
          <div
            className="text-center py-5 px-3 rounded-4"
            style={{
              background: "#1B1510",
              border: "1px solid rgba(214,174,85,0.2)",
            }}
          >
            <AlertCircle
              size={42}
              color="#E58B75"
              className="mb-3"
            />

            <h4 className="fw-bold mb-2">
              Unable to load vehicles
            </h4>

            <p
              className="mb-4"
              style={{ color: "#AFA18F" }}
            >
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="btn rounded-pill px-4 py-2 fw-bold"
              style={{
                background: gold,
                color: "#17110A",
              }}
            >
              <RefreshCw size={16} className="me-2" />
              Try Again
            </button>
          </div>
        )}

        {/* VEHICLE CARDS */}

        {!loading && !error && (
          <>
            <div className="row g-4">
              {filteredVehicles.map((vehicle) => (
                <div
                  className="col-sm-6 col-xl-3"
                  key={vehicle.id}
                >
                  <div
                    className="carz-vehicle-card h-100 rounded-4 overflow-hidden position-relative"
                    style={{
                      background: "#1B1510",
                      border: "1px solid rgba(214,174,85,0.2)",
                      transition: "border-color 0.3s ease",
                    }}
                    onMouseEnter={handleCardEnter}
                    onMouseLeave={handleCardLeave}
                  >
                    {/* VEHICLE IMAGE */}

                    <div className="position-relative overflow-hidden">
                      <div className="ratio ratio-4x3 overflow-hidden">
                        <img
                          src={vehicle.image}
                          alt={`${vehicle.year} ${vehicle.name}`}
                          className="w-100 h-100 object-fit-cover"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.src = fallbackImage;
                          }}
                        />
                      </div>

                      {/* CONDITION BADGE */}

                      <span
                        className="badge position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2"
                        style={{
                          background: "rgba(15,12,9,0.88)",
                          color: lightGold,
                          border: "1px solid rgba(214,174,85,0.4)",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        {vehicle.condition}
                      </span>

                      {/* FEATURED BADGE */}

                      {vehicle.featured && (
                        <span
                          className="badge position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2 d-flex align-items-center gap-1"
                          style={{
                            background: `linear-gradient(120deg, ${lightGold}, ${gold})`,
                            color: "#17110A",
                          }}
                        >
                          <Star size={12} fill="currentColor" />
                          Featured
                        </span>
                      )}

                      {/* YEAR */}

                      <span
                        className="position-absolute bottom-0 end-0 m-3 badge rounded-pill px-3 py-2"
                        style={{
                          background: "rgba(15,12,9,0.88)",
                          color: "#FFFFFF",
                        }}
                      >
                        {vehicle.year}
                      </span>
                    </div>

                    {/* VEHICLE DETAILS */}

                    <div className="p-3 p-lg-4">
                      <div className="mb-3">
                        <h5 className="fw-bold mb-1">
                          {vehicle.name}
                        </h5>

                        <p
                          className="small mb-0"
                          style={{ color: "#AFA18F" }}
                        >
                          {vehicle.variant}
                        </p>
                      </div>

                      {/* PRICE */}

                      <h5
                        className="fw-bold mb-3"
                        style={{ color: lightGold }}
                      >
                        {vehicle.price}
                      </h5>

                      {/* VEHICLE SPECS */}

                      <div
                        className="row g-3 small mb-3"
                        style={{ color: "#C0B3A2" }}
                      >
                        <div className="col-6 d-flex align-items-center gap-2">
                          <Gauge size={15} color={gold} />
                          <span>{vehicle.mileage}</span>
                        </div>

                        <div className="col-6 d-flex align-items-center gap-2">
                          <Fuel size={15} color={gold} />
                          <span>{vehicle.fuel}</span>
                        </div>

                        <div className="col-6 d-flex align-items-center gap-2">
                          <CalendarDays size={15} color={gold} />
                          <span>{vehicle.transmission}</span>
                        </div>

                        <div className="col-6 d-flex align-items-center gap-2">
                          <MapPin size={15} color={gold} />
                          <span>{vehicle.location}</span>
                        </div>
                      </div>

                      <hr
                        style={{
                          borderColor: "rgba(214,174,85,0.2)",
                        }}
                      />

                      {/* CARD ACTION */}

                      <a
                        href={`/vehicles/${vehicle.id}`}
                        className="text-decoration-none d-flex justify-content-between align-items-center fw-semibold"
                        style={{ color: lightGold }}
                      >
                        View Details

                        <span
                          className="rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: "36px",
                            height: "36px",
                            background:
                              "linear-gradient(135deg, #F2D58A, #D6AE55, #A8793F)",
                            color: "#17110A",
                          }}
                        >
                          <ArrowUpRight size={19} />
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* EMPTY STATE */}

            {filteredVehicles.length === 0 && (
              <div
                className="text-center py-5 px-3 rounded-4 mt-3"
                style={{
                  background: "#1B1510",
                  border: "1px solid rgba(214,174,85,0.2)",
                }}
              >
                <SearchX
                  size={45}
                  color={gold}
                  className="mb-3"
                />

                <h4 className="fw-bold mb-2">
                  {vehicles.length === 0
                    ? "No vehicles available yet"
                    : "No matching vehicles found"}
                </h4>

                <p
                  className="mb-4"
                  style={{ color: "#AFA18F" }}
                >
                  {vehicles.length === 0
                    ? "Check back soon for available vehicles from our sellers."
                    : "Try adjusting your filters to discover more vehicles."}
                </p>

                {hasActiveSearch || activeCategory !== "All" ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="btn rounded-pill px-4 py-2 fw-bold"
                    style={{
                      background: gold,
                      color: "#17110A",
                    }}
                  >
                    Clear All Filters
                  </button>
                ) : null}
              </div>
            )}
          </>
        )}

        {/* BOTTOM CTA */}

        <div className="text-center mt-5 pt-3">
          <p className="mb-3" style={{ color: "#AFA18F" }}>
            Looking for something different?
          </p>

          <a
            href="/vehicles"
            className="btn rounded-pill px-5 py-3 fw-bold"
            style={{
              background:
                "linear-gradient(120deg, #F2D58A, #D6AE55, #A8793F)",
              color: "#17110A",
              boxShadow: "0 8px 25px rgba(214,174,85,0.17)",
            }}
          >
            Explore All Cars
            <ArrowRight size={19} className="ms-2" />
          </a>
        </div>
      </div>

      <style>
        {`
          @keyframes carz-spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </section>
  );
}

export default FeaturedVehicles;
