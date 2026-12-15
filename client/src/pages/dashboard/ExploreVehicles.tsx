
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Heart,
  MapPin,
  Gauge,
  Fuel,
  SlidersHorizontal,
  ArrowUpRight,
  X,
  Scale,
  Check,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";

import { useSavedVehicles } from "../../context/SavedVehiclesContext";
import { api } from "../../services/api";

const gold = "#D6AE55";

export const LISTING_VEHICLE_ID_OFFSET = 1_000_000_000;

const fallbackImage =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900";

export type Vehicle = {
  id: number;
  name: string;
  brand: string;
  year: number;
  category: string;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  location: string;
  condition: string;
  image: string;
};

/*
 * Retained for compatibility with existing components that may
 * still import the old demo vehicles. Explore Vehicles itself
 * now displays vehicles fetched from Django.
 */
export const vehicles: Vehicle[] = [
  {
    id: 1,
    name: "Toyota Land Cruiser Prado",
    brand: "Toyota",
    year: 2022,
    category: "SUV",
    price: 8500000,
    mileage: 32000,
    fuel: "Diesel",
    transmission: "Automatic",
    location: "Nairobi",
    condition: "Foreign Used",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900",
  },
  {
    id: 2,
    name: "BMW 320i M Sport",
    brand: "BMW",
    year: 2021,
    category: "Sedan",
    price: 5200000,
    mileage: 28500,
    fuel: "Petrol",
    transmission: "Automatic",
    location: "Kiambu",
    condition: "Foreign Used",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
  },
  {
    id: 3,
    name: "Mercedes-Benz C200 AMG Line",
    brand: "Mercedes-Benz",
    year: 2023,
    category: "Sedan",
    price: 6800000,
    mileage: 15000,
    fuel: "Petrol",
    transmission: "Automatic",
    location: "Mombasa",
    condition: "Foreign Used",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=900",
  },
  {
    id: 4,
    name: "Mazda CX-5",
    brand: "Mazda",
    year: 2020,
    category: "SUV",
    price: 3100000,
    mileage: 45000,
    fuel: "Petrol",
    transmission: "Automatic",
    location: "Nakuru",
    condition: "Locally Used",
    image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=900",
  },
  {
    id: 5,
    name: "Volkswagen Golf GTI",
    brand: "Volkswagen",
    year: 2021,
    category: "Hatchback",
    price: 3900000,
    mileage: 36000,
    fuel: "Petrol",
    transmission: "Automatic",
    location: "Nairobi",
    condition: "Foreign Used",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900",
  },
  {
    id: 6,
    name: "Toyota Harrier Premium",
    brand: "Toyota",
    year: 2022,
    category: "SUV",
    price: 4800000,
    mileage: 25000,
    fuel: "Hybrid",
    transmission: "Automatic",
    location: "Thika",
    condition: "Foreign Used",
    image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=900",
  },
];

interface ApiPhoto {
  id: number;
  image_url?: string | null;
  image?: string | null;
  is_primary?: boolean;
}

interface ApiVehicle {
  id: number;
  make: string;
  model: string;
  variant?: string | null;
  year: number;
  body_type: string;
  price: number | string;
  mileage_km?: number | null;
  fuel_type: string;
  transmission: string;
  condition: string;
  county?: string | null;
  town?: string | null;
  location?: string | null;
  purpose?: string;
  status?: string;
  photos?: ApiPhoto[];
}

interface VehicleApiResponse {
  results?: ApiVehicle[];
  count?: number;
  next?: string | null;
  previous?: string | null;
}

function formatChoice(value?: string | null): string {
  if (!value) return "";

  const labels: Record<string, string> = {
    BRAND_NEW: "Brand New",
    FOREIGN_USED: "Foreign Used",
    LOCALLY_USED: "Locally Used",
    PLUG_IN_HYBRID: "Plug-in Hybrid",
    SEMI_AUTOMATIC: "Semi-Automatic",
    SUV: "SUV",
    SEDAN: "Sedan",
    HATCHBACK: "Hatchback",
    COUPE: "Coupe",
    CONVERTIBLE: "Convertible",
    PICKUP: "Pickup",
    VAN: "Van",
    WAGON: "Wagon",
    TRUCK: "Truck",
    BUS: "Bus",
    OTHER: "Other",
    PETROL: "Petrol",
    DIESEL: "Diesel",
    HYBRID: "Hybrid",
    ELECTRIC: "Electric",
    LPG: "LPG",
    AUTOMATIC: "Automatic",
    MANUAL: "Manual",
    CVT: "CVT",
  };

  return labels[value] ||
    value
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
}

