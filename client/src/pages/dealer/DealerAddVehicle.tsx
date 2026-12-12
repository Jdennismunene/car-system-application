import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  Upload,
  ImagePlus,
  X,
  CheckCircle2,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  CalendarDays,
  DollarSign,
  FileText,
  RotateCcw,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

interface VehicleForm {
  make: string;
  model: string;
  year: string;
  condition: string;
  bodyType: string;
  listingType: string;
  price: string;
  mileage: string;
  fuel: string;
  transmission: string;
  engineCapacity: string;
  color: string;
  location: string;
  description: string;
}

const initialForm: VehicleForm = {
  make: "",
  model: "",
  year: "",
  condition: "Used",
  bodyType: "",
  listingType: "Sale",
  price: "",
  mileage: "",
  fuel: "",
  transmission: "",
  engineCapacity: "",
  color: "",
  location: "",
  description: "",
};

function DealerAddVehicle() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<VehicleForm>(initialForm);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-add-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-form-section", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.12,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview));
    };
  }, [previews]);

  const updateField = (field: keyof VehicleForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const handleImages = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);
    const remainingSlots = 10 - images.length;

    if (remainingSlots <= 0) {
      setErrors((current) => ({
        ...current,
        images: "You can upload a maximum of 10 images.",
      }));
      return;
    }

    const validFiles = selectedFiles
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);

    const oversized = validFiles.some((file) => file.size > 5 * 1024 * 1024);

    if (oversized) {
      setErrors((current) => ({
        ...current,
        images: "Each image must be 5MB or smaller.",
      }));
      return;
    }

    const nextImages = [...images, ...validFiles].slice(0, 10);
    const nextPreviews = nextImages.map((file) => URL.createObjectURL(file));

    previews.forEach((preview) => URL.revokeObjectURL(preview));

    setImages(nextImages);
    setPreviews(nextPreviews);

    setErrors((current) => ({
      ...current,
      images: "",
    }));

    if (selectedFiles.length > remainingSlots) {
      setErrors((current) => ({
        ...current,
        images: "Only the first available images were added.",
      }));
    }
  };

  const removeImage = (index: number) => {
    const nextImages = images.filter((_, i) => i !== index);
    const nextPreviews = nextImages.map((file) => URL.createObjectURL(file));

    previews.forEach((preview) => URL.revokeObjectURL(preview));

    setImages(nextImages);
    setPreviews(nextPreviews);
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.make.trim()) nextErrors.make = "Vehicle make is required.";
    if (!form.model.trim()) nextErrors.model = "Vehicle model is required.";

    const year = Number(form.year);
    if (!form.year || !Number.isInteger(year) || year < 1980 || year > 2027) {
      nextErrors.year = "Enter a valid manufacturing year.";
    }

    if (!form.bodyType) nextErrors.bodyType = "Select a body type.";

    const price = Number(form.price);
    if (!form.price || !Number.isFinite(price) || price <= 0) {
      nextErrors.price = "Enter a valid price.";
    }

    if (!form.fuel) nextErrors.fuel = "Select a fuel type.";
    if (!form.transmission) {
      nextErrors.transmission = "Select a transmission type.";
    }

    if (!form.location.trim()) {
      nextErrors.location = "Vehicle location is required.";
    }

    if (form.description.trim().length < 20) {
      nextErrors.description =
        "Description must contain at least 20 characters.";
    }

    if (images.length === 0) {
      nextErrors.images = "Upload at least one vehicle image.";
    }

    if (
      form.condition === "Used" &&
      (!form.mileage ||
        !Number.isFinite(Number(form.mileage)) ||
        Number(form.mileage) < 0)
    ) {
      nextErrors.mileage = "Enter a valid mileage.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);

    // Temporary frontend submission.
    // Backend persistence and image uploads will be connected later.
    await new Promise((resolve) => setTimeout(resolve, 900));

    setSubmitting(false);
    setSuccess(true);
  };

  const resetForm = () => {
    previews.forEach((preview) => URL.revokeObjectURL(preview));
    setForm(initialForm);
    setImages([]);
    setPreviews([]);
    setErrors({});
    setSuccess(false);
  };

  const inputStyle = (hasError: boolean = false) => ({
    background: "#202020",
    border: hasError ? "1px solid #E57373" : "1px solid #383838",
    color: "#fff",
    borderRadius: "9px",
    padding: "11px 13px",
    boxShadow: "none",
  });

  const labelStyle = {
    color: "#ddd",
    fontSize: "0.85rem",
    fontWeight: 600 as const,
    marginBottom: "8px",
  };

  const sectionStyle = {
    background: "linear-gradient(145deg, #171717, #101010)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "17px",
  };

  const fieldError = (field: string) =>
    errors[field] ? (
      <small className="d-block mt-1" style={{ color: "#F07878" }}>
        {errors[field]}
      </small>
    ) : null;

  if (success) {
    return (
      <div
        className="d-flex align-items-center justify-content-center text-white p-3"
        style={{ minHeight: "75vh" }}
      >
        <div
          className="text-center p-4 p-lg-5 w-100"
          style={{
            maxWidth: "520px",
            ...sectionStyle,
          }}
        >
          <div
            className="mx-auto d-flex align-items-center justify-content-center mb-4"
            style={{
              width: 75,
              height: 75,
              borderRadius: "50%",
              background: "rgba(55,190,120,0.13)",
              color: "#65C991",
            }}
          >
            <CheckCircle2 size={38} />
          </div>

          <h3 className="fw-bold mb-3">Vehicle Submitted!</h3>

          <p className="mb-4" style={{ color: muted }}>
            Your vehicle details have passed the frontend validation. Backend
            submission and approval workflows will be connected in the next
            integration stage.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-2">
            <button
              type="button"
              className="btn fw-semibold"
              onClick={resetForm}
              style={{
                background: gold,
                color: "#111",
                borderRadius: "9px",
              }}
            >
              <PlusIcon />
              Add Another Vehicle
            </button>

            <Link
              to="/dealer/inventory"
              className="btn"
              style={{
                background: "#292929",
                color: "#fff",
                borderRadius: "9px",
              }}
            >
              View Inventory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="dealer-add-vehicle-page text-white">
      {/* Header */}
      <div className="dealer-add-header mb-4">
        <Link
          to="/dealer/inventory"
          className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3"
          style={{ color: gold }}
        >
          <ArrowLeft size={17} />
          Back to Inventory
        </Link>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div
              className="small fw-bold mb-2"
              style={{ color: gold, letterSpacing: "2px" }}
            >
              DEALER WORKSPACE / ADD VEHICLE
            </div>

            <h2 className="fw-bold mb-2">Add New Vehicle</h2>

            <p className="mb-0" style={{ color: muted }}>
              Provide accurate vehicle information to create your listing.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: "rgba(214,174,85,0.09)",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "10px",
              color: lightGold,
            }}
          >
            <CarFront size={19} />
            <span className="small fw-semibold">New Listing</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-12 col-xl-8">
            {/* Basic information */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <CarFront color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Basic Vehicle Information</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Identify the vehicle you are listing.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Make *
                  </label>
                  <input
                    className="form-control"
                    placeholder="e.g. Toyota"
                    value={form.make}
                    onChange={(e) => updateField("make", e.target.value)}
                    style={inputStyle(!!errors.make)}
                  />
                  {fieldError("make")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Model *
                  </label>
                  <input
                    className="form-control"
                    placeholder="e.g. Land Cruiser Prado"
                    value={form.model}
                    onChange={(e) => updateField("model", e.target.value)}
                    style={inputStyle(!!errors.model)}
                  />
                  {fieldError("model")}
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Manufacturing Year *
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="2022"
                    min="1980"
                    max="2027"
                    value={form.year}
                    onChange={(e) => updateField("year", e.target.value)}
                    style={inputStyle(!!errors.year)}
                  />
                  {fieldError("year")}
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Condition *
                  </label>
                  <select
                    className="form-select"
                    value={form.condition}
                    onChange={(e) => updateField("condition", e.target.value)}
                    style={inputStyle()}
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Foreign Used">Foreign Used</option>
                    <option value="Used">Locally Used</option>
                  </select>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" style={labelStyle}>
                    Body Type *
                  </label>
                  <select
                    className="form-select"
                    value={form.bodyType}
                    onChange={(e) => updateField("bodyType", e.target.value)}
                    style={inputStyle(!!errors.bodyType)}
                  >
                    <option value="">Select body type</option>
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Coupe">Coupe</option>
                    <option value="Pickup">Pickup</option>
                    <option value="Van">Van</option>
                    <option value="Wagon">Wagon</option>
                    <option value="Truck">Truck</option>
                    <option value="Other">Other</option>
                  </select>
                  {fieldError("bodyType")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Listing Type *
                  </label>
                  <select
                    className="form-select"
                    value={form.listingType}
                    onChange={(e) => updateField("listingType", e.target.value)}
                    style={inputStyle()}
                  >
                    <option value="Sale">For Sale</option>
                    <option value="Rent">For Rent</option>
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Exterior Colour
                  </label>
                  <input
                    className="form-control"
                    placeholder="e.g. Pearl White"
                    value={form.color}
                    onChange={(e) => updateField("color", e.target.value)}
                    style={inputStyle()}
                  />
                </div>
              </div>
            </section>

            {/* Specifications */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <Settings2 color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Vehicle Specifications</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Add the technical details buyers need.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Mileage (KM) {form.condition !== "Brand New" && "*"}
                  </label>
                  <div className="input-group">
                    <span
                      className="input-group-text"
                      style={{
                        background: "#292929",
                        color: gold,
                        borderColor: "#383838",
                      }}
                    >
                      <Gauge size={17} />
                    </span>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      placeholder="e.g. 35000"
                      value={form.mileage}
                      onChange={(e) => updateField("mileage", e.target.value)}
                      style={inputStyle(!!errors.mileage)}
                    />
                  </div>
                  {fieldError("mileage")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Fuel Type *
                  </label>
                  <div className="input-group">
                    <span
                      className="input-group-text"
                      style={{
                        background: "#292929",
                        color: gold,
                        borderColor: "#383838",
                      }}
                    >
                      <Fuel size={17} />
                    </span>
                    <select
                      className="form-select"
                      value={form.fuel}
                      onChange={(e) => updateField("fuel", e.target.value)}
                      style={inputStyle(!!errors.fuel)}
                    >
                      <option value="">Select fuel type</option>
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric</option>
                      <option value="LPG">LPG</option>
                    </select>
                  </div>
                  {fieldError("fuel")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Transmission *
                  </label>
                  <select
                    className="form-select"
                    value={form.transmission}
                    onChange={(e) =>
                      updateField("transmission", e.target.value)
                    }
                    style={inputStyle(!!errors.transmission)}
                  >
                    <option value="">Select transmission</option>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="CVT">CVT</option>
                    <option value="Other">Other</option>
                  </select>
                  {fieldError("transmission")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Engine Capacity
                  </label>
                  <input
                    className="form-control"
                    placeholder="e.g. 2500cc"
                    value={form.engineCapacity}
                    onChange={(e) =>
                      updateField("engineCapacity", e.target.value)
                    }
                    style={inputStyle()}
                  />
                </div>
              </div>
            </section>

            {/* Pricing and location */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <DollarSign color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Pricing & Location</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Set your asking price and vehicle location.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    {form.listingType === "Sale"
                      ? "Selling Price (KES) *"
                      : "Rental Price (KES) *"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="e.g. 8500000"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    style={inputStyle(!!errors.price)}
                  />
                  {fieldError("price")}
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" style={labelStyle}>
                    Rental Price Period
                  </label>
                  <select
                    className="form-select"
                    disabled={form.listingType !== "Rent"}
                    style={{
                      ...inputStyle(),
                      opacity: form.listingType === "Rent" ? 1 : 0.5,
                    }}
                    defaultValue="Day"
                  >
                    <option value="Day">Per Day</option>
                    <option value="Week">Per Week</option>
                    <option value="Month">Per Month</option>
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label" style={labelStyle}>
                    Vehicle Location *
                  </label>
                  <div className="input-group">
                    <span
                      className="input-group-text"
                      style={{
                        background: "#292929",
                        color: gold,
                        borderColor: "#383838",
                      }}
                    >
                      <MapPin size={17} />
                    </span>
                    <input
                      className="form-control"
                      placeholder="e.g. Westlands, Nairobi"
                      value={form.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      style={inputStyle(!!errors.location)}
                    />
                  </div>
                  {fieldError("location")}
                </div>
              </div>
            </section>

            {/* Description */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-4">
                <FileText color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Vehicle Description</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Tell potential customers what makes this vehicle special.
                  </p>
                </div>
              </div>

              <textarea
                className="form-control"
                rows={6}
                maxLength={2000}
                placeholder="Describe the vehicle's condition, features, service history, extra accessories and any other important details..."
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                style={{
                  ...inputStyle(!!errors.description),
                  resize: "vertical",
                }}
              />

              <div className="d-flex justify-content-between mt-2">
                {fieldError("description")}
                <small className="ms-auto" style={{ color: muted }}>
                  {form.description.length}/2000
                </small>
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="col-12 col-xl-4">
            {/* Images */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <ImagePlus color={gold} size={21} />
                <div>
                  <h5 className="fw-bold mb-1">Vehicle Photos</h5>
                  <p className="small mb-0" style={{ color: muted }}>
                    Upload up to 10 photos.
                  </p>
                </div>
              </div>

              <div
                className="text-center p-4"
                style={{
                  background: "rgba(214,174,85,0.04)",
                  border: "1px dashed rgba(214,174,85,0.4)",
                  borderRadius: "13px",
                  cursor: "pointer",
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={30} color={gold} className="mb-3" />

                <div className="fw-semibold mb-1">Click to upload photos</div>

                <div className="small" style={{ color: muted }}>
                  PNG, JPG or WEBP • Maximum 5MB each
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => {
                    handleImages(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>

              {fieldError("images")}

              <div className="d-flex justify-content-between mt-3 mb-2">
                <span className="small" style={{ color: muted }}>
                  Selected photos
                </span>
                <span className="small" style={{ color: gold }}>
                  {images.length}/10
                </span>
              </div>

              {previews.length > 0 ? (
                <div className="row g-2">
                  {previews.map((preview, index) => (
                    <div className="col-6" key={`${preview}-${index}`}>
                      <div className="position-relative">
                        <img
                          src={preview}
                          alt={`Vehicle preview ${index + 1}`}
                          className="w-100"
                          style={{
                            height: "110px",
                            objectFit: "cover",
                            borderRadius: "9px",
                          }}
                        />

                        <button
                          type="button"
                          className="btn btn-sm position-absolute top-0 end-0 m-1 rounded-circle"
                          onClick={() => removeImage(index)}
                          style={{
                            width: 27,
                            height: 27,
                            padding: 0,
                            background: "rgba(0,0,0,0.8)",
                            color: "#fff",
                          }}
                        >
                          <X size={15} />
                        </button>

                        {index === 0 && (
                          <span
                            className="badge position-absolute bottom-0 start-0 m-1"
                            style={{
                              background: gold,
                              color: "#111",
                            }}
                          >
                            Cover
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="text-center py-4 small"
                  style={{ color: muted }}
                >
                  No photos selected yet.
                </div>
              )}

              <div className="small mt-3" style={{ color: muted }}>
                The first photo will be used as the cover image.
              </div>
            </section>

            {/* Listing guidance */}
            <section
              className="dealer-form-section p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <h6 className="fw-bold mb-3" style={{ color: lightGold }}>
                Listing Guidelines
              </h6>

              {[
                "Use clear, genuine photos of the vehicle.",
                "Provide accurate mileage and specifications.",
                "Set a realistic and transparent price.",
                "Mention any defects or important history.",
                "Make sure your location details are correct.",
              ].map((tip) => (
                <div
                  key={tip}
                  className="d-flex gap-2 mb-3 small"
                  style={{ color: "#ccc" }}
                >
                  <CheckCircle2
                    size={16}
                    color={gold}
                    className="flex-shrink-0 mt-1"
                  />
                  {tip}
                </div>
              ))}
            </section>

            {/* Form actions */}
            <section
              className="dealer-form-section p-3 p-lg-4"
              style={sectionStyle}
            >
              <h6 className="fw-bold mb-3">Ready to Submit?</h6>

              <p className="small mb-4" style={{ color: muted }}>
                Review your vehicle information before submitting your listing.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="btn w-100 fw-bold py-3 mb-2 d-flex justify-content-center align-items-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "10px",
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Submit Vehicle Listing
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="btn w-100 py-2 d-flex justify-content-center align-items-center gap-2"
                style={{
                  background: "#292929",
                  color: "#ddd",
                  borderRadius: "10px",
                }}
              >
                <RotateCcw size={16} />
                Reset Form
              </button>

              <div className="small text-center mt-3" style={{ color: muted }}>
                <CalendarDays size={13} className="me-1" />
                Listings will require review before publication.
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}

function PlusIcon() {
  return <span className="me-1">+</span>;
}

export default DealerAddVehicle;
