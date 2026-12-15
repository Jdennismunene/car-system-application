
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  CalendarDays,
  CarFront,
  ShieldCheck,
  MessageCircle,
  Share2,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  X,
  Mail,
} from "lucide-react";
import gsap from "gsap";

import { api } from "../../services/api";
import { useSavedVehicles } from "../../context/SavedVehiclesContext";

const gold = "#D6AE55";

const fallbackImage =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900";

interface ApiPhoto {
  id: number;
  image_url?: string | null;
  image?: string | null;
  caption?: string;
  is_primary?: boolean;
}

interface ApiVehicle {
  id: number;
  make: string;
  model: string;
  variant?: string | null;
  year: number;
  condition: string;
  body_type: string;
  transmission: string;
  fuel_type: string;
  engine_capacity_cc?: number | null;
  mileage_km?: number | null;
  color?: string | null;
  seats?: number | null;
  doors?: number | null;
  purpose?: string;
  price: number | string;
  rental_daily_rate?: number | string | null;
  negotiable?: boolean;
  description?: string | null;
  county?: string | null;
  town?: string | null;
  location?: string | null;
  registration_number?: string | null;
  owner_name?: string | null;
  owner_email?: string | null;
  status?: string;
  views_count?: number;
  photos?: ApiPhoto[];
}