function mapApiVehicle(vehicle: ApiVehicle): Vehicle {
  const photo =
    vehicle.photos?.find((item) => item.is_primary) ||
    vehicle.photos?.[0];

  const location =
    vehicle.location ||
    [vehicle.town, vehicle.county].filter(Boolean).join(", ") ||
    "Location not specified";

  return {
    id: vehicle.id,
    name: [vehicle.make, vehicle.model, vehicle.variant]
      .filter(Boolean)
      .join(" "),
    brand: vehicle.make,
    year: vehicle.year,
    category: formatChoice(vehicle.body_type),
    price: Number(vehicle.price) || 0,
    mileage: Number(vehicle.mileage_km) || 0,
    fuel: formatChoice(vehicle.fuel_type),
    transmission: formatChoice(vehicle.transmission),
    location,
    condition: formatChoice(vehicle.condition),
    image: photo?.image_url || photo?.image || fallbackImage,
  };
}

function ExploreVehicles() {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const { isSaved, toggleSaved } = useSavedVehicles();

  const [marketplaceVehicles, setMarketplaceVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [fuel, setFuel] = useState("All");
  const [condition, setCondition] = useState("All");
  const [maxPrice, setMaxPrice] = useState(100000000);
  const [showFilters, setShowFilters] = useState(false);
  const [compareVehicles, setCompareVehicles] = useState<number[]>([]);

  // Fetch approved marketplace vehicles from Django.
  useEffect(() => {
    let isMounted = true;

    const fetchVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<
          VehicleApiResponse | ApiVehicle[]
        >("/vehicles/", false);

        const records = Array.isArray(response)
          ? response
          : response.results || [];

        const mappedVehicles = records
          .filter(
            (vehicle) =>
              vehicle.purpose !== "RENT" &&
              (!vehicle.status || vehicle.status === "ACTIVE"),
          )
          .map(mapApiVehicle);

        if (isMounted) {
          setMarketplaceVehicles(mappedVehicles);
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
  }, [reloadKey]);

  // Entrance animation.
  useEffect(() => {
    if (!pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".explore-animate", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Search and filter real marketplace vehicles.
  const filteredVehicles = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return marketplaceVehicles.filter((vehicle) => {
      const matchesSearch =
        !searchTerm ||
        vehicle.name.toLowerCase().includes(searchTerm) ||
        vehicle.brand.toLowerCase().includes(searchTerm) ||
        vehicle.location.toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "All" || vehicle.category === category;

      const matchesFuel = fuel === "All" || vehicle.fuel === fuel;

      const matchesCondition =
        condition === "All" || vehicle.condition === condition;

      const matchesPrice = vehicle.price <= maxPrice;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesFuel &&
        matchesCondition &&
        matchesPrice
      );
    });
  }, [
    marketplaceVehicles,
    search,
    category,
    fuel,
    condition,
    maxPrice,
  ]);

  const toggleCompare = (id: number) => {
    setCompareVehicles((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      if (previous.length >= 3) {
        window.alert("You can compare a maximum of 3 vehicles at a time.");
        return previous;
      }

      return [...previous, id];
    });
  };

  const compareNow = () => {
    if (compareVehicles.length < 2) {
      window.alert("Please select at least 2 vehicles to compare.");
      return;
    }

    navigate(`/dashboard/compare?ids=${compareVehicles.join(",")}`);
  };

  const formatPrice = (price: number) =>
    `KES ${price.toLocaleString("en-KE")}`;

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setFuel("All");
    setCondition("All");
    setMaxPrice(100000000);
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{
        background: "#080808",
        minHeight: "100vh",
        color: "#F5F5F5",
        paddingBottom: compareVehicles.length ? 120 : 30,
      }}
    >
      {/* Header */}
      <div className="explore-animate mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">
              Explore <span style={{ color: gold }}>Vehicles</span>
            </h2>

            <p className="mb-0" style={{ color: "#999" }}>
              Discover your next drive from our vehicle marketplace.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="btn d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              color: "#F2D58A",
            }}
          >
            <SlidersHorizontal size={17} />
            Filters
          </button>
        </div>
      </div>

      {/* Search */}
      <div
        className="explore-animate p-3 mb-4"
        style={{
          background: "#171717",
          border: "1px solid rgba(214,174,85,0.15)",
          borderRadius: 14,
        }}
      >
        <div className="input-group">
          <span
            className="input-group-text"
            style={{
              background: "#242424",
              border: "1px solid #333",
              color: gold,
            }}
          >
            <Search size={18} />
          </span>

          <input
            type="text"
            className="form-control"
            placeholder="Search by vehicle, brand or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              background: "#242424",
              color: "#fff",
              border: "1px solid #333",
              boxShadow: "none",
            }}
          />
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div
          className="explore-animate p-4 mb-4"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.2)",
            borderRadius: 14,
          }}
        >
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small" style={{ color: "#aaa" }}>
                Category
              </label>

              <select
                className="form-select"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                style={{
                  backgroundColor: "#242424",
                  color: "#fff",
                  borderColor: "#444",
                }}
              >
                <option value="All">All Categories</option>
                <option value="SUV">SUV</option>
                <option value="Sedan">Sedan</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Pickup">Pickup</option>
                <option value="Coupe">Coupe</option>
                <option value="Convertible">Convertible</option>
                <option value="Van">Van</option>
                <option value="Wagon">Wagon</option>
                <option value="Truck">Truck</option>
                <option value="Bus">Bus</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small" style={{ color: "#aaa" }}>
                Fuel Type
              </label>

              <select
                className="form-select"
                value={fuel}
                onChange={(event) => setFuel(event.target.value)}
                style={{
                  backgroundColor: "#242424",
                  color: "#fff",
                  borderColor: "#444",
                }}
              >
                <option value="All">All Fuel Types</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
                <option value="Plug-in Hybrid">Plug-in Hybrid</option>
                <option value="LPG">LPG</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small" style={{ color: "#aaa" }}>
                Condition
              </label>

              <select
                className="form-select"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                style={{
                  backgroundColor: "#242424",
                  color: "#fff",
                  borderColor: "#444",
                }}
              >
                <option value="All">All Conditions</option>
                <option value="Brand New">Brand New</option>
                <option value="Foreign Used">Foreign Used</option>
                <option value="Locally Used">Locally Used</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small" style={{ color: "#aaa" }}>
                Maximum Price
              </label>

              <select
                className="form-select"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                style={{
                  backgroundColor: "#242424",
                  color: "#fff",
                  borderColor: "#444",
                }}
              >
                <option value={100000000}>All Prices</option>
                <option value={2000000}>Up to KES 2M</option>
                <option value={4000000}>Up to KES 4M</option>
                <option value={6000000}>Up to KES 6M</option>
                <option value={8000000}>Up to KES 8M</option>
                <option value={10000000}>Up to KES 10M</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-end mt-3">
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-sm"
              style={{ color: "#F2D58A" }}
            >
              Clear all filters
            </button>
          </div>
        </div>
      )}

      {/* Results heading */}
      <div className="explore-animate d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">Available Vehicles</h5>

        {!loading && !error && (
          <span style={{ color: "#999", fontSize: 13 }}>
            {filteredVehicles.length} vehicles found
          </span>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-5">
          <LoaderCircle
            size={42}
            color={gold}
            className="mb-3"
            style={{ animation: "spin 1s linear infinite" }}
          />
          <h6 className="fw-semibold">Loading marketplace vehicles...</h6>
          <p style={{ color: "#999", fontSize: 13 }}>
            Fetching the latest available listings.
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          className="text-center py-5 px-3"
          style={{
            background: "#171717",
            border: "1px solid rgba(220,80,80,0.3)",
            borderRadius: 14,
          }}
        >
          <X size={38} color="#E57373" />
          <h5 className="fw-bold mt-3">Unable to load vehicles</h5>

          <p style={{ color: "#aaa" }}>{error}</p>

          <button
            type="button"
            onClick={() => setReloadKey((previous) => previous + 1)}
            className="btn px-4 py-2 d-inline-flex align-items-center gap-2"
            style={{
              background: "linear-gradient(135deg, #F2D58A, #B88932)",
              color: "#080808",
              border: "none",
              fontWeight: 600,
            }}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Vehicle cards */}
      {!loading && !error && (
        <div className="row g-4">
          {filteredVehicles.map((vehicle) => {
            const isVehicleSaved = isSaved(vehicle.id);
            const isCompared = compareVehicles.includes(vehicle.id);

            return (
              <div
                className="col-12 col-md-6 col-xl-4 explore-animate"
                key={vehicle.id}
              >
                <div
                  className="h-100 overflow-hidden"
                  style={{
                    background: "#171717",
                    border: isCompared
                      ? "1px solid #D6AE55"
                      : "1px solid rgba(214,174,85,0.15)",
                    borderRadius: 16,
                    boxShadow: isCompared
                      ? "0 0 20px rgba(214,174,85,0.12)"
                      : "none",
                    transition: "all 0.25s ease",
                  }}
                >
                  <div className="position-relative">
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="w-100"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = fallbackImage;
                      }}
                      style={{
                        height: 220,
                        objectFit: "cover",
                      }}
                    />

                    <span
                      className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill"
                      style={{
                        background: "rgba(8,8,8,0.85)",
                        color: "#F2D58A",
                        fontSize: 11,
                      }}
                    >
                      {vehicle.condition}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleSaved(vehicle.id)}
                      className="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: 40,
                        height: 40,
                        background: "rgba(8,8,8,0.85)",
                        color: isVehicleSaved ? "#D6AE55" : "#fff",
                        border: "1px solid rgba(214,174,85,0.3)",
                      }}
                      aria-label={
                        isVehicleSaved
                          ? "Remove saved vehicle"
                          : "Save vehicle"
                      }
                    >
                      <Heart
                        size={19}
                        fill={isVehicleSaved ? "#D6AE55" : "none"}
                      />
                    </button>
                  </div>

                  <div className="p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span
                        style={{
                          color: gold,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {vehicle.brand} • {vehicle.year}
                      </span>

                      <span style={{ color: "#888", fontSize: 12 }}>
                        {vehicle.category}
                      </span>
                    </div>

                    <h5 className="fw-bold mb-2">{vehicle.name}</h5>

                    <h5 className="fw-bold mb-3" style={{ color: "#F2D58A" }}>
                      {formatPrice(vehicle.price)}
                    </h5>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <div
                          className="d-flex align-items-center gap-2 small"
                          style={{ color: "#aaa" }}
                        >
                          <Gauge size={15} color={gold} />
                          {vehicle.mileage.toLocaleString()} km
                        </div>
                      </div>

                      <div className="col-6">
                        <div
                          className="d-flex align-items-center gap-2 small"
                          style={{ color: "#aaa" }}
                        >
                          <Fuel size={15} color={gold} />
                          {vehicle.fuel}
                        </div>
                      </div>

                      <div className="col-12">
                        <div
                          className="d-flex align-items-center gap-2 small"
                          style={{ color: "#aaa" }}
                        >
                          <MapPin size={15} color={gold} />
                          {vehicle.location}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/dashboard/vehicles/${vehicle.id}`)
                        }
                        className="btn flex-grow-1 d-flex justify-content-center align-items-center gap-2"
                        style={{
                          background:
                            "linear-gradient(135deg, #F2D58A, #B88932)",
                          color: "#080808",
                          border: "none",
                          fontWeight: 600,
                        }}
                      >
                        View Details
                        <ArrowUpRight size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCompare(vehicle.id)}
                        className="btn d-flex align-items-center justify-content-center gap-1"
                        style={{
                          background: isCompared
                            ? "rgba(214,174,85,0.18)"
                            : "#242424",
                          color: isCompared ? "#F2D58A" : "#aaa",
                          border: isCompared
                            ? "1px solid #D6AE55"
                            : "1px solid #444",
                          minWidth: 92,
                          fontSize: 12,
                        }}
                      >
                        {isCompared ? (
                          <Check size={15} />
                        ) : (
                          <Scale size={15} />
                        )}
                        {isCompared ? "Selected" : "Compare"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty results */}
      {!loading && !error && filteredVehicles.length === 0 && (
        <div className="text-center py-5">
          <Search size={40} color="#777" />
          <h5 className="fw-bold mt-3">No vehicles found</h5>
          <p style={{ color: "#999" }}>
            Try changing your search or filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="btn btn-sm px-3 py-2"
            style={{
              border: "1px solid rgba(214,174,85,0.4)",
              color: "#F2D58A",
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Floating comparison bar */}
      {compareVehicles.length > 0 && (
        <div
          className="position-fixed bottom-0 start-0 w-100 p-3"
          style={{
            zIndex: 1050,
            background: "rgba(15,15,15,0.96)",
            backdropFilter: "blur(16px)",
            borderTop: "1px solid rgba(214,174,85,0.35)",
            boxShadow: "0 -8px 30px rgba(0,0,0,0.35)",
          }}
        >
          <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Scale size={18} color={gold} />

                <span className="fw-semibold">
                  Compare Vehicles ({compareVehicles.length}/3)
                </span>
              </div>

              <div className="d-flex flex-wrap gap-2">
                {compareVehicles.map((id) => {
                  const vehicle = marketplaceVehicles.find(
                    (item) => item.id === id,
                  );

                  if (!vehicle) return null;

                  return (
                    <span
                      key={id}
                      className="d-inline-flex align-items-center gap-2 px-2 py-1 rounded-pill"
                      style={{
                        background: "#242424",
                        border: "1px solid #444",
                        fontSize: 11,
                        color: "#ddd",
                      }}
                    >
                      {vehicle.brand}

                      <button
                        type="button"
                        onClick={() => toggleCompare(id)}
                        className="btn p-0 d-flex"
                        style={{ color: "#D6AE55" }}
                        aria-label={`Remove ${vehicle.name}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareVehicles([])}
                className="btn btn-sm"
                style={{ color: "#aaa" }}
              >
                Clear
              </button>

              <button
                type="button"
                onClick={compareNow}
                disabled={compareVehicles.length < 2}
                className="btn px-4 py-2 fw-semibold d-flex align-items-center gap-2"
                style={{
                  background:
                    compareVehicles.length >= 2
                      ? "linear-gradient(135deg, #F2D58A, #B88932)"
                      : "#333",
                  color: compareVehicles.length >= 2 ? "#080808" : "#888",
                  border: "none",
                }}
              >
                Compare Now
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExploreVehicles;
