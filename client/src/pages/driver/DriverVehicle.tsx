import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FormEvent } from "react";
import {
  CarFront,
  Pencil,
  Save,
  X,
  Camera,
  Fuel,
  Gauge,
  Settings2,
  CalendarDays,
  MapPin,
  Users,
  ShieldCheck,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Wrench,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";
const STORAGE_KEY = "carz_driver_vehicle";

interface DriverVehicle {
  make: string;
  model: string;
  year: string;
  registrationNumber: string;
  bodyType: string;
  color: string;
  fuel: string;
  transmission: string;
  engineCapacity: string;
  mileage: string;
  seats: string;
  location: string;
  serviceDue: string;
  insuranceExpiry: string;
  inspectionExpiry: string;
  description: string;
  vehiclePhoto: string;
}

const initialVehicle: DriverVehicle = {
  make: "Toyota",
  model: "Fielder",
  year: "2019",
  registrationNumber: "",
  bodyType: "Wagon",
  color: "Silver",
  fuel: "Petrol",
  transmission: "Automatic",
  engineCapacity: "1800",
  mileage: "85000",
  seats: "5",
  location: "Kirinyaga County",
  serviceDue: "2027-01-15",
  insuranceExpiry: "2027-03-20",
  inspectionExpiry: "2027-02-10",
  description:
    "Comfortable and well-maintained vehicle suitable for everyday passenger trips.",
  vehiclePhoto: "",
};

function loadVehicle(): DriverVehicle {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored) as Partial<DriverVehicle>;
      return { ...initialVehicle, ...parsed };
    }
  } catch {
    // Fall back to the example vehicle when browser storage is unavailable.
  }

  return initialVehicle;
}

