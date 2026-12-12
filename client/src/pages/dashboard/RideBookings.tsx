import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  CarFront,
  ArrowRight,
  Plus,
  X,
  CheckCircle2,
  UserRound,
  Navigation,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";

type RideStatus = "Available" | "Full" | "Completed";

type Ride = {
  id: number;
  driver: string;
  vehicle: string;
  registration: string;
  origin: string;
  destination: string;
  date: string;
  time: string;
  price: number;
  seats: number;
  totalSeats: number;
  status: RideStatus;
  image: string;
};

type RideRequest = {
  id: number;
  rideId: number;
  passenger: string;
  origin: string;
  destination: string;
  seats: number;
  status: "Pending" | "Accepted" | "Declined";
};

const today = new Date();

const getLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialRides: Ride[] = [
  {
    id: 1,
    driver: "James Mwangi",
    vehicle: "Toyota Fielder",
    registration: "KDA 234A",
    origin: "Nairobi",
    destination: "Kirinyaga",
    date: getLocalDate(today),
    time: "08:30",
    price: 800,
    seats: 3,
    totalSeats: 4,
    status: "Available",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900",
  },
  {
    id: 2,
    driver: "Brian Kamau",
    vehicle: "Toyota Noah",
    registration: "KCB 512B",
    origin: "Nairobi",
    destination: "Mombasa",
    date: getLocalDate(today),
    time: "09:00",
    price: 1800,
    seats: 2,
    totalSeats: 7,
    status: "Available",
    image: "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=900",
  },
  {
    id: 3,
    driver: "Peter Maina",
    vehicle: "Mazda Demio",
    registration: "KDD 809C",
    origin: "Nyeri",
    destination: "Nairobi",
    date: getLocalDate(today),
    time: "10:00",
    price: 1000,
    seats: 0,
    totalSeats: 4,
    status: "Full",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900",
  },
  {
    id: 4,
    driver: "David Otieno",
    vehicle: "Toyota Axio",
    registration: "KCE 921D",
    origin: "Kisumu",
    destination: "Nakuru",
    date: getLocalDate(today),
    time: "11:30",
    price: 1200,
    seats: 3,
    totalSeats: 4,
    status: "Available",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
  },
];

const initialMyRides: Ride[] = [
  {
    id: 101,
    driver: "Dennis Munene",
    vehicle: "Toyota Axio",
    registration: "KDA 123X",
    origin: "Kutus",
    destination: "Nairobi",
    date: getLocalDate(today),
    time: "07:30",
    price: 900,
    seats: 2,
    totalSeats: 4,
    status: "Available",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900",
  },
];

