import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  CarFront,
  MapPin,
  Users,
  Fuel,
  Settings2,
  X,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  Clock3,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";

type RentalVehicle = {
  id: number;
  name: string;
  year: number;
  category: string;
  pricePerDay: number;
  location: string;
  seats: number;
  transmission: string;
  fuel: string;
  image: string;
  available: boolean;
};

type RentalBooking = {
  id: number;
  vehicle: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  days: number;
  total: number;
};

const rentalVehicles: RentalVehicle[] = [
  {
    id: 1,
    name: "Toyota Land Cruiser Prado",
    year: 2022,
    category: "SUV",
    pricePerDay: 12000,
    location: "Nairobi",
    seats: 7,
    transmission: "Automatic",
    fuel: "Diesel",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=1000",
    available: true,
  },
  {
    id: 2,
    name: "Mercedes-Benz C200",
    year: 2021,
    category: "Sedan",
    pricePerDay: 8500,
    location: "Nairobi",
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1000",
    available: true,
  },
  {
    id: 3,
    name: "Toyota RAV4",
    year: 2023,
    category: "SUV",
    pricePerDay: 7500,
    location: "Kiambu",
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    image:
      "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=1000",
    available: true,
  },
  {
    id: 4,
    name: "Mazda Demio",
    year: 2020,
    category: "Hatchback",
    pricePerDay: 3500,
    location: "Nakuru",
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000",
    available: true,
  },
  {
    id: 5,
    name: "Toyota Hilux",
    year: 2022,
    category: "Pickup",
    pricePerDay: 9000,
    location: "Mombasa",
    seats: 5,
    transmission: "Manual",
    fuel: "Diesel",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=1000",
    available: true,
  },
  {
    id: 6,
    name: "BMW 320i",
    year: 2021,
    category: "Sedan",
    pricePerDay: 10000,
    location: "Kisumu",
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1000",
    available: true,
  },
];

const getLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDaysBetween = (pickup: string, returnDate: string) => {
  if (!pickup || !returnDate) return 0;

  const start = new Date(`${pickup}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);

  const difference = end.getTime() - start.getTime();

  return Math.ceil(difference / (1000 * 60 * 60 * 24));
};

function CarRentals() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const today = getLocalDate(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = getLocalDate(tomorrowDate);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [transmission, setTransmission] = useState("All");
  const [fuel, setFuel] = useState("All");

  const [selectedVehicle, setSelectedVehicle] = useState<RentalVehicle | null>(
    null,
  );

  const [pickupDate, setPickupDate] = useState(today);
  const [returnDate, setReturnDate] = useState(tomorrow);
  const [pickupLocation, setPickupLocation] = useState("");
  const [notes, setNotes] = useState("");

  const [booking, setBooking] = useState<RentalBooking | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".rental-heading", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".rental-stat", {
        opacity: 0,
        y: 20,
        stagger: 0.12,
        duration: 0.6,
        delay: 0.1,
      });

      gsap.from(".rental-card", {
        opacity: 0,
        y: 25,
        stagger: 0.12,
        duration: 0.65,
        delay: 0.2,
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    if (!selectedVehicle && !booking) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVehicle(null);
        setBooking(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedVehicle, booking]);

  const filteredVehicles = useMemo(() => {
    return rentalVehicles.filter((vehicle) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        `${vehicle.name} ${vehicle.location} ${vehicle.category}`
          .toLowerCase()
          .includes(searchValue);

      const matchesCategory =
        category === "All" || vehicle.category === category;

      const matchesTransmission =
        transmission === "All" || vehicle.transmission === transmission;

      const matchesFuel = fuel === "All" || vehicle.fuel === fuel;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesTransmission &&
        matchesFuel &&
        vehicle.available
      );
    });
  }, [search, category, transmission, fuel]);

  const rentalDays = getDaysBetween(pickupDate, returnDate);

  const estimatedTotal = selectedVehicle
    ? selectedVehicle.pricePerDay * Math.max(rentalDays, 0)
    : 0;

  const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

  const openBooking = (vehicle: RentalVehicle) => {
    setSelectedVehicle(vehicle);
    setPickupDate(today);
    setReturnDate(tomorrow);
    setPickupLocation(vehicle.location);
    setNotes("");
  };

  const handleBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedVehicle || rentalDays < 1) return;

    const newBooking: RentalBooking = {
      id: Date.now(),
      vehicle: selectedVehicle.name,
      pickupDate,
      returnDate,
      pickupLocation: pickupLocation.trim(),
      days: rentalDays,
      total: estimatedTotal,
    };

    setBooking(newBooking);
    setSelectedVehicle(null);
  };

  const closeBookingConfirmation = () => {
    setBooking(null);
  };

  const inputStyle: React.CSSProperties = {
    background: "#111",
    color: "#eee",
    border: "1px solid rgba(214,174,85,0.2)",
    borderRadius: "9px",
    fontSize: "13px",
    padding: "12px",
    colorScheme: "dark",
  };

  return (
    <div ref={pageRef} className="container-fluid px-0">
      {/* Page Heading */}
      <section className="rental-heading mb-4">
        <p
          className="text-uppercase mb-2"
          style={{
            color: gold,
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "3px",
          }}
        >
          EXPLORE CAR RENTALS
        </p>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2
              className="fw-bold mb-2"
              style={{
                color: "#F5F5F5",
                fontSize: "clamp(25px, 3vw, 34px)",
              }}
            >
              Rent Your Next Ride
            </h2>

            <p className="mb-0" style={{ color: "#888", fontSize: "14px" }}>
              Find the right vehicle for your next journey.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: "rgba(214,174,85,0.08)",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "9px",
            }}
          >
            <CheckCircle2 size={16} color={gold} />
            <span style={{ color: "#ccc", fontSize: "12px" }}>
              Flexible rental options
            </span>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="row g-3 mb-4">
        {[
          {
            title: "Available Vehicles",
            value: rentalVehicles.filter((item) => item.available).length,
            icon: CarFront,
          },
          {
            title: "Vehicle Categories",
            value: new Set(rentalVehicles.map((item) => item.category)).size,
            icon: SlidersHorizontal,
          },
          {
            title: "Rental Locations",
            value: new Set(rentalVehicles.map((item) => item.location)).size,
            icon: MapPin,
          },
          {
            title: "Booking Flexibility",
            value: "24/7",
            icon: Clock3,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-6 col-xl-3" key={stat.title}>
              <div
                className="rental-stat p-3 p-md-4 h-100"
                style={{
                  background: "linear-gradient(145deg, #191919, #101010)",
                  border: "1px solid rgba(214,174,85,0.14)",
                  borderRadius: "13px",
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span style={{ color: "#999", fontSize: "12px" }}>
                    {stat.title}
                  </span>

                  <Icon size={19} color={gold} />
                </div>

                <h3 className="fw-bold mb-0" style={{ color: "#F5F5F5" }}>
                  {stat.value}
                </h3>
              </div>
            </div>
          );
        })}
      </section>

      {/* Search and Filters */}
      <section
        className="p-3 p-md-4 mb-4"
        style={{
          background: "#111",
          border: "1px solid rgba(214,174,85,0.13)",
          borderRadius: "14px",
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-3">
          <SlidersHorizontal size={17} color={gold} />
          <h6 className="fw-bold mb-0" style={{ color: "#eee" }}>
            Find Your Rental
          </h6>
        </div>

        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <label
              className="form-label"
              style={{ color: "#999", fontSize: "12px" }}
            >
              Search vehicles
            </label>

            <div className="position-relative">
              <Search
                size={16}
                className="position-absolute"
                style={{
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#888",
                }}
              />

              <input
                type="search"
                className="form-control"
                placeholder="Vehicle, category or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{
                  ...inputStyle,
                  paddingLeft: "38px",
                }}
              />
            </div>
          </div>

          <div className="col-12 col-sm-4 col-lg-2">
            <label
              className="form-label"
              style={{ color: "#999", fontSize: "12px" }}
            >
              Category
            </label>

            <select
              className="form-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              style={inputStyle}
            >
              <option value="All">All Categories</option>
              <option value="SUV">SUV</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Pickup">Pickup</option>
            </select>
          </div>

          <div className="col-12 col-sm-4 col-lg-3">
            <label
              className="form-label"
              style={{ color: "#999", fontSize: "12px" }}
            >
              Transmission
            </label>

            <select
              className="form-select"
              value={transmission}
              onChange={(event) => setTransmission(event.target.value)}
              style={inputStyle}
            >
              <option value="All">All Transmissions</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          <div className="col-12 col-sm-4 col-lg-3">
            <label
              className="form-label"
              style={{ color: "#999", fontSize: "12px" }}
            >
              Fuel Type
            </label>

            <select
              className="form-select"
              value={fuel}
              onChange={(event) => setFuel(event.target.value)}
              style={inputStyle}
            >
              <option value="All">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <span style={{ color: "#777", fontSize: "12px" }}>
            Showing {filteredVehicles.length} of {rentalVehicles.length}{" "}
            vehicles
          </span>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setTransmission("All");
              setFuel("All");
            }}
            className="btn btn-sm"
            style={{ color: gold, fontSize: "12px" }}
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Rental Vehicles */}
      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-1" style={{ color: "#eee" }}>
              Available Rental Cars
            </h5>

            <p className="mb-0" style={{ color: "#777", fontSize: "12px" }}>
              Choose a vehicle that suits your journey.
            </p>
          </div>
        </div>

        {filteredVehicles.length > 0 ? (
          <div className="row g-3">
            {filteredVehicles.map((vehicle) => (
              <div className="col-12 col-md-6 col-xl-4" key={vehicle.id}>
                <article
                  className="rental-card h-100 overflow-hidden"
                  style={{
                    background: "#171717",
                    border: "1px solid rgba(214,174,85,0.14)",
                    borderRadius: "14px",
                    transition: "transform 0.3s ease, border-color 0.3s ease",
                  }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.transform = "translateY(-5px)";
                    event.currentTarget.style.borderColor = gold;
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.transform = "translateY(0)";
                    event.currentTarget.style.borderColor =
                      "rgba(214,174,85,0.14)";
                  }}
                >
                  <div className="position-relative">
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="w-100"
                      loading="lazy"
                      style={{
                        height: "210px",
                        objectFit: "cover",
                      }}
                    />

                    <span
                      className="position-absolute top-0 start-0 m-3 px-3 py-2"
                      style={{
                        background: "rgba(0,0,0,0.75)",
                        color: gold,
                        border: "1px solid rgba(214,174,85,0.3)",
                        borderRadius: "7px",
                        fontSize: "10px",
                        fontWeight: 600,
                      }}
                    >
                      {vehicle.category}
                    </span>

                    <span
                      className="position-absolute top-0 end-0 m-3 px-2 py-1"
                      style={{
                        background: "rgba(30,130,70,0.9)",
                        color: "#fff",
                        borderRadius: "6px",
                        fontSize: "10px",
                      }}
                    >
                      Available
                    </span>
                  </div>

                  <div className="p-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <h6
                          className="fw-bold mb-1"
                          style={{ color: "#f5f5f5" }}
                        >
                          {vehicle.name}
                        </h6>

                        <span style={{ color: "#777", fontSize: "11px" }}>
                          {vehicle.year} Model
                        </span>
                      </div>

                      <div className="text-end">
                        <h5
                          className="fw-bold mb-0"
                          style={{ color: gold, fontSize: "17px" }}
                        >
                          {formatPrice(vehicle.pricePerDay)}
                        </h5>

                        <span style={{ color: "#777", fontSize: "10px" }}>
                          per day
                        </span>
                      </div>
                    </div>

                    <div
                      className="row g-2 py-3 my-3"
                      style={{
                        borderTop: "1px solid rgba(255,255,255,0.07)",
                        borderBottom: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <div className="col-6">
                        <span
                          className="d-flex align-items-center gap-2"
                          style={{ color: "#aaa", fontSize: "11px" }}
                        >
                          <Users size={14} color={gold} />
                          {vehicle.seats} Seats
                        </span>
                      </div>

                      <div className="col-6">
                        <span
                          className="d-flex align-items-center gap-2"
                          style={{ color: "#aaa", fontSize: "11px" }}
                        >
                          <Settings2 size={14} color={gold} />
                          {vehicle.transmission}
                        </span>
                      </div>

                      <div className="col-6">
                        <span
                          className="d-flex align-items-center gap-2"
                          style={{ color: "#aaa", fontSize: "11px" }}
                        >
                          <Fuel size={14} color={gold} />
                          {vehicle.fuel}
                        </span>
                      </div>

                      <div className="col-6">
                        <span
                          className="d-flex align-items-center gap-2"
                          style={{ color: "#aaa", fontSize: "11px" }}
                        >
                          <MapPin size={14} color={gold} />
                          {vehicle.location}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBooking(vehicle)}
                      className="btn w-100 d-flex justify-content-center align-items-center gap-2 py-2 fw-bold"
                      style={{
                        background: "linear-gradient(135deg, #F2D58A, #B88932)",
                        color: "#111",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    >
                      Book This Car
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="text-center py-5"
            style={{
              background: "#111",
              border: "1px solid rgba(214,174,85,0.13)",
              borderRadius: "14px",
            }}
          >
            <CarFront size={40} color={gold} className="mb-3" />

            <h5 style={{ color: "#eee" }}>No rental vehicles found</h5>

            <p style={{ color: "#888", fontSize: "13px" }}>
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setTransmission("All");
                setFuel("All");
              }}
              className="btn btn-sm"
              style={{ background: gold, color: "#111" }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Booking Modal */}
      {selectedVehicle && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(7px)",
            zIndex: 2000,
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedVehicle(null);
            }
          }}
        >
          <div
            className="w-100 p-3 p-md-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rental-modal-title"
            style={{
              maxWidth: "550px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              borderRadius: "16px",
              boxShadow: "0 20px 70px rgba(0,0,0,0.6)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <p
                  className="mb-1 text-uppercase"
                  style={{
                    color: gold,
                    fontSize: "10px",
                    letterSpacing: "2px",
                  }}
                >
                  RENTAL REQUEST
                </p>

                <h5
                  id="rental-modal-title"
                  className="fw-bold mb-0"
                  style={{ color: "#fff" }}
                >
                  Book Your Vehicle
                </h5>
              </div>

              <button
                type="button"
                onClick={() => setSelectedVehicle(null)}
                className="btn"
                style={{ color: "#aaa" }}
                aria-label="Close booking modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Selected Vehicle */}
            <div
              className="d-flex gap-3 align-items-center p-2 mb-4"
              style={{
                background: "#222",
                borderRadius: "10px",
                border: "1px solid rgba(214,174,85,0.15)",
              }}
            >
              <img
                src={selectedVehicle.image}
                alt={selectedVehicle.name}
                style={{
                  width: "95px",
                  height: "75px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />

              <div>
                <h6 className="fw-bold mb-1" style={{ color: "#fff" }}>
                  {selectedVehicle.name}
                </h6>

                <p className="mb-1" style={{ color: "#888", fontSize: "11px" }}>
                  {selectedVehicle.year} · {selectedVehicle.category}
                </p>

                <span
                  style={{ color: gold, fontSize: "12px", fontWeight: 700 }}
                >
                  {formatPrice(selectedVehicle.pricePerDay)} / day
                </span>
              </div>
            </div>

            <form onSubmit={handleBooking}>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="pickup-date"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Pickup Date
                  </label>

                  <input
                    id="pickup-date"
                    required
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(event) => {
                      const nextPickup = event.target.value;
                      setPickupDate(nextPickup);

                      if (returnDate <= nextPickup) {
                        const nextReturn = new Date(`${nextPickup}T00:00:00`);
                        nextReturn.setDate(nextReturn.getDate() + 1);
                        setReturnDate(getLocalDate(nextReturn));
                      }
                    }}
                    className="form-control"
                    style={inputStyle}
                  />
                </div>

                <div className="col-6">
                  <label
                    htmlFor="return-date"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Return Date
                  </label>

                  <input
                    id="return-date"
                    required
                    type="date"
                    min={pickupDate || today}
                    value={returnDate}
                    onChange={(event) => setReturnDate(event.target.value)}
                    className="form-control"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label
                  htmlFor="pickup-location"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Pickup Location
                </label>

                <input
                  id="pickup-location"
                  required
                  type="text"
                  value={pickupLocation}
                  onChange={(event) => setPickupLocation(event.target.value)}
                  placeholder="Where would you like to collect the car?"
                  className="form-control"
                  style={inputStyle}
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="rental-notes"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Additional Notes (Optional)
                </label>

                <textarea
                  id="rental-notes"
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Any additional information for the rental provider..."
                  className="form-control"
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                  }}
                />
              </div>

              {/* Cost Summary */}
              <div
                className="p-3 mt-4"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "10px",
                }}
              >
                <div className="d-flex justify-content-between mb-2">
                  <span style={{ color: "#aaa", fontSize: "12px" }}>
                    Daily rate
                  </span>

                  <span style={{ color: "#eee", fontSize: "12px" }}>
                    {formatPrice(selectedVehicle.pricePerDay)}
                  </span>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span style={{ color: "#aaa", fontSize: "12px" }}>
                    Rental duration
                  </span>

                  <span style={{ color: "#eee", fontSize: "12px" }}>
                    {rentalDays > 0
                      ? `${rentalDays} ${rentalDays === 1 ? "day" : "days"}`
                      : "Select valid dates"}
                  </span>
                </div>

                <div
                  className="d-flex justify-content-between align-items-center pt-3 mt-2"
                  style={{
                    borderTop: "1px solid rgba(214,174,85,0.2)",
                  }}
                >
                  <span className="fw-bold" style={{ color: "#eee" }}>
                    Estimated Total
                  </span>

                  <h5 className="fw-bold mb-0" style={{ color: gold }}>
                    {formatPrice(estimatedTotal)}
                  </h5>
                </div>

                <p
                  className="mb-0 mt-2"
                  style={{ color: "#888", fontSize: "10px" }}
                >
                  Final charges and availability are subject to provider
                  confirmation.
                </p>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setSelectedVehicle(null)}
                  className="btn flex-grow-1"
                  style={{
                    background: "#292929",
                    color: "#ccc",
                    borderRadius: "9px",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={rentalDays < 1 || !pickupLocation.trim()}
                  className="btn flex-grow-1 fw-bold"
                  style={{
                    background:
                      rentalDays < 1
                        ? "#555"
                        : "linear-gradient(135deg, #F2D58A, #B88932)",
                    color: "#111",
                    borderRadius: "9px",
                    opacity: rentalDays < 1 ? 0.6 : 1,
                  }}
                >
                  Request Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Confirmation */}
      {booking && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(7px)",
            zIndex: 2100,
          }}
        >
          <div
            className="w-100 p-4 text-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-success-title"
            style={{
              maxWidth: "430px",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              borderRadius: "16px",
              boxShadow: "0 20px 70px rgba(0,0,0,0.6)",
            }}
          >
            <div
              className="d-inline-flex align-items-center justify-content-center mb-3"
              style={{
                width: "65px",
                height: "65px",
                borderRadius: "50%",
                background: "rgba(60,180,100,0.12)",
              }}
            >
              <CheckCircle2 size={35} color="#79D69A" />
            </div>

            <h4
              id="booking-success-title"
              className="fw-bold mb-2"
              style={{ color: "#fff" }}
            >
              Booking Request Created!
            </h4>

            <p style={{ color: "#999", fontSize: "13px" }}>
              Your rental request has been prepared successfully.
            </p>

            <div
              className="text-start p-3 my-4"
              style={{
                background: "#222",
                borderRadius: "10px",
              }}
            >
              <div className="d-flex justify-content-between mb-2">
                <span style={{ color: "#999", fontSize: "12px" }}>Vehicle</span>
                <span style={{ color: "#eee", fontSize: "12px" }}>
                  {booking.vehicle}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span style={{ color: "#999", fontSize: "12px" }}>
                  Duration
                </span>
                <span style={{ color: "#eee", fontSize: "12px" }}>
                  {booking.days} days
                </span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span style={{ color: "#999", fontSize: "12px" }}>Pickup</span>
                <span style={{ color: "#eee", fontSize: "12px" }}>
                  {booking.pickupDate}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span style={{ color: "#999", fontSize: "12px" }}>Return</span>
                <span style={{ color: "#eee", fontSize: "12px" }}>
                  {booking.returnDate}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span style={{ color: "#999", fontSize: "12px" }}>
                  Pickup Location
                </span>
                <span style={{ color: "#eee", fontSize: "12px" }}>
                  {booking.pickupLocation}
                </span>
              </div>

              <div
                className="d-flex justify-content-between pt-3 mt-2"
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <span className="fw-bold" style={{ color: "#eee" }}>
                  Estimated Total
                </span>

                <span className="fw-bold" style={{ color: gold }}>
                  {formatPrice(booking.total)}
                </span>
              </div>
            </div>

            <p style={{ color: "#888", fontSize: "11px" }}>
              This is a frontend demonstration. The request has not yet been
              sent to a rental provider.
            </p>

            <button
              type="button"
              onClick={closeBookingConfirmation}
              className="btn w-100 fw-bold py-2 mt-2"
              style={{
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#111",
                border: "none",
                borderRadius: "9px",
              }}
            >
              Continue Exploring
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CarRentals;