function formatDate(value: string) {
  if (!value) return "Not provided";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDateStatus(value: string) {
  if (!value) {
    return {
      label: "Not provided",
      color: muted,
      background: "rgba(150,150,150,0.12)",
    };
  }

  const target = new Date(`${value}T23:59:59`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysRemaining = Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysRemaining < 0) {
    return {
      label: "Expired",
      color: "#E58C8C",
      background: "rgba(229,100,100,0.12)",
    };
  }

  if (daysRemaining <= 30) {
    return {
      label: "Expiring Soon",
      color: lightGold,
      background: "rgba(214,174,85,0.12)",
    };
  }

  return {
    label: "Valid",
    color: "#75D6A0",
    background: "rgba(75,200,130,0.12)",
  };
}

function DriverVehicle() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [vehicle, setVehicle] = useState<DriverVehicle>(loadVehicle);
  const [draft, setDraft] = useState<DriverVehicle>(() => loadVehicle());
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-vehicle-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-vehicle-card", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const updateField = (field: keyof DriverVehicle, value: string) => {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
    setNotice("");
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Vehicle photo must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("vehiclePhoto", reader.result);
        setPhotoError("");
      }
    };

    reader.onerror = () => {
      setPhotoError("Unable to read this image. Please try another one.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setVehicle(draft);
      setEditing(false);
      setNotice("Your vehicle information has been saved successfully.");
    } catch {
      setNotice(
        "Unable to save vehicle information. The photo may be too large for browser storage.",
      );
    }
  };

  const handleCancel = () => {
    setDraft(vehicle);
    setEditing(false);
    setPhotoError("");
    setNotice("");
  };

  const handleReset = () => {
    setDraft(initialVehicle);
    setNotice("Default example details restored. Save to apply them.");
  };

  const removePhoto = () => {
    updateField("vehiclePhoto", "");
    setPhotoError("");
  };

  const sectionStyle: CSSProperties = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const inputStyle: CSSProperties = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#fff",
    borderRadius: "9px",
    padding: "11px 13px",
    boxShadow: "none",
  };

  const labelStyle: CSSProperties = {
    color: "#D8D8D8",
    fontSize: "0.85rem",
    fontWeight: 600,
    marginBottom: "8px",
  };

  const dateCards = [
    {
      label: "Insurance Expiry",
      value: vehicle.insuranceExpiry,
      icon: ShieldCheck,
    },
    {
      label: "Inspection Expiry",
      value: vehicle.inspectionExpiry,
      icon: ClipboardCheck,
    },
    {
      label: "Next Service Due",
      value: vehicle.serviceDue,
      icon: Wrench,
    },
  ];

  const specificationCards = [
    {
      label: "Manufacturing Year",
      value: vehicle.year || "Not provided",
      icon: CalendarDays,
    },
    {
      label: "Body Type",
      value: vehicle.bodyType || "Not provided",
      icon: CarFront,
    },
    {
      label: "Fuel Type",
      value: vehicle.fuel || "Not provided",
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: vehicle.transmission || "Not provided",
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: vehicle.engineCapacity
        ? `${vehicle.engineCapacity} cc`
        : "Not provided",
      icon: Gauge,
    },
    {
      label: "Passenger Seats",
      value: vehicle.seats || "Not provided",
      icon: Users,
    },
    {
      label: "Mileage",
      value: vehicle.mileage
        ? `${Number(vehicle.mileage).toLocaleString("en-KE")} km`
        : "Not provided",
      icon: Clock3,
    },
    {
      label: "Operating Location",
      value: vehicle.location || "Not provided",
      icon: MapPin,
    },
  ];

  return (
    <div ref={pageRef} className="driver-vehicle-page text-white">
      {/* Header */}
      <div className="driver-vehicle-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / MY VEHICLE
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">My Vehicle</h2>
            <p className="mb-0" style={{ color: muted }}>
              Manage the vehicle registered to your driver account.
            </p>
          </div>

          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setDraft(vehicle);
                setEditing(true);
                setNotice("");
              }}
              className="btn d-flex align-items-center gap-2 fw-semibold"
              style={{
                background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                color: "#111",
                borderRadius: "9px",
              }}
            >
              <Pencil size={16} />
              Edit Vehicle Details
            </button>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="btn d-flex align-items-center gap-2"
                style={{
                  background: "#292929",
                  color: "#ddd",
                  border: "1px solid #414141",
                  borderRadius: "9px",
                }}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                form="driver-vehicle-form"
                className="btn d-flex align-items-center gap-2 fw-semibold"
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "9px",
                }}
              >
                <Save size={16} />
                Save Vehicle
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div
          className="d-flex align-items-start gap-2 p-3 mb-4"
          style={{
            background: notice.startsWith("Unable")
              ? "rgba(229,100,100,0.08)"
              : "rgba(75,200,130,0.07)",
            border: notice.startsWith("Unable")
              ? "1px solid rgba(229,100,100,0.25)"
              : "1px solid rgba(75,200,130,0.22)",
            borderRadius: "10px",
          }}
        >
          {notice.startsWith("Unable") ? (
            <AlertCircle size={17} color="#E58C8C" />
          ) : (
            <CheckCircle2 size={17} color="#75D6A0" />
          )}
          <small
            style={{
              color: notice.startsWith("Unable") ? "#E58C8C" : "#75D6A0",
            }}
          >
            {notice}
          </small>
        </div>
      )}

      {/* Vehicle summary */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-8">
          <section
            className="driver-vehicle-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="row g-4 align-items-center">
              <div className="col-12 col-md-5">
                <div
                  className="position-relative d-flex align-items-center justify-content-center"
                  style={{
                    minHeight: "220px",
                    background:
                      "linear-gradient(135deg, rgba(214,174,85,0.14), rgba(214,174,85,0.025))",
                    border: "1px solid rgba(214,174,85,0.15)",
                    borderRadius: "13px",
                    overflow: "hidden",
                  }}
                >
                  {vehicle.vehiclePhoto ? (
                    <img
                      src={vehicle.vehiclePhoto}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <CarFront size={110} strokeWidth={1} color={lightGold} />
                  )}

                  <span
                    className="position-absolute top-0 start-0 m-3 badge"
                    style={{
                      background: "rgba(75,200,130,0.16)",
                      color: "#75D6A0",
                      border: "1px solid rgba(75,200,130,0.3)",
                    }}
                  >
                    Driver Vehicle
                  </span>
                </div>
              </div>

              <div className="col-12 col-md-7">
                <div
                  className="small fw-bold mb-2"
                  style={{ color: gold, letterSpacing: "1.5px" }}
                >
                  REGISTERED VEHICLE
                </div>

                <h3 className="fw-bold mb-2">
                  {vehicle.make} {vehicle.model}
                </h3>

                <p className="mb-3" style={{ color: muted }}>
                  {vehicle.year} · {vehicle.color} · {vehicle.bodyType}
                </p>

                <div
                  className="d-inline-flex align-items-center gap-2 px-3 py-2 mb-3"
                  style={{
                    background: "rgba(214,174,85,0.1)",
                    border: "1px solid rgba(214,174,85,0.25)",
                    borderRadius: "9px",
                    color: lightGold,
                  }}
                >
                  <CarFront size={16} />
                  <span className="small fw-semibold">
                    {vehicle.registrationNumber || "Registration not added"}
                  </span>
                </div>

                <div className="d-flex flex-wrap gap-3">
                  <div>
                    <small className="d-block" style={{ color: muted }}>
                      Passenger Capacity
                    </small>
                    <strong>{vehicle.seats || "—"} Seats</strong>
                  </div>

                  <div>
                    <small className="d-block" style={{ color: muted }}>
                      Operating Location
                    </small>
                    <strong>{vehicle.location || "Not provided"}</strong>
                  </div>
                </div>

                {editing && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="btn btn-sm d-inline-flex align-items-center gap-2"
                      style={{
                        background: "#292929",
                        color: lightGold,
                        border: "1px solid rgba(214,174,85,0.25)",
                      }}
                    >
                      <Camera size={15} />
                      Change Vehicle Photo
                    </button>

                    {vehicle.vehiclePhoto && (
                      <button
                        type="button"
                        onClick={removePhoto}
                        className="btn btn-sm ms-2"
                        style={{ color: "#E58C8C" }}
                      >
                        Remove Photo
                      </button>
                    )}

                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handlePhotoChange}
                    />

                    {photoError && (
                      <small
                        className="d-block mt-2"
                        style={{ color: "#F07878" }}
                      >
                        {photoError}
                      </small>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section
            className="driver-vehicle-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <ShieldCheck color={gold} size={21} />
              <h6 className="fw-bold mb-0">Vehicle Record</h6>
            </div>

            <div
              className="d-flex align-items-center justify-content-between py-3"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <small style={{ color: muted }}>Registration details</small>
              <span
                className="small fw-semibold"
                style={{
                  color: vehicle.registrationNumber ? "#75D6A0" : lightGold,
                }}
              >
                {vehicle.registrationNumber ? "Added" : "Incomplete"}
              </span>
            </div>

            <div
              className="d-flex align-items-center justify-content-between py-3"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <small style={{ color: muted }}>Vehicle specifications</small>
              <span className="small fw-semibold" style={{ color: "#75D6A0" }}>
                Available
              </span>
            </div>

            <div className="d-flex align-items-center justify-content-between py-3">
              <small style={{ color: muted }}>Photo</small>
              <span
                className="small fw-semibold"
                style={{
                  color: vehicle.vehiclePhoto ? "#75D6A0" : muted,
                }}
              >
                {vehicle.vehiclePhoto ? "Uploaded" : "Not uploaded"}
              </span>
            </div>

            <div
              className="mt-3 p-3"
              style={{
                background: "rgba(214,174,85,0.06)",
                border: "1px solid rgba(214,174,85,0.14)",
                borderRadius: "10px",
              }}
            >
              <small style={{ color: muted, lineHeight: 1.6 }}>
                Keep your vehicle information accurate so passengers know what
                vehicle to expect.
              </small>
            </div>
          </section>
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <form id="driver-vehicle-form" onSubmit={handleSave} className="mb-4">
          <section
            className="driver-vehicle-card p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-4">
              <Pencil color={gold} size={21} />
              <div>
                <h5 className="fw-bold mb-1">Edit Vehicle Information</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Update the details of the vehicle you use for rides.
                </p>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Vehicle Make *
                </label>
                <input
                  className="form-control"
                  required
                  value={draft.make}
                  onChange={(event) => updateField("make", event.target.value)}
                  placeholder="e.g. Toyota"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Vehicle Model *
                </label>
                <input
                  className="form-control"
                  required
                  value={draft.model}
                  onChange={(event) => updateField("model", event.target.value)}
                  placeholder="e.g. Fielder"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Manufacturing Year *
                </label>
                <input
                  type="number"
                  min="1980"
                  max="2027"
                  required
                  className="form-control"
                  value={draft.year}
                  onChange={(event) => updateField("year", event.target.value)}
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Registration Number *
                </label>
                <input
                  className="form-control"
                  required
                  value={draft.registrationNumber}
                  onChange={(event) =>
                    updateField("registrationNumber", event.target.value)
                  }
                  placeholder="e.g. KDA 123A"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Body Type *
                </label>
                <select
                  className="form-select"
                  required
                  value={draft.bodyType}
                  onChange={(event) =>
                    updateField("bodyType", event.target.value)
                  }
                  style={inputStyle}
                >
                  <option value="">Select body type</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Wagon">Wagon</option>
                  <option value="Van">Van</option>
                  <option value="Pickup">Pickup</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Exterior Colour
                </label>
                <input
                  className="form-control"
                  value={draft.color}
                  onChange={(event) => updateField("color", event.target.value)}
                  placeholder="e.g. Silver"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Fuel Type *
                </label>
                <select
                  className="form-select"
                  required
                  value={draft.fuel}
                  onChange={(event) => updateField("fuel", event.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select fuel type</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                  <option value="LPG">LPG</option>
                </select>
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Transmission *
                </label>
                <select
                  className="form-select"
                  required
                  value={draft.transmission}
                  onChange={(event) =>
                    updateField("transmission", event.target.value)
                  }
                  style={inputStyle}
                >
                  <option value="">Select transmission</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                  <option value="CVT">CVT</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Engine Capacity (cc)
                </label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={draft.engineCapacity}
                  onChange={(event) =>
                    updateField("engineCapacity", event.target.value)
                  }
                  placeholder="e.g. 1800"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Current Mileage (km)
                </label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={draft.mileage}
                  onChange={(event) =>
                    updateField("mileage", event.target.value)
                  }
                  placeholder="e.g. 85000"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Passenger Capacity *
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  className="form-control"
                  value={draft.seats}
                  onChange={(event) => updateField("seats", event.target.value)}
                  placeholder="e.g. 5"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-4">
                <label className="form-label" style={labelStyle}>
                  Operating Location *
                </label>
                <input
                  className="form-control"
                  required
                  value={draft.location}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  placeholder="e.g. Kirinyaga County"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" style={labelStyle}>
                  Insurance Expiry Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={draft.insuranceExpiry}
                  onChange={(event) =>
                    updateField("insuranceExpiry", event.target.value)
                  }
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" style={labelStyle}>
                  Inspection Expiry Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={draft.inspectionExpiry}
                  onChange={(event) =>
                    updateField("inspectionExpiry", event.target.value)
                  }
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" style={labelStyle}>
                  Next Service Due
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={draft.serviceDue}
                  onChange={(event) =>
                    updateField("serviceDue", event.target.value)
                  }
                  style={inputStyle}
                />
              </div>

              <div className="col-12">
                <label className="form-label" style={labelStyle}>
                  Vehicle Description
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  maxLength={800}
                  value={draft.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe your vehicle's condition and passenger features..."
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                  }}
                />
              </div>
            </div>

            <div
              className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3"
              style={{ borderTop: "1px solid #303030" }}
            >
              <button
                type="button"
                onClick={handleReset}
                className="btn d-flex align-items-center gap-2"
                style={{
                  background: "#292929",
                  color: "#ccc",
                  border: "1px solid #414141",
                  borderRadius: "9px",
                }}
              >
                <RotateCcw size={15} />
                Restore Example Details
              </button>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn"
                  style={{
                    background: "#292929",
                    color: "#ddd",
                    borderRadius: "9px",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn d-flex align-items-center gap-2 fw-semibold"
                  style={{
                    background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                    color: "#111",
                    borderRadius: "9px",
                  }}
                >
                  <Save size={16} />
                  Save Vehicle
                </button>
              </div>
            </div>
          </section>
        </form>
      )}

      {/* Specifications */}
      <section
        className="driver-vehicle-card p-3 p-lg-4 mb-4"
        style={sectionStyle}
      >
        <div className="d-flex align-items-center gap-2 mb-4">
          <Settings2 color={gold} size={21} />
          <div>
            <h5 className="fw-bold mb-1">Vehicle Specifications</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Technical information about your registered vehicle.
            </p>
          </div>
        </div>

        <div className="row g-3">
          {specificationCards.map((item) => {
            const Icon = item.icon;

            return (
              <div className="col-12 col-sm-6 col-lg-3" key={item.label}>
                <div
                  className="d-flex align-items-center gap-3 p-3 h-100"
                  style={{
                    background: "#151515",
                    border: "1px solid #303030",
                    borderRadius: "10px",
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 39,
                      height: 39,
                      borderRadius: "10px",
                      background: "rgba(214,174,85,0.1)",
                      color: gold,
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="overflow-hidden">
                    <small className="d-block" style={{ color: muted }}>
                      {item.label}
                    </small>
                    <div className="small fw-semibold text-truncate mt-1">
                      {item.value}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Document dates */}
      <section className="driver-vehicle-card p-3 p-lg-4" style={sectionStyle}>
        <div className="d-flex align-items-center gap-2 mb-4">
          <FileText color={gold} size={21} />
          <div>
            <h5 className="fw-bold mb-1">Vehicle Compliance & Maintenance</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Keep track of important vehicle dates.
            </p>
          </div>
        </div>

        <div className="row g-3">
          {dateCards.map((item) => {
            const Icon = item.icon;
            const status = getDateStatus(item.value);

            return (
              <div className="col-12 col-md-4" key={item.label}>
                <div
                  className="p-3 h-100"
                  style={{
                    background: "#151515",
                    border: "1px solid #303030",
                    borderRadius: "11px",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                    <div
                      className="d-flex align-items-center justify-content-center"
                      style={{
                        width: 39,
                        height: 39,
                        borderRadius: "10px",
                        background: "rgba(214,174,85,0.1)",
                        color: gold,
                      }}
                    >
                      <Icon size={18} />
                    </div>

                    <span
                      className="badge"
                      style={{
                        color: status.color,
                        background: status.background,
                      }}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="small fw-semibold mb-1">{item.label}</div>

                  <div style={{ color: lightGold }}>
                    {formatDate(item.value)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="d-flex align-items-start gap-2 mt-4 p-3"
          style={{
            background: "rgba(214,174,85,0.06)",
            border: "1px solid rgba(214,174,85,0.16)",
            borderRadius: "10px",
          }}
        >
          <AlertCircle size={17} color={gold} className="flex-shrink-0 mt-1" />
          <small style={{ color: muted, lineHeight: 1.6 }}>
            These dates are reminders entered by the driver. They do not replace
            official document verification or a vehicle inspection. Actual
            compliance checks will be handled through the platform's
            verification process.
          </small>
        </div>
      </section>

      {/* Demo data note */}
      <div
        className="d-flex align-items-start gap-2 mt-4 p-3"
        style={{
          background: "rgba(214,174,85,0.06)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: "10px",
        }}
      >
        <AlertCircle size={17} color={gold} className="flex-shrink-0 mt-1" />
        <small style={{ color: muted, lineHeight: 1.6 }}>
          The Toyota Fielder details are sample information for development.
          Vehicle edits and the uploaded photo are saved in this browser only.
          The actual registered vehicle, ownership checks and document
          verification will be connected to the driver account through the
          backend.
        </small>
      </div>
    </div>
  );
}

export default DriverVehicle;