function RideBookings() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [activeRole, setActiveRole] = useState<"Passenger" | "Driver">(
    "Passenger",
  );

  const [rides, setRides] = useState<Ride[]>(initialRides);
  const [myRides, setMyRides] = useState<Ride[]>(initialMyRides);
  const [requests, setRequests] = useState<RideRequest[]>([]);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [showRideModal, setShowRideModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [passengerForm, setPassengerForm] = useState({
    name: "",
    pickup: "",
    destination: "",
    seats: "1",
  });

  const [driverForm, setDriverForm] = useState({
    vehicle: "",
    registration: "",
    origin: "",
    destination: "",
    date: getLocalDate(today),
    time: "08:00",
    price: "",
    totalSeats: "4",
  });

  const [driverTab, setDriverTab] = useState<"My Rides" | "Requests">(
    "My Rides",
  );

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".ride-heading", {
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".ride-stat", {
        opacity: 0,
        y: 20,
        stagger: 0.12,
        duration: 0.6,
        delay: 0.1,
      });

      gsap.from(".ride-card", {
        opacity: 0,
        y: 25,
        stagger: 0.12,
        duration: 0.6,
        delay: 0.2,
      });
    }, pageRef);

    return () => context.revert();
  }, [activeRole, driverTab]);

  useEffect(() => {
    if (!selectedRide && !showRideModal && !successMessage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedRide(null);
        setShowRideModal(false);
        setSuccessMessage("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRide, showRideModal, successMessage]);

  const availableRides = useMemo(() => {
    return rides.filter((ride) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        `${ride.origin} ${ride.destination} ${ride.vehicle} ${ride.driver}`
          .toLowerCase()
          .includes(searchValue);

      const matchesDate = !dateFilter || ride.date === dateFilter;

      return (
        matchesSearch &&
        matchesDate &&
        ride.status === "Available" &&
        ride.seats > 0
      );
    });
  }, [rides, search, dateFilter]);

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending",
  );

  const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-KE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const requestRide = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRide) return;

    const seatsRequested = Number(passengerForm.seats);

    if (seatsRequested < 1 || seatsRequested > selectedRide.seats) {
      return;
    }

    const newRequest: RideRequest = {
      id: Date.now(),
      rideId: selectedRide.id,
      passenger: passengerForm.name.trim(),
      origin: passengerForm.pickup.trim(),
      destination: passengerForm.destination.trim(),
      seats: seatsRequested,
      status: "Pending",
    };

    setRequests((previous) => [newRequest, ...previous]);

    setRides((previous) =>
      previous.map((ride) =>
        ride.id === selectedRide.id
          ? {
              ...ride,
              seats: ride.seats - seatsRequested,
              status: ride.seats - seatsRequested === 0 ? "Full" : "Available",
            }
          : ride,
      ),
    );

    setSelectedRide(null);
    setPassengerForm({
      name: "",
      pickup: "",
      destination: "",
      seats: "1",
    });

    setSuccessMessage(
      "Your ride request has been created successfully. The driver can now review it.",
    );
  };

  const createRide = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newRide: Ride = {
      id: Date.now(),
      driver: "Dennis Munene",
      vehicle: driverForm.vehicle.trim(),
      registration: driverForm.registration.trim().toUpperCase(),
      origin: driverForm.origin.trim(),
      destination: driverForm.destination.trim(),
      date: driverForm.date,
      time: driverForm.time,
      price: Number(driverForm.price),
      seats: Number(driverForm.totalSeats),
      totalSeats: Number(driverForm.totalSeats),
      status: "Available",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900",
    };

    setMyRides((previous) => [newRide, ...previous]);

    setDriverForm({
      vehicle: "",
      registration: "",
      origin: "",
      destination: "",
      date: getLocalDate(today),
      time: "08:00",
      price: "",
      totalSeats: "4",
    });

    setShowRideModal(false);
    setSuccessMessage("Your ride has been published successfully.");
  };

  const updateRequestStatus = (
    requestId: number,
    status: "Accepted" | "Declined",
  ) => {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === requestId ? { ...request, status } : request,
      ),
    );
  };

  const deleteMyRide = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this ride?",
    );

    if (confirmed) {
      setMyRides((previous) => previous.filter((ride) => ride.id !== id));
    }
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
      {/* Heading */}
      <section className="ride-heading mb-4">
        <p
          className="text-uppercase mb-2"
          style={{
            color: gold,
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "3px",
          }}
        >
          TRAVEL SMART WITH CARZ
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
              Ride Bookings
            </h2>

            <p className="mb-0" style={{ color: "#888", fontSize: "14px" }}>
              Find a ride or offer available seats on your next journey.
            </p>
          </div>

          <div
            className="d-flex p-1 gap-1"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "10px",
            }}
          >
            {(["Passenger", "Driver"] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setActiveRole(role)}
                className="btn btn-sm px-3 py-2 d-flex align-items-center gap-2"
                style={{
                  background:
                    activeRole === role
                      ? "linear-gradient(135deg, #F2D58A, #B88932)"
                      : "transparent",
                  color: activeRole === role ? "#111" : "#999",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "12px",
                }}
              >
                {role === "Passenger" ? (
                  <UserRound size={15} />
                ) : (
                  <CarFront size={15} />
                )}
                {role}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="row g-3 mb-4">
        {[
          {
            title: "Available Rides",
            value: rides.filter((ride) => ride.status === "Available").length,
            icon: CarFront,
          },
          {
            title: "My Ride Listings",
            value: myRides.length,
            icon: Navigation,
          },
          {
            title: "Pending Requests",
            value: pendingRequests.length,
            icon: Clock3,
          },
          {
            title: "Booking Requests",
            value: requests.length,
            icon: CheckCircle2,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-6 col-xl-3" key={stat.title}>
              <div
                className="ride-stat p-3 p-md-4 h-100"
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
                  {String(stat.value).padStart(2, "0")}
                </h3>
              </div>
            </div>
          );
        })}
      </section>

      {/* Passenger Interface */}
      {activeRole === "Passenger" && (
        <>
          <section
            className="p-3 p-md-4 mb-4"
            style={{
              background: "#111",
              border: "1px solid rgba(214,174,85,0.13)",
              borderRadius: "14px",
            }}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <Navigation size={17} color={gold} />
              <h6 className="fw-bold mb-0" style={{ color: "#eee" }}>
                Find Your Journey
              </h6>
            </div>

            <div className="row g-3">
              <div className="col-12 col-lg-8">
                <label
                  className="form-label"
                  style={{ color: "#999", fontSize: "12px" }}
                >
                  Search routes, vehicles or drivers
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
                    placeholder="e.g. Nairobi to Kirinyaga..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    style={{ ...inputStyle, paddingLeft: "38px" }}
                  />
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <label
                  className="form-label"
                  style={{ color: "#999", fontSize: "12px" }}
                >
                  Travel Date
                </label>

                <input
                  type="date"
                  min={getLocalDate(today)}
                  className="form-control"
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
              <span style={{ color: "#777", fontSize: "12px" }}>
                {availableRides.length} available rides found
              </span>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDateFilter("");
                }}
                className="btn btn-sm"
                style={{ color: gold, fontSize: "12px" }}
              >
                Clear Filters
              </button>
            </div>
          </section>

          <section>
            <div className="mb-3">
              <h5 className="fw-bold mb-1" style={{ color: "#eee" }}>
                Available Rides
              </h5>
              <p className="mb-0" style={{ color: "#777", fontSize: "12px" }}>
                Browse journeys offered by registered drivers.
              </p>
            </div>

            {availableRides.length > 0 ? (
              <div className="row g-3">
                {availableRides.map((ride) => (
                  <div className="col-12 col-xl-6" key={ride.id}>
                    <article
                      className="ride-card h-100 overflow-hidden"
                      style={{
                        background: "#171717",
                        border: "1px solid rgba(214,174,85,0.14)",
                        borderRadius: "14px",
                      }}
                    >
                      <div className="row g-0 h-100">
                        <div className="col-12 col-sm-4">
                          <img
                            src={ride.image}
                            alt={ride.vehicle}
                            className="w-100 h-100"
                            loading="lazy"
                            style={{
                              minHeight: "220px",
                              objectFit: "cover",
                            }}
                          />
                        </div>

                        <div className="col-12 col-sm-8 p-3">
                          <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                            <div>
                              <h6
                                className="fw-bold mb-1"
                                style={{ color: "#eee" }}
                              >
                                {ride.vehicle}
                              </h6>
                              <span style={{ color: "#888", fontSize: "11px" }}>
                                {ride.registration}
                              </span>
                            </div>

                            <span
                              className="px-2 py-1"
                              style={{
                                color: "#79D69A",
                                background: "rgba(60,180,100,0.12)",
                                borderRadius: "6px",
                                fontSize: "10px",
                              }}
                            >
                              {ride.seats} seats left
                            </span>
                          </div>

                          <div className="mb-3">
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <MapPin size={15} color={gold} />
                              <span style={{ color: "#eee", fontSize: "13px" }}>
                                {ride.origin}
                              </span>
                            </div>

                            <div
                              className="ms-2 mb-2"
                              style={{
                                height: "16px",
                                borderLeft: "1px dashed rgba(214,174,85,0.5)",
                              }}
                            />

                            <div className="d-flex align-items-center gap-2">
                              <Navigation size={15} color={gold} />
                              <span style={{ color: "#eee", fontSize: "13px" }}>
                                {ride.destination}
                              </span>
                            </div>
                          </div>

                          <div
                            className="d-flex flex-wrap gap-3 mb-3"
                            style={{
                              color: "#999",
                              fontSize: "11px",
                            }}
                          >
                            <span className="d-flex align-items-center gap-1">
                              <CalendarDays size={13} color={gold} />
                              {formatDate(ride.date)}
                            </span>

                            <span className="d-flex align-items-center gap-1">
                              <Clock3 size={13} color={gold} />
                              {ride.time}
                            </span>

                            <span className="d-flex align-items-center gap-1">
                              <Users size={13} color={gold} />
                              {ride.seats} seats
                            </span>
                          </div>

                          <div
                            className="d-flex justify-content-between align-items-center pt-3"
                            style={{
                              borderTop: "1px solid rgba(255,255,255,0.07)",
                            }}
                          >
                            <div>
                              <span style={{ color: "#888", fontSize: "10px" }}>
                                Per passenger
                              </span>
                              <h5
                                className="fw-bold mb-0"
                                style={{ color: gold }}
                              >
                                {formatPrice(ride.price)}
                              </h5>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedRide(ride)}
                              className="btn btn-sm d-flex align-items-center gap-2 px-3 py-2"
                              style={{
                                background:
                                  "linear-gradient(135deg, #F2D58A, #B88932)",
                                color: "#111",
                                border: "none",
                                fontWeight: 700,
                                borderRadius: "8px",
                              }}
                            >
                              Book Ride
                              <ArrowRight size={14} />
                            </button>
                          </div>

                          <p
                            className="mb-0 mt-3"
                            style={{ color: "#888", fontSize: "10px" }}
                          >
                            Driver: {ride.driver}
                          </p>
                        </div>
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
                <h5 style={{ color: "#eee" }}>No rides found</h5>
                <p style={{ color: "#888", fontSize: "13px" }}>
                  Try another route or travel date.
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {/* Driver Interface */}
      {activeRole === "Driver" && (
        <section>
          <div
            className="p-3 p-md-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
            style={{
              background: "linear-gradient(120deg, #191919, #111)",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "14px",
            }}
          >
            <div>
              <p
                className="mb-1 text-uppercase"
                style={{
                  color: gold,
                  fontSize: "10px",
                  letterSpacing: "2px",
                }}
              >
                DRIVER CENTRE
              </p>
              <h5 className="fw-bold mb-1" style={{ color: "#fff" }}>
                Manage Your Rides
              </h5>
              <p className="mb-0" style={{ color: "#888", fontSize: "12px" }}>
                Publish journeys and manage passenger requests.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowRideModal(true)}
              className="btn d-flex align-items-center gap-2 px-4 py-3"
              style={{
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#111",
                fontWeight: 700,
                border: "none",
                borderRadius: "9px",
                fontSize: "12px",
              }}
            >
              <Plus size={17} />
              Publish a Ride
            </button>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4">
            {(["My Rides", "Requests"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setDriverTab(tab)}
                className="btn btn-sm px-3 py-2"
                style={{
                  background:
                    driverTab === tab ? "rgba(214,174,85,0.16)" : "#191919",
                  border:
                    driverTab === tab
                      ? `1px solid ${gold}`
                      : "1px solid rgba(255,255,255,0.08)",
                  color: driverTab === tab ? gold : "#999",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              >
                {tab}
                {tab === "Requests" && pendingRequests.length > 0 && (
                  <span
                    className="ms-2 px-2 py-1"
                    style={{
                      background: "rgba(214,174,85,0.15)",
                      borderRadius: "20px",
                    }}
                  >
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {driverTab === "My Rides" && (
            <div className="row g-3">
              {myRides.map((ride) => (
                <div className="col-12 col-xl-6" key={ride.id}>
                  <article
                    className="ride-card p-3 p-md-4 h-100"
                    style={{
                      background: "#171717",
                      border: "1px solid rgba(214,174,85,0.14)",
                      borderRadius: "13px",
                    }}
                  >
                    <div className="d-flex justify-content-between gap-2 mb-3">
                      <div>
                        <h6 className="fw-bold mb-1" style={{ color: "#eee" }}>
                          {ride.vehicle}
                        </h6>
                        <span style={{ color: "#888", fontSize: "11px" }}>
                          {ride.registration}
                        </span>
                      </div>

                      <span
                        className="px-2 py-1"
                        style={{
                          height: "fit-content",
                          background:
                            ride.status === "Available"
                              ? "rgba(60,180,100,0.12)"
                              : "rgba(214,174,85,0.12)",
                          color: ride.status === "Available" ? "#79D69A" : gold,
                          borderRadius: "6px",
                          fontSize: "10px",
                        }}
                      >
                        {ride.status}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2 mb-2">
                      <MapPin size={15} color={gold} />
                      <span style={{ color: "#eee", fontSize: "13px" }}>
                        {ride.origin}
                      </span>
                      <ArrowRight size={14} color="#777" />
                      <span style={{ color: "#eee", fontSize: "13px" }}>
                        {ride.destination}
                      </span>
                    </div>

                    <div
                      className="d-flex flex-wrap gap-3 py-3 my-3"
                      style={{
                        borderTop: "1px solid rgba(255,255,255,0.07)",
                        borderBottom: "1px solid rgba(255,255,255,0.07)",
                        color: "#999",
                        fontSize: "11px",
                      }}
                    >
                      <span className="d-flex align-items-center gap-1">
                        <CalendarDays size={13} color={gold} />
                        {formatDate(ride.date)}
                      </span>

                      <span className="d-flex align-items-center gap-1">
                        <Clock3 size={13} color={gold} />
                        {ride.time}
                      </span>

                      <span className="d-flex align-items-center gap-1">
                        <Users size={13} color={gold} />
                        {ride.seats}/{ride.totalSeats} seats available
                      </span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span style={{ color: "#888", fontSize: "10px" }}>
                          Price per passenger
                        </span>
                        <h5 className="fw-bold mb-0" style={{ color: gold }}>
                          {formatPrice(ride.price)}
                        </h5>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteMyRide(ride.id)}
                        className="btn btn-sm"
                        aria-label={`Delete ${ride.vehicle} ride`}
                        style={{
                          background: "rgba(240,100,100,0.1)",
                          color: "#F08080",
                          border: "1px solid rgba(240,100,100,0.2)",
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                </div>
              ))}

              {myRides.length === 0 && (
                <div className="col-12 text-center py-5">
                  <CarFront size={40} color={gold} className="mb-3" />
                  <h5 style={{ color: "#eee" }}>No rides published yet</h5>
                  <p style={{ color: "#888", fontSize: "13px" }}>
                    Publish your first journey to start receiving requests.
                  </p>
                </div>
              )}
            </div>
          )}

          {driverTab === "Requests" && (
            <div
              className="p-3 p-md-4"
              style={{
                background: "#111",
                border: "1px solid rgba(214,174,85,0.13)",
                borderRadius: "14px",
              }}
            >
              <h6 className="fw-bold mb-3" style={{ color: "#eee" }}>
                Passenger Requests
              </h6>

              {requests.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {requests.map((request) => (
                    <div
                      key={request.id}
                      className="p-3"
                      style={{
                        background: "#191919",
                        border: "1px solid rgba(214,174,85,0.12)",
                        borderRadius: "10px",
                      }}
                    >
                      <div className="d-flex flex-wrap justify-content-between gap-2">
                        <div>
                          <h6
                            className="fw-bold mb-1"
                            style={{ color: "#eee" }}
                          >
                            {request.passenger}
                          </h6>
                          <p
                            className="mb-1"
                            style={{ color: "#aaa", fontSize: "12px" }}
                          >
                            {request.origin} → {request.destination}
                          </p>
                          <span style={{ color: "#888", fontSize: "11px" }}>
                            {request.seats} seat(s) requested
                          </span>
                        </div>

                        <span
                          style={{
                            color:
                              request.status === "Accepted"
                                ? "#79D69A"
                                : request.status === "Declined"
                                  ? "#F08080"
                                  : gold,
                            fontSize: "11px",
                          }}
                        >
                          {request.status}
                        </span>
                      </div>

                      {request.status === "Pending" && (
                        <div className="d-flex gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateRequestStatus(request.id, "Accepted")
                            }
                            className="btn btn-sm"
                            style={{
                              background: "rgba(60,180,100,0.13)",
                              color: "#79D69A",
                              border: "1px solid rgba(60,180,100,0.2)",
                            }}
                          >
                            Accept Request
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateRequestStatus(request.id, "Declined")
                            }
                            className="btn btn-sm"
                            style={{
                              background: "rgba(240,100,100,0.1)",
                              color: "#F08080",
                              border: "1px solid rgba(240,100,100,0.2)",
                            }}
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <Users size={35} color={gold} className="mb-3" />
                  <h6 style={{ color: "#eee" }}>No passenger requests yet</h6>
                  <p style={{ color: "#888", fontSize: "12px" }}>
                    New requests will appear here.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Passenger Booking Modal */}
      {selectedRide && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(7px)",
            zIndex: 2000,
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRide(null);
            }
          }}
        >
          <div
            className="w-100 p-3 p-md-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="passenger-modal-title"
            style={{
              maxWidth: "500px",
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
                  PASSENGER BOOKING
                </p>
                <h5
                  id="passenger-modal-title"
                  className="fw-bold mb-0"
                  style={{ color: "#fff" }}
                >
                  Request a Seat
                </h5>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRide(null)}
                className="btn"
                style={{ color: "#aaa" }}
                aria-label="Close booking modal"
              >
                <X size={20} />
              </button>
            </div>

            <div
              className="p-3 mb-4"
              style={{
                background: "#222",
                borderRadius: "10px",
                border: "1px solid rgba(214,174,85,0.15)",
              }}
            >
              <h6 className="fw-bold mb-2" style={{ color: "#fff" }}>
                {selectedRide.vehicle}
              </h6>
              <p className="mb-2" style={{ color: "#aaa", fontSize: "12px" }}>
                {selectedRide.origin} → {selectedRide.destination}
              </p>
              <div className="d-flex justify-content-between">
                <span style={{ color: "#888", fontSize: "11px" }}>
                  {formatDate(selectedRide.date)} · {selectedRide.time}
                </span>
                <span
                  style={{ color: gold, fontSize: "12px", fontWeight: 700 }}
                >
                  {formatPrice(selectedRide.price)} / seat
                </span>
              </div>
            </div>

            <form onSubmit={requestRide}>
              <div className="mb-3">
                <label
                  htmlFor="passenger-name"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Passenger Name
                </label>
                <input
                  id="passenger-name"
                  required
                  value={passengerForm.name}
                  onChange={(event) =>
                    setPassengerForm({
                      ...passengerForm,
                      name: event.target.value,
                    })
                  }
                  className="form-control"
                  placeholder="Enter your full name"
                  style={inputStyle}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="passenger-pickup"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Pickup Point
                  </label>
                  <input
                    id="passenger-pickup"
                    required
                    value={passengerForm.pickup}
                    onChange={(event) =>
                      setPassengerForm({
                        ...passengerForm,
                        pickup: event.target.value,
                      })
                    }
                    className="form-control"
                    placeholder="Pickup location"
                    style={inputStyle}
                  />
                </div>

                <div className="col-6">
                  <label
                    htmlFor="passenger-destination"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Destination
                  </label>
                  <input
                    id="passenger-destination"
                    required
                    value={passengerForm.destination}
                    onChange={(event) =>
                      setPassengerForm({
                        ...passengerForm,
                        destination: event.target.value,
                      })
                    }
                    className="form-control"
                    placeholder="Destination"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label
                  htmlFor="passenger-seats"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Number of Seats
                </label>
                <select
                  id="passenger-seats"
                  value={passengerForm.seats}
                  onChange={(event) =>
                    setPassengerForm({
                      ...passengerForm,
                      seats: event.target.value,
                    })
                  }
                  className="form-select"
                  style={inputStyle}
                >
                  {Array.from(
                    { length: selectedRide.seats },
                    (_, index) => index + 1,
                  ).map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Seat" : "Seats"}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="d-flex justify-content-between align-items-center p-3 mt-4"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "10px",
                }}
              >
                <span style={{ color: "#ccc", fontSize: "12px" }}>
                  Estimated Fare
                </span>
                <h5 className="fw-bold mb-0" style={{ color: gold }}>
                  {formatPrice(
                    selectedRide.price * Number(passengerForm.seats),
                  )}
                </h5>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setSelectedRide(null)}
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
                  className="btn flex-grow-1 fw-bold"
                  style={{
                    background: "linear-gradient(135deg, #F2D58A, #B88932)",
                    color: "#111",
                    borderRadius: "9px",
                  }}
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Driver Publish Ride Modal */}
      {showRideModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(7px)",
            zIndex: 2000,
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowRideModal(false);
            }
          }}
        >
          <div
            className="w-100 p-3 p-md-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-ride-title"
            style={{
              maxWidth: "570px",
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
                  DRIVER CENTRE
                </p>
                <h5
                  id="publish-ride-title"
                  className="fw-bold mb-0"
                  style={{ color: "#fff" }}
                >
                  Publish a New Ride
                </h5>
              </div>

              <button
                type="button"
                onClick={() => setShowRideModal(false)}
                className="btn"
                style={{ color: "#aaa" }}
                aria-label="Close publish ride modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createRide}>
              <div className="mb-3">
                <label
                  htmlFor="driver-vehicle"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Vehicle Model
                </label>
                <input
                  id="driver-vehicle"
                  required
                  value={driverForm.vehicle}
                  onChange={(event) =>
                    setDriverForm({
                      ...driverForm,
                      vehicle: event.target.value,
                    })
                  }
                  className="form-control"
                  placeholder="e.g. Toyota Axio"
                  style={inputStyle}
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="driver-registration"
                  className="form-label"
                  style={{ color: "#bbb", fontSize: "12px" }}
                >
                  Vehicle Registration
                </label>
                <input
                  id="driver-registration"
                  required
                  value={driverForm.registration}
                  onChange={(event) =>
                    setDriverForm({
                      ...driverForm,
                      registration: event.target.value,
                    })
                  }
                  className="form-control"
                  placeholder="e.g. KDA 123X"
                  style={inputStyle}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="driver-origin"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Starting Point
                  </label>
                  <input
                    id="driver-origin"
                    required
                    value={driverForm.origin}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        origin: event.target.value,
                      })
                    }
                    className="form-control"
                    placeholder="Nairobi"
                    style={inputStyle}
                  />
                </div>

                <div className="col-6">
                  <label
                    htmlFor="driver-destination"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Destination
                  </label>
                  <input
                    id="driver-destination"
                    required
                    value={driverForm.destination}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        destination: event.target.value,
                      })
                    }
                    className="form-control"
                    placeholder="Kirinyaga"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="driver-date"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Travel Date
                  </label>
                  <input
                    id="driver-date"
                    required
                    type="date"
                    min={getLocalDate(today)}
                    value={driverForm.date}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        date: event.target.value,
                      })
                    }
                    className="form-control"
                    style={inputStyle}
                  />
                </div>

                <div className="col-6">
                  <label
                    htmlFor="driver-time"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Departure Time
                  </label>
                  <input
                    id="driver-time"
                    required
                    type="time"
                    value={driverForm.time}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        time: event.target.value,
                      })
                    }
                    className="form-control"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label
                    htmlFor="driver-price"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Fare Per Passenger (KES)
                  </label>
                  <input
                    id="driver-price"
                    required
                    type="number"
                    min="1"
                    value={driverForm.price}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        price: event.target.value,
                      })
                    }
                    className="form-control"
                    placeholder="800"
                    style={inputStyle}
                  />
                </div>

                <div className="col-6">
                  <label
                    htmlFor="driver-seats"
                    className="form-label"
                    style={{ color: "#bbb", fontSize: "12px" }}
                  >
                    Available Seats
                  </label>
                  <select
                    id="driver-seats"
                    value={driverForm.totalSeats}
                    onChange={(event) =>
                      setDriverForm({
                        ...driverForm,
                        totalSeats: event.target.value,
                      })
                    }
                    className="form-select"
                    style={inputStyle}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((seats) => (
                      <option key={seats} value={seats}>
                        {seats} {seats === 1 ? "Seat" : "Seats"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                className="p-3 mt-4 d-flex gap-2 align-items-start"
                style={{
                  background: "rgba(214,174,85,0.07)",
                  border: "1px solid rgba(214,174,85,0.17)",
                  borderRadius: "9px",
                }}
              >
                <ShieldCheck size={17} color={gold} />
                <p className="mb-0" style={{ color: "#aaa", fontSize: "11px" }}>
                  Ensure your vehicle information and available seats are
                  accurate before publishing your ride.
                </p>
              </div>

              <div className="d-flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowRideModal(false)}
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
                  className="btn flex-grow-1 fw-bold"
                  style={{
                    background: "linear-gradient(135deg, #F2D58A, #B88932)",
                    color: "#111",
                    borderRadius: "9px",
                  }}
                >
                  Publish Ride
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Feedback */}
      {successMessage && (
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
            aria-labelledby="ride-success-title"
            style={{
              maxWidth: "420px",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              borderRadius: "16px",
              boxShadow: "0 20px 70px rgba(0,0,0,0.6)",
            }}
          >
            <CheckCircle2 size={45} color="#79D69A" className="mb-3" />

            <h5
              id="ride-success-title"
              className="fw-bold mb-2"
              style={{ color: "#fff" }}
            >
              Successfully Submitted!
            </h5>

            <p style={{ color: "#999", fontSize: "13px" }}>{successMessage}</p>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              className="btn w-100 fw-bold mt-3 py-2"
              style={{
                background: "linear-gradient(135deg, #F2D58A, #B88932)",
                color: "#111",
                border: "none",
                borderRadius: "9px",
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RideBookings;
