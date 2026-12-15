
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, CSSProperties, ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  Save,
  X,
  Upload,
  ImagePlus,
  Trash2,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  CalendarDays,
  CheckCircle2,
  Eye,
} from "lucide-react";
import gsap from "gsap";
import { api } from "../../services/api";

const gold = "#D6AE55";
const dark = "#080808";
const panel = "#171717";
const muted = "#A1A1AA";

interface VehicleForm {
  make: string;
  model: string;
  year: string;
  condition: string;
  category: string;
  price: string;
  mileage: string;
  fuel: string;
  transmission: string;
  engineCapacity: string;
  location: string;
  description: string;
}

interface ApiPhoto {
  id: number;
  image?: string;
  image_url?: string;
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
  price: number | string;
  mileage_km?: number;
  fuel_type: string;
  transmission: string;
  engine_capacity_cc?: number;
  county?: string;
  town?: string;
  location?: string;
  description: string;
  photos?: ApiPhoto[];
}

interface VehiclePhoto {
  id: number;
  url: string;
  isNew: boolean;
  file?: File;
}

const emptyForm: VehicleForm = {
  make: "",
  model: "",
  year: "",
  condition: "FOREIGN_USED",
  category: "SUV",
  price: "",
  mileage: "",
  fuel: "PETROL",
  transmission: "AUTOMATIC",
  engineCapacity: "",
  location: "",
  description: "",
};

const inputStyle: CSSProperties = {
  background: "#101010",
  border: "1px solid #333",
  color: "#F5F5F5",
  borderRadius: 9,
  padding: "12px 14px",
};

const labelStyle: CSSProperties = {
  color: "#D4D4D8",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 8,
};

const displayLocation = (vehicle: ApiVehicle) =>
  [vehicle.town, vehicle.county].filter(Boolean).join(", ") ||
  vehicle.location ||
  "";

