import { useEffect, useRef, useState } from "react";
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
  Phone,
  Share2,
  CheckCircle2,
} from "lucide-react";
import gsap from "gsap";

import { vehicles, LISTING_VEHICLE_ID_OFFSET } from "./ExploreVehicles";
import { useListings } from "../../context/ListingsContext";

function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const { getListingById } = useListings();

  const vehicleId = Number(id);
  const isSellerListing = vehicleId >= LISTING_VEHICLE_ID_OFFSET;

  const sellerListing = isSellerListing
    ? getListingById(vehicleId - LISTING_VEHICLE_ID_OFFSET)
    : undefined;

  const sellerVehicle = sellerListing
    ? {
        id: LISTING_VEHICLE_ID_OFFSET + sellerListing.id,
        name: sellerListing.name,
        make: sellerListing.make,
        model: sellerListing.model,
        year: sellerListing.year,
        price: sellerListing.price,
        location: sellerListing.location,
        category: sellerListing.category,
        mileage: sellerListing.mileage,
        image: sellerListing.image,
        images: sellerListing.images?.length
          ? sellerListing.images
          : [sellerListing.image],
        condition: sellerListing.condition,
        fuel: sellerListing.fuel,
        transmission: sellerListing.transmission,
        engineCapacity: sellerListing.engineCapacity,
        description: sellerListing.description,
      }
    : undefined;

  const vehicle =
    sellerVehicle ?? vehicles.find((item) => item.id === vehicleId);

  const [saved, setSaved] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState("");

  useEffect(() => {
    if (!pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".vehicle-detail-animate", {
        opacity: 0,
        y: 30,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [id]);

  useEffect(() => {
    setActiveImage(0);
    setSaved(false);
  }, [id]);

  if (!vehicle) {
    return (
      <div
        className="container-fluid d-flex flex-column align-items-center justify-content-center text-center"
        style={{
          minHeight: "75vh",
          background: "#080808",
          color: "#F5F5F5",
        }}
      >
        <CarFront size={65} color="#D6AE55" />

        <h2 className="fw-bold mt-4">Vehicle Not Found</h2>

        <p style={{ color: "#999" }}>
          This vehicle may have been removed or is no longer available.
        </p>

        <button
          className="btn mt-3 px-4 py-2 fw-semibold"
          onClick={() => navigate("/dashboard/vehicles")}
          style={{
            background: "linear-gradient(135deg, #F2D58A, #B88932)",
            color: "#080808",
            border: "none",
          }}
        >
          Back to Explore Vehicles
        </button>
      </div>
    );
  }

  const galleryImages =
    "images" in vehicle && vehicle.images?.length
      ? vehicle.images
      : [vehicle.image, vehicle.image, vehicle.image];

  const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

  const description =
    "description" in vehicle && vehicle.description
      ? vehicle.description
      : `Explore this ${vehicle.year} ${vehicle.name}, available in ${
          vehicle.location
        }. This vehicle is listed as ${vehicle.condition.toLowerCase()} and features ${
          vehicle.transmission
        } transmission with ${vehicle.fuel.toLowerCase()} fuel. Contact the seller to confirm the vehicle's condition, availability, inspection arrangements and any additional details before making a purchase.`;

  const handleInquiry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!inquiryMessage.trim()) return;

    alert("Your inquiry has been submitted successfully! (Demo)");

    setInquiryMessage("");
    setShowInquiry(false);
  };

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
          onClick={() => navigate("/dashboard/vehicles")}
          className="btn d-inline-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.25)",
            color: "#D6AE55",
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
                src={galleryImages[activeImage] || vehicle.image}
                alt={vehicle.name}
                className="w-100 h-100"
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
                {vehicle.condition}
              </span>

              <button
                onClick={() => setSaved(!saved)}
                className="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: 43,
                  height: 43,
                  background: "rgba(8,8,8,0.85)",
                  border: "1px solid rgba(214,174,85,0.3)",
                  color: saved ? "#D6AE55" : "#fff",
                }}
                aria-label="Save vehicle"
              >
                <Heart size={20} fill={saved ? "#D6AE55" : "none"} />
              </button>
            </div>

            {/* Gallery Thumbnails */}
            <div className="d-flex gap-3 mt-3 flex-wrap">
              {galleryImages.map((image, index) => (
                <button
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
                    alt={`${vehicle.name} view ${index + 1}`}
                    className="w-100 h-100"
                    style={{ objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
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
              {[
                {
                  icon: <CalendarDays size={20} />,
                  label: "Year",
                  value: vehicle.year,
                },
                {
                  icon: <Gauge size={20} />,
                  label: "Mileage",
                  value: `${vehicle.mileage.toLocaleString()} km`,
                },
                {
                  icon: <Fuel size={20} />,
                  label: "Fuel Type",
                  value: vehicle.fuel,
                },
                {
                  icon: <Settings2 size={20} />,
                  label: "Transmission",
                  value: vehicle.transmission,
                },
                {
                  icon: <CarFront size={20} />,
                  label: "Category",
                  value: vehicle.category,
                },
                {
                  icon: <MapPin size={20} />,
                  label: "Location",
                  value: vehicle.location,
                },
              ].map((spec, index) => (
                <div className="col-6 col-md-4" key={index}>
                  <div className="d-flex gap-2 align-items-start">
                    <span style={{ color: "#D6AE55" }}>{spec.icon}</span>

                    <div>
                      <small style={{ color: "#888" }}>{spec.label}</small>
                      <p className="fw-semibold mb-0 mt-1">{spec.value}</p>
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

            <p className="mb-0" style={{ color: "#aaa", lineHeight: 1.9 }}>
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
                  color: "#D6AE55",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {vehicle.category}
              </span>

              <span
                className="d-flex align-items-center gap-1"
                style={{ color: "#72C98B", fontSize: 12 }}
              >
                <CheckCircle2 size={15} />
                Listed Vehicle
              </span>
            </div>

            <h2 className="fw-bold mb-2">{vehicle.name}</h2>

            <div className="d-flex align-items-center gap-2 mb-4">
              <MapPin size={16} color="#D6AE55" />
              <span style={{ color: "#aaa" }}>{vehicle.location}, Kenya</span>
            </div>

            <h2 className="fw-bold mb-4" style={{ color: "#F2D58A" }}>
              {formatPrice(vehicle.price)}
            </h2>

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
                    background: "rgba(214,174,85,0.15)",
                    color: "#D6AE55",
                  }}
                >
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <h6 className="mb-1 fw-semibold">
                    {isSellerListing
                      ? "CaRz Marketplace Seller"
                      : "CaRz Seller"}
                  </h6>

                  <small style={{ color: "#999" }}>
                    {isSellerListing ? "Seller listing" : "Demo seller profile"}
                  </small>
                </div>
              </div>
            </div>

            <hr style={{ borderColor: "#333" }} />

            {/* Actions */}
            <div className="d-grid gap-3 mt-4">
              <button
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

              <button
                onClick={() =>
                  alert(
                    "Seller contact will be available after backend integration.",
                  )
                }
                className="btn py-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "#242424",
                  color: "#F2D58A",
                  border: "1px solid rgba(214,174,85,0.35)",
                  borderRadius: 10,
                }}
              >
                <Phone size={18} />
                Contact Seller
              </button>

              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: vehicle.name,
                      text: `Check out this ${vehicle.name} on CaRz.`,
                      url: window.location.href,
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Vehicle link copied!");
                  }
                }}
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
            <h5 className="fw-bold mb-2">Make an Inquiry</h5>

            <p style={{ color: "#999", fontSize: 13 }}>
              Send an inquiry about {vehicle.name}.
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
                    background: "#D6AE55",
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
