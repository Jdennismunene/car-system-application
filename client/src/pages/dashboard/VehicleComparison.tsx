import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  X,
  CheckCircle2,
  Gauge,
  Fuel,
  Settings2,
  MapPin,
  CalendarDays,
  Scale,
} from "lucide-react";
import gsap from "gsap";

import { vehicles, LISTING_VEHICLE_ID_OFFSET } from "./ExploreVehicles";

import { useListings } from "../../context/ListingsContext";

function VehicleComparison() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const { listings } = useListings();

  // Read selected vehicle IDs from the URL.
  const selectedIds = (searchParams.get("ids") || "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isFinite(id) && id > 0);

  const uniqueIds = [...new Set(selectedIds)].slice(0, 3);

  // Include original demo vehicles and active seller listings.
  const sellerVehicles = listings
    .filter((listing) => listing.status === "Active")
    .map((listing) => ({
      id: LISTING_VEHICLE_ID_OFFSET + listing.id,
      name: listing.name,
      brand: listing.make,
      year: listing.year,
      category: listing.category,
      price: listing.price,
      mileage: listing.mileage,
      fuel: listing.fuel,
      transmission: listing.transmission,
      location: listing.location,
      condition: listing.condition,
      image: listing.image,
    }));

  const marketplaceVehicles = [...vehicles, ...sellerVehicles];

  const selectedVehicles = uniqueIds
    .map((id) => marketplaceVehicles.find((vehicle) => vehicle.id === id))
    .filter((vehicle) => vehicle !== undefined);

  useEffect(() => {
    if (!pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".comparison-animate", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

  const removeVehicle = (id: number) => {
    const updatedIds = uniqueIds.filter((item) => item !== id);

    if (updatedIds.length === 0) {
      setSearchParams({});
      return;
    }

    setSearchParams({ ids: updatedIds.join(",") });
  };

  type ComparisonVehicle = (typeof vehicles)[number];

  const comparisonRows = [
    {
      label: "Price",
      icon: <Scale size={17} />,
      value: (vehicle: ComparisonVehicle) => formatPrice(vehicle.price),
    },
    {
      label: "Manufacturing Year",
      icon: <CalendarDays size={17} />,
      value: (vehicle: ComparisonVehicle) => String(vehicle.year),
    },
    {
      label: "Mileage",
      icon: <Gauge size={17} />,
      value: (vehicle: ComparisonVehicle) =>
        `${vehicle.mileage.toLocaleString()} km`,
    },
    {
      label: "Fuel Type",
      icon: <Fuel size={17} />,
      value: (vehicle: ComparisonVehicle) => vehicle.fuel,
    },
    {
      label: "Transmission",
      icon: <Settings2 size={17} />,
      value: (vehicle: ComparisonVehicle) => vehicle.transmission,
    },
    {
      label: "Category",
      icon: <CarFront size={17} />,
      value: (vehicle: ComparisonVehicle) => vehicle.category,
    },
    {
      label: "Location",
      icon: <MapPin size={17} />,
      value: (vehicle: ComparisonVehicle) => vehicle.location,
    },
    {
      label: "Condition",
      icon: <CheckCircle2 size={17} />,
      value: (vehicle: ComparisonVehicle) => vehicle.condition,
    },
  ];

  const getLowestPriceId = () => {
    if (selectedVehicles.length < 2) return null;

    return [...selectedVehicles].sort((a, b) => a.price - b.price)[0].id;
  };

  const lowestPriceId = getLowestPriceId();

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#F5F5F5",
      }}
    >
      {/* Header */}
      <div className="comparison-animate d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <button
            onClick={() => navigate("/dashboard/vehicles")}
            className="btn d-inline-flex align-items-center gap-2 mb-3"
            style={{
              background: "#171717",
              color: "#D6AE55",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: 9,
            }}
          >
            <ArrowLeft size={16} />
            Back to Explore
          </button>

          <h2 className="fw-bold mb-2">
            Compare <span style={{ color: "#D6AE55" }}>Vehicles</span>
          </h2>

          <p className="mb-0" style={{ color: "#999" }}>
            Compare specifications, prices and features before making your
            decision.
          </p>
        </div>

        <div
          className="px-3 py-2 rounded-3"
          style={{
            background: "rgba(214,174,85,0.1)",
            color: "#F2D58A",
            border: "1px solid rgba(214,174,85,0.2)",
          }}
        >
          <Scale size={17} className="me-2" />
          {selectedVehicles.length} of 3 vehicles
        </div>
      </div>

      {selectedVehicles.length === 0 ? (
        <div
          className="comparison-animate text-center p-5 mt-5"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.15)",
            borderRadius: 18,
          }}
        >
          <CarFront size={55} color="#D6AE55" />

          <h4 className="fw-bold mt-4">No Vehicles Selected</h4>

          <p style={{ color: "#999" }}>
            Head to Explore Vehicles and select the cars you want to compare.
          </p>

          <button
            onClick={() => navigate("/dashboard/vehicles")}
            className="btn px-4 py-2 mt-2 fw-semibold"
            style={{
              background: "linear-gradient(135deg, #F2D58A, #B88932)",
              color: "#080808",
              border: "none",
            }}
          >
            Explore Vehicles
          </button>
        </div>
      ) : (
        <>
          {/* Vehicle Cards */}
          <div className="row g-3 comparison-animate">
            {selectedVehicles.map((vehicle) => (
              <div className="col-12 col-md-6 col-xl-4" key={vehicle.id}>
                <div
                  className="position-relative h-100 overflow-hidden"
                  style={{
                    background: "#171717",
                    border: "1px solid rgba(214,174,85,0.2)",
                    borderRadius: 16,
                  }}
                >
                  <button
                    onClick={() => removeVehicle(vehicle.id)}
                    className="btn position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 34,
                      height: 34,
                      zIndex: 2,
                      background: "rgba(8,8,8,0.85)",
                      border: "1px solid #555",
                      color: "#fff",
                    }}
                    aria-label={`Remove ${vehicle.name}`}
                  >
                    <X size={17} />
                  </button>

                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-100"
                    style={{
                      height: 210,
                      objectFit: "cover",
                    }}
                  />

                  <div className="p-3">
                    <span
                      className="small fw-semibold"
                      style={{ color: "#D6AE55" }}
                    >
                      {vehicle.condition}
                    </span>

                    <h5 className="fw-bold mt-2 mb-2">{vehicle.name}</h5>

                    <h5 className="fw-bold mb-3" style={{ color: "#F2D58A" }}>
                      {formatPrice(vehicle.price)}
                    </h5>

                    {lowestPriceId === vehicle.id && (
                      <span
                        className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                        style={{
                          background: "rgba(114,201,139,0.12)",
                          color: "#72C98B",
                          fontSize: 11,
                        }}
                      >
                        <CheckCircle2 size={13} />
                        Lowest listed price
                      </span>
                    )}

                    <button
                      onClick={() =>
                        navigate(`/dashboard/vehicles/${vehicle.id}`)
                      }
                      className="btn w-100 mt-3"
                      style={{
                        background: "#242424",
                        border: "1px solid rgba(214,174,85,0.3)",
                        color: "#F2D58A",
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div
            className="comparison-animate mt-4 p-3 p-md-4"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.15)",
              borderRadius: 16,
            }}
          >
            <h5 className="fw-bold mb-4">Detailed Comparison</h5>

            <div className="table-responsive">
              <table
                className="table align-middle mb-0"
                style={
                  {
                    minWidth: 550,
                    color: "#F5F5F5",
                    "--bs-table-bg": "transparent",
                    "--bs-table-color": "#F5F5F5",
                    "--bs-table-border-color": "#303030",
                  } as React.CSSProperties
                }
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        color: "#999",
                        minWidth: 150,
                        fontWeight: 500,
                      }}
                    >
                      Specification
                    </th>

                    {selectedVehicles.map((vehicle) => (
                      <th
                        key={vehicle.id}
                        style={{
                          color: "#F2D58A",
                          minWidth: 150,
                        }}
                      >
                        {vehicle.name}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span style={{ color: "#D6AE55" }}>{row.icon}</span>

                          <span style={{ color: "#aaa" }}>{row.label}</span>
                        </div>
                      </td>

                      {selectedVehicles.map((vehicle) => (
                        <td key={vehicle.id} className="fw-semibold">
                          {row.value(vehicle as ComparisonVehicle)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="comparison-animate d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
            <p className="mb-0" style={{ color: "#999" }}>
              You can remove vehicles above to update your comparison.
            </p>

            <button
              onClick={() => navigate("/dashboard/vehicles")}
              className="btn px-4 py-2 fw-semibold"
              style={{
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#080808",
                border: "none",
              }}
            >
              Add More Vehicles
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default VehicleComparison;
