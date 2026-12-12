import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  Camera,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";

import { useListings } from "../../context/ListingsContext";
import { useNotifications } from "../../context/NotificationsContext";

const gold = "#D6AE55";

type VehicleForm = {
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
};

const initialForm: VehicleForm = {
  make: "",
  model: "",
  year: "",
  condition: "Foreign Used",
  category: "",
  price: "",
  mileage: "",
  fuel: "",
  transmission: "",
  engineCapacity: "",
  location: "",
  description: "",
};

const convertImageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not process the selected image."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the selected image."));
    };

    reader.readAsDataURL(file);
  });
};

function AddVehicle() {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const { addListing } = useListings();
  const { addNotification } = useNotifications();

  const [form, setForm] = useState<VehicleForm>(initialForm);
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".add-vehicle-heading", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".listing-form-section", {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        delay: 0.15,
        ease: "power2.out",
      });

      gsap.from(".listing-preview", {
        x: 20,
        opacity: 0,
        duration: 0.7,
        delay: 0.3,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const updateField = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }
  };

  const handlePhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (validFiles.length !== selectedFiles.length) {
      alert("Please select image files only.");
    }

    const remainingSlots = 8 - photos.length;
    const acceptedFiles = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      alert("You can upload a maximum of 8 vehicle photos.");
    }

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    const newPreviews = acceptedFiles.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);
      return url;
    });

    setPhotos((previous) => [...previous, ...acceptedFiles]);
    setPreviews((previous) => [...previous, ...newPreviews]);

    setErrors((previous) => ({
      ...previous,
      photos: "",
    }));

    event.target.value = "";
  };

  const removePhoto = (index: number) => {
    const previewToRemove = previews[index];

    if (previewToRemove) {
      URL.revokeObjectURL(previewToRemove);
      previewUrlsRef.current = previewUrlsRef.current.filter(
        (url) => url !== previewToRemove,
      );
    }

    setPhotos((previous) => previous.filter((_, i) => i !== index));
    setPreviews((previous) => previous.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];

    setForm(initialForm);
    setPhotos([]);
    setPreviews([]);
    setErrors({});
    setSuccess(false);
    setSaving(false);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.make.trim()) newErrors.make = "Vehicle make is required.";
    if (!form.model.trim()) newErrors.model = "Vehicle model is required.";

    const year = Number(form.year);

    if (
      !form.year ||
      !Number.isInteger(year) ||
      year < 1980 ||
      year > new Date().getFullYear()
    ) {
      newErrors.year = "Enter a valid manufacturing year.";
    }

    if (!form.category) {
      newErrors.category = "Select a vehicle category.";
    }

    if (
      !form.price ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      newErrors.price = "Enter a valid selling price.";
    }

    if (
      !form.mileage ||
      !Number.isFinite(Number(form.mileage)) ||
      Number(form.mileage) < 0
    ) {
      newErrors.mileage = "Enter a valid mileage.";
    }

    if (!form.fuel) newErrors.fuel = "Select a fuel type.";

    if (!form.transmission) {
      newErrors.transmission = "Select a transmission type.";
    }

    const engineCapacity = Number.parseFloat(form.engineCapacity);

    if (
      !form.engineCapacity.trim() ||
      !Number.isFinite(engineCapacity) ||
      engineCapacity <= 0
    ) {
      newErrors.engineCapacity = "Enter a valid engine capacity.";
    }

    if (!form.location.trim()) {
      newErrors.location = "Vehicle location is required.";
    }

    if (form.description.trim().length < 20) {
      newErrors.description =
        "Description should contain at least 20 characters.";
    }

    if (!photos.length) {
      newErrors.photos = "Upload at least one vehicle photo.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);

    try {
      const imageData = await Promise.all(
        photos.map((photo) => convertImageToBase64(photo)),
      );

      const vehicleName = `${form.make.trim()} ${form.model.trim()}`;

      addListing({
        name: vehicleName,
        make: form.make.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        price: Number(form.price),
        location: form.location.trim(),
        category: form.category,
        mileage: Number(form.mileage),
        image: imageData[0],
        images: imageData,
        condition: form.condition,
        fuel: form.fuel,
        transmission: form.transmission,
        engineCapacity: Number.parseFloat(form.engineCapacity),
        description: form.description.trim(),
      });

      // Add a notification after the listing has been created.
      addNotification({
        title: "Vehicle listing submitted",
        message: `Your ${vehicleName} (${form.year}) has been submitted successfully and is awaiting review.`,
        type: "listing",
      });

      setSuccess(true);
    } catch (error) {
      console.error("Could not create vehicle listing:", error);

      alert(
        "Your listing could not be saved. The photos may be too large for browser storage. Try using smaller images.",
      );
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (price: string) => {
    if (!price) return "KES 0";
    return `KES ${Number(price).toLocaleString("en-KE")}`;
  };

  const inputStyle = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#F5F5F5",
    minHeight: "47px",
    fontSize: "13px",
    boxShadow: "none",
  };

  const labelStyle = {
    color: "#D0D0D0",
    fontSize: "13px",
    fontWeight: 600 as const,
    marginBottom: "9px",
  };

  const sectionStyle = {
    background: "#141414",
    border: "1px solid #292929",
    borderRadius: "16px",
    padding: "22px",
    marginBottom: "20px",
  };

  const errorStyle = {
    color: "#F08080",
    fontSize: "11px",
    marginTop: "6px",
  };

  const FieldError = ({ name }: { name: string }) =>
    errors[name] ? <div style={errorStyle}>{errors[name]}</div> : null;

  if (success) {
    return (
      <div
        className="container-fluid d-flex align-items-center justify-content-center py-5"
        style={{ minHeight: "75vh", color: "#F5F5F5" }}
      >
        <div
          className="text-center rounded-4 p-4 p-md-5"
          style={{
            maxWidth: 520,
            width: "100%",
            background: "#151515",
            border: "1px solid rgba(214,174,85,0.3)",
          }}
        >
          <div
            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
            style={{
              width: 75,
              height: 75,
              background: "rgba(67,160,105,0.12)",
              color: "#78C99A",
            }}
          >
            <CheckCircle2 size={38} />
          </div>

          <h3 className="fw-bold mb-2">Listing Created!</h3>

          <p style={{ color: "#999", lineHeight: 1.7 }}>
            Your vehicle has been added successfully. It is now saved in your
            listings and marked as pending review. A notification has also been
            added to your notification center.
          </p>

          <div
            className="rounded-3 p-3 text-start my-4"
            style={{ background: "#202020" }}
          >
            <div className="fw-semibold mb-1">
              {form.make} {form.model}
            </div>

            <div className="small" style={{ color: gold }}>
              {formatPrice(form.price)}
            </div>

            <div className="small mt-2" style={{ color: "#999" }}>
              {photos.length} photos uploaded · {form.location}
            </div>

            <div className="small mt-2" style={{ color: gold }}>
              Status: Pending Review
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row gap-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard/listings")}
              className="btn flex-grow-1 rounded-3 fw-semibold"
              style={{ background: gold, color: "#111" }}
            >
              View My Listings
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="btn flex-grow-1 rounded-3"
              style={{
                border: "1px solid #444",
                color: "#DDD",
              }}
            >
              Add Another Vehicle
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{ color: "#F5F5F5", minHeight: "100vh" }}
    >
      {/* HEADING */}
      <div className="add-vehicle-heading mb-4">
        <button
          type="button"
          onClick={() => navigate("/dashboard/listings")}
          className="btn btn-sm d-flex align-items-center gap-2 mb-3 px-0"
          style={{ color: "#999" }}
        >
          <ArrowLeft size={16} />
          Back to My Listings
        </button>

        <div
          className="d-flex align-items-center gap-2 mb-2"
          style={{ color: gold, fontSize: 11, letterSpacing: 2 }}
        >
          <CarFront size={16} />
          SELL ON CARZ
        </div>

        <h2
          className="fw-bold mb-2"
          style={{ fontSize: "clamp(24px, 4vw, 32px)" }}
        >
          Add Your Vehicle
        </h2>

        <p className="mb-0" style={{ color: "#929292" }}>
          Provide accurate vehicle information to attract potential buyers.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-4">
          {/* FORM COLUMN */}
          <div className="col-12 col-xl-8">
            {/* VEHICLE INFORMATION */}
            <section className="listing-form-section" style={sectionStyle}>
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 43,
                    height: 43,
                    color: gold,
                    background: "rgba(214,174,85,0.12)",
                  }}
                >
                  <CarFront size={21} />
                </div>

                <div>
                  <h5 className="fw-bold mb-1">Vehicle Information</h5>
                  <small style={{ color: "#888" }}>
                    Basic details about the vehicle.
                  </small>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Make *
                  </label>
                  <input
                    name="make"
                    value={form.make}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. Toyota"
                    style={inputStyle}
                  />
                  <FieldError name="make" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Model *
                  </label>
                  <input
                    name="model"
                    value={form.model}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. Land Cruiser Prado"
                    style={inputStyle}
                  />
                  <FieldError name="model" />
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Manufacturing Year *
                  </label>
                  <input
                    type="number"
                    name="year"
                    value={form.year}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="2022"
                    min="1980"
                    max={new Date().getFullYear()}
                    style={inputStyle}
                  />
                  <FieldError name="year" />
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Category *
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    className="form-select rounded-3"
                    style={inputStyle}
                  >
                    <option value="">Select category</option>
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Pickup">Pickup</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Van">Van</option>
                    <option value="Wagon">Wagon</option>
                  </select>
                  <FieldError name="category" />
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Condition *
                  </label>
                  <select
                    name="condition"
                    value={form.condition}
                    onChange={updateField}
                    className="form-select rounded-3"
                    style={inputStyle}
                  >
                    <option>Foreign Used</option>
                    <option>Locally Used</option>
                    <option>Brand New</option>
                  </select>
                </div>
              </div>
            </section>

            {/* VEHICLE SPECIFICATIONS */}
            <section className="listing-form-section" style={sectionStyle}>
              <div className="mb-4">
                <h5 className="fw-bold mb-1">Technical Specifications</h5>
                <small style={{ color: "#888" }}>
                  Help buyers understand the vehicle's performance.
                </small>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Mileage (KM) *
                  </label>
                  <input
                    type="number"
                    name="mileage"
                    value={form.mileage}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. 32000"
                    min="0"
                    style={inputStyle}
                  />
                  <FieldError name="mileage" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Engine Capacity *
                  </label>
                  <input
                    name="engineCapacity"
                    value={form.engineCapacity}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. 2.8L"
                    style={inputStyle}
                  />
                  <FieldError name="engineCapacity" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Fuel Type *
                  </label>
                  <select
                    name="fuel"
                    value={form.fuel}
                    onChange={updateField}
                    className="form-select rounded-3"
                    style={inputStyle}
                  >
                    <option value="">Select fuel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                    <option value="Plug-in Hybrid">Plug-in Hybrid</option>
                  </select>
                  <FieldError name="fuel" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Transmission *
                  </label>
                  <select
                    name="transmission"
                    value={form.transmission}
                    onChange={updateField}
                    className="form-select rounded-3"
                    style={inputStyle}
                  >
                    <option value="">Select transmission</option>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="CVT">CVT</option>
                  </select>
                  <FieldError name="transmission" />
                </div>
              </div>
            </section>

            {/* PRICING AND LOCATION */}
            <section className="listing-form-section" style={sectionStyle}>
              <div className="mb-4">
                <h5 className="fw-bold mb-1">Pricing & Location</h5>
                <small style={{ color: "#888" }}>
                  Set your asking price and where buyers can find the vehicle.
                </small>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Selling Price (KES) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. 8500000"
                    min="1"
                    style={inputStyle}
                  />
                  <FieldError name="price" />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Location *
                  </label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={updateField}
                    className="form-control rounded-3"
                    placeholder="e.g. Nairobi, Kenya"
                    style={inputStyle}
                  />
                  <FieldError name="location" />
                </div>
              </div>
            </section>

            {/* DESCRIPTION */}
            <section className="listing-form-section" style={sectionStyle}>
              <div className="mb-3">
                <h5 className="fw-bold mb-1">Vehicle Description</h5>
                <small style={{ color: "#888" }}>
                  Describe the vehicle, its condition and special features.
                </small>
              </div>

              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                className="form-control rounded-3"
                rows={5}
                placeholder="Describe the vehicle's condition, service history, features and anything else buyers should know..."
                style={{
                  ...inputStyle,
                  minHeight: 130,
                  resize: "vertical",
                }}
              />

              <div className="d-flex justify-content-between mt-2">
                <FieldError name="description" />
                <small style={{ color: "#777" }}>
                  {form.description.length} characters
                </small>
              </div>
            </section>

            {/* PHOTO UPLOAD */}
            <section className="listing-form-section" style={sectionStyle}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold mb-1">Vehicle Photos</h5>
                  <small style={{ color: "#888" }}>
                    Upload up to 8 clear vehicle photos.
                  </small>
                </div>

                <div style={{ color: gold }}>
                  <Camera size={22} />
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handlePhotos}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-100 rounded-4 p-4 text-center"
                style={{
                  background: "#1C1C1C",
                  border: "1px dashed rgba(214,174,85,0.5)",
                  color: "#CCC",
                }}
              >
                <ImagePlus size={30} className="mb-2" style={{ color: gold }} />

                <div className="fw-semibold small">
                  Click to upload vehicle photos
                </div>

                <small style={{ color: "#777" }}>
                  PNG, JPG or WEBP · Maximum 8 photos
                </small>

                <div className="mt-3">
                  <span
                    className="btn btn-sm rounded-3"
                    style={{ background: gold, color: "#111" }}
                  >
                    <Upload size={14} className="me-2" />
                    Browse Photos
                  </span>
                </div>
              </button>

              <FieldError name="photos" />

              {previews.length > 0 && (
                <div className="row g-3 mt-2">
                  {previews.map((preview, index) => (
                    <div className="col-6 col-md-4" key={preview}>
                      <div className="position-relative">
                        <img
                          src={preview}
                          alt={`Vehicle preview ${index + 1}`}
                          className="w-100 rounded-3"
                          style={{
                            height: 130,
                            objectFit: "cover",
                            border: "1px solid #383838",
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="btn btn-sm rounded-circle position-absolute top-0 end-0 m-2"
                          style={{
                            background: "#111",
                            color: "#FFF",
                            width: 30,
                            height: 30,
                            padding: 0,
                          }}
                          aria-label="Remove photo"
                        >
                          <X size={15} />
                        </button>

                        {index === 0 && (
                          <span
                            className="position-absolute bottom-0 start-0 m-2 badge"
                            style={{
                              background: gold,
                              color: "#111",
                            }}
                          >
                            Main Photo
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* FORM ACTIONS */}
            <div className="d-flex flex-column flex-sm-row gap-3 mb-4">
              <button
                type="button"
                onClick={() => navigate("/dashboard/listings")}
                className="btn rounded-3 px-4 py-3"
                style={{
                  background: "#202020",
                  border: "1px solid #383838",
                  color: "#CCC",
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="btn rounded-3 flex-grow-1 py-3 fw-bold d-flex justify-content-center align-items-center gap-2"
                style={{
                  background: saving
                    ? "#92783F"
                    : "linear-gradient(135deg, #E6C36D, #B88932)",
                  color: "#111",
                  border: "none",
                  opacity: saving ? 0.75 : 1,
                }}
              >
                {saving ? "Saving Listing..." : "Publish Vehicle Listing"}
                {!saving && <ArrowRight size={18} />}
              </button>
            </div>
          </div>

          {/* PREVIEW COLUMN */}
          <div className="col-12 col-xl-4">
            <div
              className="listing-preview position-sticky"
              style={{ top: 100 }}
            >
              <div
                className="rounded-4 overflow-hidden mb-3"
                style={{
                  background: "#151515",
                  border: "1px solid #292929",
                }}
              >
                <div
                  className="d-flex justify-content-between align-items-center p-3"
                  style={{ borderBottom: "1px solid #292929" }}
                >
                  <h6 className="fw-bold mb-0">Listing Preview</h6>

                  <span
                    className="badge rounded-pill"
                    style={{
                      background: "rgba(214,174,85,0.12)",
                      color: gold,
                    }}
                  >
                    Live Preview
                  </span>
                </div>

                <div className="position-relative">
                  {previews.length > 0 ? (
                    <img
                      src={previews[0]}
                      alt="Vehicle listing preview"
                      className="w-100"
                      style={{ height: 205, objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="d-flex flex-column justify-content-center align-items-center"
                      style={{
                        height: 205,
                        background: "#202020",
                        color: "#777",
                      }}
                    >
                      <ImagePlus size={35} />
                      <small className="mt-2">Vehicle photo preview</small>
                    </div>
                  )}

                  <span
                    className="badge position-absolute top-0 start-0 m-3"
                    style={{
                      background: "rgba(0,0,0,0.75)",
                      color: gold,
                    }}
                  >
                    {form.condition}
                  </span>
                </div>

                <div className="p-3">
                  <h5 className="fw-bold mb-1">
                    {form.make || "Vehicle Make"}{" "}
                    {form.model || "Vehicle Model"}
                  </h5>

                  <div className="fw-bold fs-5 mb-3" style={{ color: gold }}>
                    {formatPrice(form.price)}
                  </div>

                  <div className="row g-3 small" style={{ color: "#AAA" }}>
                    <div className="col-6">
                      <span style={{ color: "#777" }}>Year</span>
                      <div className="text-white mt-1">
                        {form.year || "Not specified"}
                      </div>
                    </div>

                    <div className="col-6">
                      <span style={{ color: "#777" }}>Mileage</span>
                      <div className="text-white mt-1">
                        {form.mileage
                          ? `${Number(form.mileage).toLocaleString()} KM`
                          : "Not specified"}
                      </div>
                    </div>

                    <div className="col-6">
                      <span style={{ color: "#777" }}>Fuel</span>
                      <div className="text-white mt-1">
                        {form.fuel || "Not specified"}
                      </div>
                    </div>

                    <div className="col-6">
                      <span style={{ color: "#777" }}>Transmission</span>
                      <div className="text-white mt-1">
                        {form.transmission || "Not specified"}
                      </div>
                    </div>

                    <div className="col-12">
                      <span style={{ color: "#777" }}>Location</span>
                      <div className="text-white mt-1 d-flex align-items-center gap-1">
                        <MapPin size={14} style={{ color: gold }} />
                        {form.location || "Location not specified"}
                      </div>
                    </div>
                  </div>

                  <div
                    className="mt-3 pt-3 small"
                    style={{
                      borderTop: "1px solid #303030",
                      color: "#888",
                    }}
                  >
                    {form.category || "Vehicle Category"} ·{" "}
                    {form.engineCapacity || "Engine Capacity"}
                  </div>
                </div>
              </div>

              <div
                className="rounded-4 p-3"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.17)",
                }}
              >
                <div className="d-flex gap-2 mb-2">
                  <CheckCircle2 size={17} style={{ color: gold }} />
                  <span className="fw-semibold small">Listing tips</span>
                </div>

                <ul
                  className="small mb-0 ps-3"
                  style={{ color: "#AAA", lineHeight: 1.9 }}
                >
                  <li>Use clear, high-quality vehicle photos.</li>
                  <li>Provide accurate mileage and specifications.</li>
                  <li>Set a realistic asking price.</li>
                  <li>Describe the vehicle honestly.</li>
                  <li>Include a precise vehicle location.</li>
                </ul>
              </div>

              <div
                className="d-flex align-items-center gap-2 mt-3 small"
                style={{ color: "#777" }}
              >
                <Trash2 size={14} />
                Your information can be edited later.
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddVehicle;