function formatChoice(value?: string | null): string {
  if (!value) return "Not specified";

  const labels: Record<string, string> = {
    BRAND_NEW: "Brand New",
    FOREIGN_USED: "Foreign Used",
    LOCALLY_USED: "Locally Used",
    PLUG_IN_HYBRID: "Plug-in Hybrid",
    SEMI_AUTOMATIC: "Semi-Automatic",
    AUTOMATIC: "Automatic",
    MANUAL: "Manual",
    CVT: "CVT",
    PETROL: "Petrol",
    DIESEL: "Diesel",
    HYBRID: "Hybrid",
    ELECTRIC: "Electric",
    LPG: "LPG",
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
  };

  return (
    labels[value] ||
    value
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const { isSaved, toggleSaved } = useSavedVehicles();

  const vehicleId = Number(id);

  const [vehicle, setVehicle] = useState<ApiVehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [activeImage, setActiveImage] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState("");

  const saved = vehicle ? isSaved(vehicle.id) : false;

  // Fetch the selected vehicle from Django.
  useEffect(() => {
    let isMounted = true;

    const fetchVehicle = async () => {
      if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
        setError("The vehicle ID is invalid.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get<ApiVehicle>(
          `/vehicles/${vehicleId}/`,
          false,
        );

        if (isMounted) {
          setVehicle(response);
          setActiveImage(0);
        }
      } catch (err) {
        if (isMounted) {
          setVehicle(null);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load vehicle details.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchVehicle();

    return () => {
      isMounted = false;
    };
  }, [vehicleId, reloadKey]);

  // Page animations.
  useEffect(() => {
    if (!pageRef.current || loading || !vehicle) return;

    const ctx = gsap.context(() => {
      gsap.from(".vehicle-detail-animate", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [id, loading, vehicle]);

  const formatPrice = (price: number | string) =>
    `KES ${Number(price || 0).toLocaleString("en-KE")}`;

  const galleryImages = vehicle
    ? vehicle.photos?.length
      ? vehicle.photos
          .map((photo) => photo.image_url || photo.image)
          .filter((image): image is string => Boolean(image))
      : []
    : [];

  const images = galleryImages.length
    ? galleryImages
    : [fallbackImage];

  const location =
    [vehicle?.town, vehicle?.county].filter(Boolean).join(", ") ||
    vehicle?.location ||
    "Location not specified";

  const description =
    vehicle?.description?.trim() ||
    `Explore this ${vehicle?.year} ${vehicle?.make} ${vehicle?.model}. Contact the seller for additional information, inspection arrangements and availability.`;

  const handleInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!inquiryMessage.trim()) return;

    window.alert(
      "The inquiry interface is ready, but inquiry submission has not yet been connected to the backend.",
    );
  };

  const handleShare = async () => {
    const shareData = {
      title: `${vehicle?.make} ${vehicle?.model}`,
      text: `Check out this ${vehicle?.year} ${vehicle?.make} ${vehicle?.model} on CaRz.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        window.alert("Vehicle link copied!");
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        window.alert("Unable to share this vehicle.");
      }
    }
  };

  // Loading state.
  if (loading) {
    return (
      <div
        className="container-fluid d-flex flex-column align-items-center justify-content-center text-center"
        style={{
          minHeight: "75vh",
          background: "#080808",
          color: "#F5F5F5",
        }}
      >
        <LoaderCircle
          size={45}
          color={gold}
          style={{ animation: "spin 1s linear infinite" }}
        />
        <h5 className="fw-bold mt-4">Loading Vehicle Details</h5>
        <p style={{ color: "#999" }}>
          Fetching vehicle information from the marketplace...
        </p>
      </div>
    );
  }

  // Error or vehicle not found.
  if (error || !vehicle) {
    return (
      <div
        className="container-fluid d-flex flex-column align-items-center justify-content-center text-center px-3"
        style={{
          minHeight: "75vh",
          background: "#080808",
          color: "#F5F5F5",
        }}
      >
        <CarFront size={65} color={gold} />

        <h2 className="fw-bold mt-4">
          {error ? "Unable to Load Vehicle" : "Vehicle Not Found"}
        </h2>

        <p style={{ color: "#999", maxWidth: 450 }}>
          {error ||
            "This vehicle may have been removed or is no longer available."}
        </p>

        <div className="d-flex gap-2 flex-wrap justify-content-center mt-3">
          {error && (
            <button
              type="button"
              onClick={() => setReloadKey((previous) => previous + 1)}
              className="btn px-4 py-2 fw-semibold d-flex align-items-center gap-2"
              style={{
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#080808",
                border: "none",
              }}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate("/dashboard/vehicles")}
            className="btn px-4 py-2"
            style={{
              background: "#242424",
              color: "#F2D58A",
              border: "1px solid rgba(214,174,85,0.3)",
            }}
          >
            Back to Explore Vehicles
          </button>
        </div>
      </div>
    );
  }

  const specifications = [
    {
      icon: <CalendarDays size={20} />,
      label: "Year",
      value: vehicle.year,
    },
    {
      icon: <Gauge size={20} />,
      label: "Mileage",
      value: `${Number(vehicle.mileage_km || 0).toLocaleString()} km`,
    },
    {
      icon: <Fuel size={20} />,
      label: "Fuel Type",
      value: formatChoice(vehicle.fuel_type),
    },
    {
      icon: <Settings2 size={20} />,
      label: "Transmission",
      value: formatChoice(vehicle.transmission),
    },
    {
      icon: <CarFront size={20} />,
      label: "Category",
      value: formatChoice(vehicle.body_type),
    },
    {
      icon: <MapPin size={20} />,
      label: "Location",
      value: location,
    },
    {
      icon: <Settings2 size={20} />,
      label: "Engine Capacity",
      value: vehicle.engine_capacity_cc
        ? `${vehicle.engine_capacity_cc.toLocaleString()} cc`
        : "Not specified",
    },
    {
      icon: <CarFront size={20} />,
      label: "Color",
      value: vehicle.color || "Not specified",
    },
    {
      icon: <CarFront size={20} />,
      label: "Seats",
      value: vehicle.seats || "Not specified",
    },
  ];

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{
        background: "#080808",
        minHeight: "100vh",
        color: "#F5F5F5",
      }}
    >
      {/* Back Navigation */}
      <div className="vehicle-detail-animate mb-4">
        <button
          type="button"
          onClick={() => navigate("/dashboard/vehicles")}
          className="btn d-inline-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.25)",
            color: gold,
            borderRadius: 10,
          }}
        >
          <ArrowLeft size={17} />
          Back to Vehicles
        </button>
      </div>

      <div className="row g-4">
        {/* Vehicle Gallery */}
        <div className="col-lg-7">
          <div className="vehicle-detail-animate">
            <div
              className="position-relative overflow-hidden"
              style={{
                height: "clamp(260px, 45vw, 480px)",
                background: "#171717",
                borderRadius: 18,
                border: "1px solid rgba(214,174,85,0.2)",
              }}
            >
              <img
                src={images[activeImage] || fallbackImage}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="w-100 h-100"
                onError={(event) => {
                  event.currentTarget.src = fallbackImage;
                }}
                style={{ objectFit: "cover" }}
              />

              <span
                className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill fw-semibold"
                style={{
                  background: "rgba(8,8,8,0.85)",
                  color: "#F2D58A",
                  fontSize: 12,
                }}
              >
                {formatChoice(vehicle.condition)}
              </span>

              <button
                type="button"
                onClick={() => toggleSaved(vehicle.id)}
                className="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: 43,
                  height: 43,
                  background: "rgba(8,8,8,0.85)",
                  border: "1px solid rgba(214,174,85,0.3)",
                  color: saved ? gold : "#fff",
                }}
                aria-label={saved ? "Remove saved vehicle" : "Save vehicle"}
              >
                <Heart size={20} fill={saved ? gold : "none"} />
              </button>
            </div>

            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="d-flex gap-3 mt-3 flex-wrap">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${index}-${image}`}
                    onClick={() => setActiveImage(index)}
                    className="p-0 overflow-hidden"
                    style={{
                      width: 95,
                      height: 70,
                      borderRadius: 10,
                      border:
                        activeImage === index
                          ? "2px solid #D6AE55"
                          : "2px solid #292929",
                      background: "#171717",
                    }}
                  >
                    <img
                      src={image}
                      alt={`${vehicle.make} view ${index + 1}`}
                      className="w-100 h-100"
                      onError={(event) => {
                        event.currentTarget.src = fallbackImage;
                      }}
                      style={{ objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vehicle Specifications */}
          <div
            className="vehicle-detail-animate mt-4 p-4"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.15)",
              borderRadius: 16,
            }}
          >
            <h5 className="fw-bold mb-4">Vehicle Specifications</h5>

            <div className="row g-4">
              {specifications.map((spec, index) => (
                <div className="col-6 col-md-4" key={index}>
                  <div className="d-flex gap-2 align-items-start">
                    <span style={{ color: gold }}>{spec.icon}</span>

                    <div>
                      <small style={{ color: "#888" }}>{spec.label}</small>
                      <p className="fw-semibold mb-0 mt-1">
                        {spec.value}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div
            className="vehicle-detail-animate mt-4 p-4"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.15)",
              borderRadius: 16,
            }}
          >
            <h5 className="fw-bold mb-3">About This Vehicle</h5>

            <p
              className="mb-0"
              style={{ color: "#aaa", lineHeight: 1.9, whiteSpace: "pre-wrap" }}
            >
              {description}
            </p>
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="col-lg-5">
          <div
            className="vehicle-detail-animate p-4"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: 18,
              position: "sticky",
              top: 95,
            }}
          >
            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
              <span
                className="rounded-pill px-3 py-2"
                style={{
                  background: "rgba(214,174,85,0.12)",
                  color: gold,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {formatChoice(vehicle.body_type)}
              </span>

              <span
                className="d-flex align-items-center gap-1"
                style={{ color: "#72C98B", fontSize: 12 }}
              >
                <CheckCircle2 size={15} />
                Available Listing
              </span>
            </div>

            <h2 className="fw-bold mb-2">
              {vehicle.make} {vehicle.model} {vehicle.variant || ""}
            </h2>

            <div className="d-flex align-items-center gap-2 mb-4">
              <MapPin size={16} color={gold} />
              <span style={{ color: "#aaa" }}>{location}, Kenya</span>
            </div>

            <h2 className="fw-bold mb-2" style={{ color: "#F2D58A" }}>
              {formatPrice(vehicle.price)}
            </h2>

            {vehicle.negotiable && (
              <span style={{ color: "#72C98B", fontSize: 13 }}>
                Price is negotiable
              </span>
            )}

            <hr style={{ borderColor: "#333" }} />

            {/* Seller Information */}
            <div className="my-4">
              <h6 className="fw-bold mb-3">Seller Information</h6>

              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: 50,
                    height: 50,
                    flexShrink: 0,
                    background: "rgba(214,174,85,0.15)",
                    color: gold,
                  }}
                >
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <h6 className="mb-1 fw-semibold">
                    {vehicle.owner_name || "CaRz Marketplace Seller"}
                  </h6>

                  <small style={{ color: "#999" }}>
                    Registered marketplace seller
                  </small>
                </div>
              </div>

              {vehicle.owner_email && (
                <a
                  href={`mailto:${vehicle.owner_email}`}
                  className="d-flex align-items-center gap-2 mt-3 text-decoration-none"
                  style={{ color: "#F2D58A", fontSize: 13 }}
                >
                  <Mail size={16} />
                  {vehicle.owner_email}
                </a>
              )}
            </div>

            <hr style={{ borderColor: "#333" }} />

            {/* Actions */}
            <div className="d-grid gap-3 mt-4">
              <button
                type="button"
                onClick={() => setShowInquiry(true)}
                className="btn py-3 fw-bold d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "linear-gradient(135deg, #F2D58A, #B88932)",
                  color: "#080808",
                  border: "none",
                  borderRadius: 10,
                }}
              >
                <MessageCircle size={19} />
                Make an Inquiry
              </button>

              {vehicle.owner_email && (
                <a
                  href={`mailto:${vehicle.owner_email}?subject=${encodeURIComponent(
                    `Inquiry about ${vehicle.make} ${vehicle.model}`,
                  )}`}
                  className="btn py-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  style={{
                    background: "#242424",
                    color: "#F2D58A",
                    border: "1px solid rgba(214,174,85,0.35)",
                    borderRadius: 10,
                  }}
                >
                  <Mail size={18} />
                  Email Seller
                </a>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="btn py-2 d-flex align-items-center justify-content-center gap-2"
                style={{
                  color: "#aaa",
                  background: "transparent",
                  border: "none",
                }}
              >
                <Share2 size={17} />
                Share Vehicle
              </button>
            </div>

            <p
              className="text-center mt-4 mb-0"
              style={{ color: "#777", fontSize: 12 }}
            >
              Always inspect a vehicle and verify its documents before
              completing a transaction.
            </p>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiry && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.8)",
            zIndex: 2000,
            backdropFilter: "blur(8px)",
          }}
          onClick={() => setShowInquiry(false)}
        >
          <div
            className="p-4 w-100"
            style={{
              maxWidth: 480,
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              borderRadius: 18,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="fw-bold mb-0">Make an Inquiry</h5>

              <button
                type="button"
                onClick={() => setShowInquiry(false)}
                className="btn p-1"
                style={{ color: "#aaa" }}
                aria-label="Close inquiry"
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ color: "#999", fontSize: 13 }}>
              Send an inquiry about {vehicle.make} {vehicle.model}.
            </p>

            <form onSubmit={handleInquiry}>
              <textarea
                className="form-control mb-3"
                rows={5}
                placeholder="Write your message..."
                value={inquiryMessage}
                onChange={(event) => setInquiryMessage(event.target.value)}
                required
                style={{
                  background: "#242424",
                  color: "#fff",
                  border: "1px solid #444",
                  resize: "vertical",
                }}
              />

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowInquiry(false)}
                  className="btn flex-fill"
                  style={{
                    background: "#292929",
                    color: "#fff",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn flex-fill fw-semibold"
                  style={{
                    background: gold,
                    color: "#080808",
                  }}
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VehicleDetails;