function EditVehicle() {
  const navigate = useNavigate();
  const { id } = useParams();

  const listingId = Number(id);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const [form, setForm] = useState<VehicleForm>(emptyForm);
  const [photos, setPhotos] = useState<VehiclePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchVehicle = useCallback(async () => {
    if (!Number.isInteger(listingId) || listingId <= 0) {
      setError("Invalid vehicle listing ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const vehicle = await api.get<ApiVehicle>(
        `/vehicles/${listingId}/`,
      );

      setForm({
        make: vehicle.make ?? "",
        model: vehicle.model ?? "",
        year: String(vehicle.year ?? ""),
        condition: vehicle.condition ?? "FOREIGN_USED",
        category: vehicle.body_type ?? "SUV",
        price: String(vehicle.price ?? ""),
        mileage: String(vehicle.mileage_km ?? 0),
        fuel: vehicle.fuel_type ?? "PETROL",
        transmission: vehicle.transmission ?? "AUTOMATIC",
        engineCapacity: String(vehicle.engine_capacity_cc ?? ""),
        location: displayLocation(vehicle),
        description: vehicle.description ?? "",
      });

      setPhotos(
        (vehicle.photos ?? [])
          .map((photo) => ({
            id: photo.id,
            url: photo.image_url ?? photo.image ?? "",
            isNew: false,
          }))
          .filter((photo) => Boolean(photo.url)),
      );
    } catch (err) {
      console.error("Failed to load vehicle:", err);
      setError(
        "Unable to load this vehicle. Make sure you are logged in as its owner.",
      );
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    void fetchVehicle();
  }, [fetchVehicle]);

  useEffect(() => {
    if (loading || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".edit-heading", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".edit-panel", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [loading]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const updateField = (field: keyof VehicleForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    const remaining = 10 - photos.length;

    if (remaining <= 0) {
      setError("You can upload a maximum of 10 photos.");
      event.target.value = "";
      return;
    }

    const validFiles = files
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remaining);

    const newPhotos = validFiles.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);

      return {
        id: Date.now() + Math.random(),
        url,
        isNew: true,
        file,
      };
    });

    setPhotos((previous) => [...previous, ...newPhotos]);

    if (validFiles.length !== files.length) {
      setError("Some files were skipped. Only image files are accepted, with a maximum of 10 photos.");
    } else {
      setError("");
    }

    event.target.value = "";
  };

  const removePhoto = (photoId: number) => {
    const photo = photos.find((item) => item.id === photoId);

    // The current backend does not expose a photo-delete endpoint.
    // Existing server photos therefore cannot be deleted from this form.
    if (!photo?.isNew) return;

    URL.revokeObjectURL(photo.url);
    previewUrlsRef.current = previewUrlsRef.current.filter(
      (url) => url !== photo.url,
    );

    setPhotos((previous) =>
      previous.filter((item) => item.id !== photoId),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    if (!form.make.trim() || !form.model.trim() || !form.location.trim()) {
      setError("Please complete all required vehicle details.");
      return;
    }

    const year = Number(form.year);
    const price = Number(form.price);
    const mileage = Number(form.mileage);
    const engineCapacity = Number(form.engineCapacity || 0);

    if (
      !Number.isInteger(year) ||
      year < 1980 ||
      year > new Date().getFullYear()
    ) {
      setError("Please enter a valid manufacturing year.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid selling price.");
      return;
    }

    if (!Number.isFinite(mileage) || mileage < 0) {
      setError("Please enter valid vehicle mileage.");
      return;
    }

    if (!Number.isFinite(engineCapacity) || engineCapacity < 0) {
      setError("Please enter a valid engine capacity.");
      return;
    }

    if (photos.length === 0) {
      setError("Please keep at least one vehicle photo.");
      return;
    }

    if (photos.length > 10) {
      setError("You can have a maximum of 10 vehicle photos.");
      return;
    }

    if (form.description.trim().length < 20) {
      setError("Description must contain at least 20 characters.");
      return;
    }

    const locationParts = form.location
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    try {
      setSaving(true);

      // Update the vehicle's actual database record.
      await api.patch(`/vehicles/${listingId}/`, {
        make: form.make.trim(),
        model: form.model.trim(),
        year,
        condition: form.condition,
        body_type: form.category,
        price,
        mileage_km: mileage,
        fuel_type: form.fuel,
        transmission: form.transmission,
        engine_capacity_cc: engineCapacity,
        location: form.location.trim(),
        ...(locationParts.length > 1
          ? {
              town: locationParts[0],
              county: locationParts.slice(1).join(", "),
            }
          : {}),
        description: form.description.trim(),
      });

      // Upload newly selected photos separately.
      const newFiles = photos
        .filter((photo) => photo.isNew && photo.file)
        .map((photo) => photo.file as File);

      if (newFiles.length > 0) {
        const photoData = new FormData();

        newFiles.forEach((file) => {
          photoData.append("images", file);
        });

        try {
          await api.upload(
            `/vehicles/${listingId}/photos/`,
            photoData,
          );
        } catch (photoError) {
          console.error("Vehicle details saved, but photo upload failed:", photoError);
          setError(
            "Vehicle details were saved, but some new photos could not be uploaded. Please try adding the photos again.",
          );
          return;
        }
      }

      setSuccess("Your vehicle listing has been updated successfully!");

      setTimeout(() => {
        navigate("/dashboard/listings");
      }, 900);
    } catch (err) {
      console.error("Unable to update vehicle:", err);
      setError(
        "Unable to save your changes. Check your connection and ensure you have permission to edit this vehicle.",
      );
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (value: string) => {
    const amount = Number(value);

    if (!value || Number.isNaN(amount)) return "KES 0";

    return `KES ${amount.toLocaleString("en-KE")}`;
  };

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "75vh", background: dark, color: gold }}
      >
        <div className="spinner-border mb-3" role="status" />
        Loading vehicle details...
      </div>
    );
  }

  if (error && photos.length === 0 && !form.make) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-center p-4"
        style={{
          minHeight: "75vh",
          background: dark,
          color: "#F5F5F5",
        }}
      >
        <CarFront size={55} color={gold} className="mb-3" />
        <h3 className="fw-bold">Unable to Load Vehicle</h3>
        <p style={{ color: muted }}>{error}</p>

        <div className="d-flex gap-2 flex-wrap justify-content-center">
          <button
            type="button"
            onClick={() => void fetchVehicle()}
            className="btn px-4 py-2"
            style={{ background: gold, color: dark, fontWeight: 700 }}
          >
            Retry
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard/listings")}
            className="btn px-4 py-2"
            style={{ border: "1px solid #444", color: "#eee" }}
          >
            <ArrowLeft size={16} className="me-2" />
            My Listings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      style={{
        minHeight: "100vh",
        background: dark,
        color: "#F5F5F5",
        padding: "28px 22px 60px",
      }}
    >
      <div className="container-fluid" style={{ maxWidth: 1450 }}>
        <div className="edit-heading mb-4">
          <button
            type="button"
            onClick={() => navigate("/dashboard/listings")}
            className="btn mb-4 d-flex align-items-center gap-2"
            style={{
              color: gold,
              border: "1px solid #38322A",
              background: "#17130D",
              borderRadius: 9,
              padding: "9px 15px",
            }}
          >
            <ArrowLeft size={17} />
            Back to My Listings
          </button>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div
                className="d-flex align-items-center gap-2 mb-2"
                style={{ color: gold, fontSize: 12, letterSpacing: 2 }}
              >
                <CarFront size={18} />
                VEHICLE MANAGEMENT
              </div>

              <h2 className="fw-bold mb-2">Edit Vehicle Listing</h2>

              <p style={{ color: muted }}>
                Update your vehicle information and keep your listing accurate.
              </p>
            </div>

            <div
              className="d-flex align-items-center gap-2"
              style={{
                background: "#17130D",
                border: "1px solid #42351D",
                padding: "10px 15px",
                borderRadius: 10,
                color: gold,
                fontSize: 13,
              }}
            >
              <CheckCircle2 size={17} />
              Editing listing #{listingId}
            </div>
          </div>
        </div>

        {error && (
          <div
            className="alert mb-4"
            style={{
              background: "rgba(240,100,100,0.10)",
              color: "#F08080",
              border: "1px solid rgba(240,100,100,0.25)",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="alert mb-4"
            style={{
              background: "rgba(60,180,100,0.10)",
              color: "#79D69A",
              border: "1px solid rgba(60,180,100,0.25)",
            }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            <div className="col-xl-8">
              <div
                className="edit-panel p-4 mb-4"
                style={{
                  background: panel,
                  border: "1px solid #292929",
                  borderRadius: 15,
                }}
              >
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                  <CarFront color={gold} size={20} />
                  Vehicle Information
                </h5>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label style={labelStyle}>Vehicle Make *</label>
                    <input
                      className="form-control"
                      style={inputStyle}
                      value={form.make}
                      onChange={(e) => updateField("make", e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Vehicle Model *</label>
                    <input
                      className="form-control"
                      style={inputStyle}
                      value={form.model}
                      onChange={(e) => updateField("model", e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label style={labelStyle}>Manufacturing Year *</label>
                    <input
                      type="number"
                      className="form-control"
                      style={inputStyle}
                      value={form.year}
                      onChange={(e) => updateField("year", e.target.value)}
                      min="1980"
                      max={new Date().getFullYear()}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label style={labelStyle}>Condition *</label>
                    <select
                      className="form-select"
                      style={inputStyle}
                      value={form.condition}
                      onChange={(e) => updateField("condition", e.target.value)}
                    >
                      <option value="BRAND_NEW">Brand New</option>
                      <option value="FOREIGN_USED">Foreign Used</option>
                      <option value="LOCALLY_USED">Locally Used</option>
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label style={labelStyle}>Category *</label>
                    <select
                      className="form-select"
                      style={inputStyle}
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                    >
                      <option value="SUV">SUV</option>
                      <option value="SEDAN">Sedan</option>
                      <option value="HATCHBACK">Hatchback</option>
                      <option value="PICKUP">Pickup</option>
                      <option value="COUPE">Coupe</option>
                      <option value="CONVERTIBLE">Convertible</option>
                      <option value="VAN">Van</option>
                      <option value="WAGON">Wagon</option>
                      <option value="TRUCK">Truck</option>
                      <option value="BUS">Bus</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div
                className="edit-panel p-4 mb-4"
                style={{
                  background: panel,
                  border: "1px solid #292929",
                  borderRadius: 15,
                }}
              >
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                  <Settings2 color={gold} size={20} />
                  Vehicle Specifications
                </h5>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label style={labelStyle}>Mileage (KM) *</label>
                    <input
                      type="number"
                      className="form-control"
                      style={inputStyle}
                      value={form.mileage}
                      onChange={(e) => updateField("mileage", e.target.value)}
                      min="0"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Engine Capacity (CC)</label>
                    <input
                      type="number"
                      className="form-control"
                      style={inputStyle}
                      value={form.engineCapacity}
                      onChange={(e) =>
                        updateField("engineCapacity", e.target.value)
                      }
                      min="0"
                      placeholder="e.g. 2000"
                    />
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Fuel Type *</label>
                    <select
                      className="form-select"
                      style={inputStyle}
                      value={form.fuel}
                      onChange={(e) => updateField("fuel", e.target.value)}
                    >
                      <option value="PETROL">Petrol</option>
                      <option value="DIESEL">Diesel</option>
                      <option value="HYBRID">Hybrid</option>
                      <option value="ELECTRIC">Electric</option>
                      <option value="PLUG_IN_HYBRID">Plug-in Hybrid</option>
                      <option value="LPG">LPG</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Transmission *</label>
                    <select
                      className="form-select"
                      style={inputStyle}
                      value={form.transmission}
                      onChange={(e) =>
                        updateField("transmission", e.target.value)
                      }
                    >
                      <option value="AUTOMATIC">Automatic</option>
                      <option value="MANUAL">Manual</option>
                      <option value="CVT">CVT</option>
                      <option value="SEMI_AUTOMATIC">Semi Automatic</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label style={labelStyle}>Vehicle Location *</label>
                    <div className="position-relative">
                      <MapPin
                        size={17}
                        color={gold}
                        style={{
                          position: "absolute",
                          left: 13,
                          top: 14,
                          zIndex: 2,
                        }}
                      />
                      <input
                        className="form-control"
                        style={{ ...inputStyle, paddingLeft: 40 }}
                        value={form.location}
                        onChange={(e) =>
                          updateField("location", e.target.value)
                        }
                        placeholder="e.g. Nairobi, Kenya"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="edit-panel p-4 mb-4"
                style={{
                  background: panel,
                  border: "1px solid #292929",
                  borderRadius: 15,
                }}
              >
                <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                  <CalendarDays color={gold} size={20} />
                  Pricing & Description
                </h5>

                <div className="mb-4">
                  <label style={labelStyle}>Selling Price (KES) *</label>
                  <input
                    type="number"
                    className="form-control"
                    style={inputStyle}
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>Vehicle Description *</label>
                  <textarea
                    className="form-control"
                    style={{
                      ...inputStyle,
                      minHeight: 150,
                      resize: "vertical",
                    }}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    minLength={20}
                    required
                  />

                  <small style={{ color: muted }}>
                    {form.description.length} characters (minimum 20).
                  </small>
                </div>
              </div>

              <div
                className="edit-panel p-4"
                style={{
                  background: panel,
                  border: "1px solid #292929",
                  borderRadius: 15,
                }}
              >
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                    <ImagePlus color={gold} size={20} />
                    Vehicle Photos
                  </h5>

                  <span style={{ color: muted, fontSize: 12 }}>
                    {photos.length}/10 photos
                  </span>
                </div>

                <p style={{ color: muted, fontSize: 13 }}>
                  The first photo is used as the main listing image. Existing
                  uploaded photos are retained; you can remove newly selected
                  photos before saving.
                </p>

                <div className="row g-3 mb-3">
                  {photos.map((photo, index) => (
                    <div className="col-6 col-md-4" key={photo.id}>
                      <div
                        className="position-relative overflow-hidden"
                        style={{
                          height: 150,
                          borderRadius: 11,
                          border:
                            index === 0
                              ? `2px solid ${gold}`
                              : "1px solid #333",
                        }}
                      >
                        <img
                          src={photo.url}
                          alt={`Vehicle ${index + 1}`}
                          className="w-100 h-100"
                          style={{ objectFit: "cover" }}
                        />

                        {index === 0 && (
                          <span
                            className="position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{
                              background: gold,
                              color: dark,
                              borderRadius: 5,
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          >
                            MAIN PHOTO
                          </span>
                        )}

                        {photo.isNew ? (
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            className="btn position-absolute top-0 end-0 m-2 p-2"
                            style={{
                              background: "#171717E8",
                              color: "#FF7777",
                              borderRadius: 7,
                            }}
                            aria-label="Remove newly selected photo"
                          >
                            <Trash2 size={15} />
                          </button>
                        ) : (
                          <span
                            className="position-absolute bottom-0 start-0 m-2 px-2 py-1"
                            style={{
                              background: "#171717E8",
                              color: "#79D69A",
                              borderRadius: 5,
                              fontSize: 10,
                            }}
                          >
                            UPLOADED
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {photos.length < 10 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn w-100 py-4 d-flex flex-column align-items-center gap-2"
                    style={{
                      background: "#101010",
                      border: "1px dashed #68532B",
                      color: gold,
                      borderRadius: 11,
                    }}
                  >
                    <Upload size={23} />
                    <span className="fw-semibold">Upload More Photos</span>
                    <small style={{ color: muted }}>
                      Select images from your device
                    </small>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>

            <div className="col-xl-4">
              <div
                className="edit-panel p-4 position-sticky"
                style={{
                  top: 100,
                  background: panel,
                  border: "1px solid #383020",
                  borderRadius: 15,
                }}
              >
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <Eye color={gold} size={20} />
                  Listing Preview
                </h5>

                <div
                  className="overflow-hidden mb-3"
                  style={{ borderRadius: 11, background: "#101010" }}
                >
                  {photos.length > 0 ? (
                    <img
                      src={photos[0].url}
                      alt="Vehicle preview"
                      className="w-100"
                      style={{ height: 210, objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="d-flex align-items-center justify-content-center"
                      style={{ height: 210, color: muted }}
                    >
                      <CarFront size={45} />
                    </div>
                  )}
                </div>

                <span
                  className="badge mb-2"
                  style={{
                    background: "#302719",
                    color: gold,
                    padding: "7px 10px",
                  }}
                >
                  {form.condition.replaceAll("_", " ")}
                </span>

                <h5 className="fw-bold">
                  {form.make || "Vehicle Make"} {form.model || "Model"}
                </h5>

                <h4 className="fw-bold mb-3" style={{ color: gold }}>
                  {formatPrice(form.price)}
                </h4>

                <hr style={{ borderColor: "#383838" }} />

                <div className="d-flex flex-column gap-3">
                  <PreviewItem
                    icon={<CalendarDays size={16} />}
                    label="Year"
                    value={form.year || "Not specified"}
                  />
                  <PreviewItem
                    icon={<Gauge size={16} />}
                    label="Mileage"
                    value={`${Number(form.mileage || 0).toLocaleString()} KM`}
                  />
                  <PreviewItem
                    icon={<Fuel size={16} />}
                    label="Fuel"
                    value={form.fuel.replaceAll("_", " ")}
                  />
                  <PreviewItem
                    icon={<Settings2 size={16} />}
                    label="Transmission"
                    value={form.transmission.replaceAll("_", " ")}
                  />
                  <PreviewItem
                    icon={<MapPin size={16} />}
                    label="Location"
                    value={form.location || "Not specified"}
                  />
                </div>

                <hr style={{ borderColor: "#383838" }} />

                <p
                  style={{
                    color: muted,
                    fontSize: 13,
                    lineHeight: 1.7,
                    overflowWrap: "anywhere",
                  }}
                >
                  {form.description ||
                    "Your vehicle description will appear here."}
                </p>

                <div
                  className="d-flex align-items-center gap-2 mt-3"
                  style={{ color: muted, fontSize: 12 }}
                >
                  <ImagePlus size={15} color={gold} />
                  {photos.length} vehicle photos
                </div>
              </div>
            </div>
          </div>

          <div
            className="edit-panel d-flex justify-content-end flex-wrap gap-3 mt-4 p-3"
            style={{
              background: panel,
              border: "1px solid #292929",
              borderRadius: 13,
            }}
          >
            <button
              type="button"
              onClick={() => navigate("/dashboard/listings")}
              className="btn px-4 py-2"
              style={{
                color: "#D4D4D8",
                border: "1px solid #444",
                borderRadius: 9,
              }}
            >
              <X size={17} className="me-2" />
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="btn px-4 py-2 fw-bold d-flex align-items-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${gold}, #B88932)`,
                color: dark,
                border: "none",
                borderRadius: 9,
                opacity: saving ? 0.7 : 1,
              }}
            >
              <Save size={17} />
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PreviewItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="d-flex justify-content-between align-items-center gap-2">
      <div className="d-flex align-items-center gap-2" style={{ color: muted }}>
        <span style={{ color: gold }}>{icon}</span>
        <span style={{ fontSize: 13 }}>{label}</span>
      </div>

      <span
        style={{
          fontSize: 13,
          color: "#F5F5F5",
          textAlign: "right",
        }}
      >
        {value}
      </span>
    </div>
  );
}

export default EditVehicle;
