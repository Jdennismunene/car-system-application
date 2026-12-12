import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Route,
  Navigation,
  Clock3,
  CheckCircle2,
  CalendarDays,
  Wallet,
  CarFront,
  Eye,
  X,
  Phone,
  Users,
  Play,
  Flag,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type TripStatus = "Scheduled" | "In Progress" | "Completed" | "Cancelled";

interface DriverTrip {
  id: number;
  reference: string;
  passenger: string;
  initials: string;
  phone: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  distance: string;
  duration: string;
  fare: number;
  paymentMethod: string;
  rideType: string;
  passengers: number;
  notes: string;
  status: TripStatus;
  timestamp: number;
}

const initialTrips: DriverTrip[] = [
  {
    id: 1,
    reference: "CRZ-TR-3012",
    passenger: "James Mwangi",
    initials: "JM",
    phone: "+254 712 345 678",
    pickup: "Kutus Town Centre",
    destination: "Kerugoya Town",
    date: "Today",
    time: "10:30 AM",
    distance: "12.5 km",
    duration: "25 minutes",
    fare: 850,
    paymentMethod: "M-Pesa",
    rideType: "Standard Ride",
    passengers: 2,
    notes: "Please call when you arrive at the pickup point.",
    status: "In Progress",
    timestamp: 6,
  },
  {
    id: 2,
    reference: "CRZ-TR-3013",
    passenger: "Peter Kamau",
    initials: "PK",
    phone: "+254 733 567 890",
    pickup: "Kerugoya Town",
    destination: "Kagumo",
    date: "Tomorrow",
    time: "8:00 AM",
    distance: "8.4 km",
    duration: "18 minutes",
    fare: 650,
    paymentMethod: "M-Pesa",
    rideType: "Scheduled Ride",
    passengers: 1,
    notes: "Please arrive a few minutes early.",
    status: "Scheduled",
    timestamp: 5,
  },
  {
    id: 3,
    reference: "CRZ-TR-3014",
    passenger: "Grace Achieng",
    initials: "GA",
    phone: "+254 701 678 901",
    pickup: "Kutus Market",
    destination: "Sagana Shopping Centre",
    date: "Today",
    time: "9:00 AM",
    distance: "15.6 km",
    duration: "30 minutes",
    fare: 1000,
    paymentMethod: "Cash",
    rideType: "Standard Ride",
    passengers: 3,
    notes: "We will have small shopping bags.",
    status: "Completed",
    timestamp: 4,
  },
  {
    id: 4,
    reference: "CRZ-TR-3015",
    passenger: "Brian Otieno",
    initials: "BO",
    phone: "+254 711 789 012",
    pickup: "Kerugoya Bus Park",
    destination: "Kutus Town",
    date: "Yesterday",
    time: "4:00 PM",
    distance: "11.8 km",
    duration: "22 minutes",
    fare: 800,
    paymentMethod: "M-Pesa",
    rideType: "Standard Ride",
    passengers: 1,
    notes: "No additional instructions.",
    status: "Completed",
    timestamp: 3,
  },
  {
    id: 5,
    reference: "CRZ-TR-3016",
    passenger: "Mary Njeri",
    initials: "MN",
    phone: "+254 714 111 222",
    pickup: "Kagumo",
    destination: "Kirinyaga University",
    date: "Tomorrow",
    time: "7:30 AM",
    distance: "9.6 km",
    duration: "20 minutes",
    fare: 700,
    paymentMethod: "Cash",
    rideType: "Scheduled Ride",
    passengers: 2,
    notes: "Pickup is outside the main shopping centre.",
    status: "Scheduled",
    timestamp: 2,
  },
  {
    id: 6,
    reference: "CRZ-TR-3017",
    passenger: "Mary Wanjiku",
    initials: "MW",
    phone: "+254 722 456 789",
    pickup: "Kirinyaga University",
    destination: "Sagana",
    date: "Yesterday",
    time: "11:15 AM",
    distance: "18.2 km",
    duration: "35 minutes",
    fare: 1200,
    paymentMethod: "Cash",
    rideType: "Standard Ride",
    passengers: 1,
    notes: "I will be waiting near the main gate.",
    status: "Cancelled",
    timestamp: 1,
  },
];

const statusStyles: Record<
  TripStatus,
  { color: string; background: string; border: string }
> = {
  Scheduled: {
    color: lightGold,
    background: "rgba(214,174,85,0.12)",
    border: "rgba(214,174,85,0.28)",
  },
  "In Progress": {
    color: "#75B9FF",
    background: "rgba(75,155,255,0.12)",
    border: "rgba(75,155,255,0.25)",
  },
  Completed: {
    color: "#75D6A0",
    background: "rgba(75,200,130,0.12)",
    border: "rgba(75,200,130,0.25)",
  },
  Cancelled: {
    color: "#E58C8C",
    background: "rgba(229,100,100,0.12)",
    border: "rgba(229,100,100,0.25)",
  },
};

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

function DriverTrips() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [trips, setTrips] = useState<DriverTrip[]>(initialTrips);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | TripStatus>("All");
  const [selectedTrip, setSelectedTrip] = useState<DriverTrip | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-trips-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-trips-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".driver-trips-content", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const counts = useMemo(
    () => ({
      all: trips.length,
      scheduled: trips.filter((trip) => trip.status === "Scheduled").length,
      inProgress: trips.filter((trip) => trip.status === "In Progress").length,
      completed: trips.filter((trip) => trip.status === "Completed").length,
      cancelled: trips.filter((trip) => trip.status === "Cancelled").length,
    }),
    [trips],
  );

  const completedEarnings = useMemo(
    () =>
      trips
        .filter((trip) => trip.status === "Completed")
        .reduce((total, trip) => total + trip.fare, 0),
    [trips],
  );

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase();

    return trips
      .filter((trip) => {
        const matchesSearch =
          !query ||
          trip.passenger.toLowerCase().includes(query) ||
          trip.pickup.toLowerCase().includes(query) ||
          trip.destination.toLowerCase().includes(query) ||
          trip.reference.toLowerCase().includes(query);

        const matchesStatus =
          activeFilter === "All" || trip.status === activeFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [trips, search, activeFilter]);

  const updateTripStatus = (id: number, status: TripStatus) => {
    setTrips((current) =>
      current.map((trip) => (trip.id === id ? { ...trip, status } : trip)),
    );

    setSelectedTrip((current) =>
      current && current.id === id ? { ...current, status } : current,
    );
  };

  const filters: {
    label: "All" | TripStatus;
    count: number;
  }[] = [
    { label: "All", count: counts.all },
    { label: "Scheduled", count: counts.scheduled },
    { label: "In Progress", count: counts.inProgress },
    { label: "Completed", count: counts.completed },
    { label: "Cancelled", count: counts.cancelled },
  ];

  const statCards = [
    {
      label: "Total Trips",
      value: counts.all.toString(),
      description: "All assigned trips",
      icon: Route,
      color: gold,
    },
    {
      label: "Scheduled",
      value: counts.scheduled.toString(),
      description: "Upcoming rides",
      icon: CalendarDays,
      color: lightGold,
    },
    {
      label: "Completed Trips",
      value: counts.completed.toString(),
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "#75D6A0",
    },
    {
      label: "Completed Earnings",
      value: formatKES(completedEarnings),
      description: "From completed sample trips",
      icon: Wallet,
      color: "#75B9FF",
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  return (
    <div ref={pageRef} className="driver-trips-page text-white">
      {/* Header */}
      <div className="driver-trips-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / MY TRIPS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">My Trips</h2>
            <p className="mb-0" style={{ color: muted }}>
              Manage accepted rides, active journeys and completed trips.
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
            <CarFront size={18} />
            <span className="small fw-semibold">
              {counts.inProgress} Active Trip
              {counts.inProgress === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="driver-trips-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 41,
                      height: 41,
                      borderRadius: "11px",
                      background: `${stat.color}18`,
                      color: stat.color,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                <h4
                  className="fw-bold mb-2"
                  style={{
                    fontSize:
                      stat.label === "Completed Earnings"
                        ? "1.25rem"
                        : "1.7rem",
                  }}
                >
                  {stat.value}
                </h4>

                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trip list */}
      <section className="driver-trips-content p-3 p-lg-4" style={panelStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Trip Management</h5>
            <p className="small mb-0" style={{ color: muted }}>
              View trip information and update journey progress.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <TrendingUp size={17} color={gold} />
            <small style={{ color: muted }}>{counts.completed} completed</small>
          </div>
        </div>

        {/* Search */}
        <div className="row g-3 mb-3">
          <div className="col-12 col-lg-8">
            <div className="input-group">
              <span
                className="input-group-text"
                style={{
                  background: "#202020",
                  color: muted,
                  borderColor: "#383838",
                }}
              >
                <Search size={17} />
              </span>

              <input
                type="text"
                className="form-control"
                placeholder="Search passenger, location or trip reference..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{
                  background: "#202020",
                  border: "1px solid #383838",
                  color: "#fff",
                  boxShadow: "none",
                }}
              />
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div
              className="d-flex align-items-center justify-content-between h-100 px-3 py-2"
              style={{
                background: "#202020",
                border: "1px solid #383838",
                borderRadius: "9px",
              }}
            >
              <small style={{ color: muted }}>Trips displayed</small>
              <strong style={{ color: lightGold }}>
                {filteredTrips.length} / {trips.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Status filters */}
        <div
          className="d-flex flex-nowrap gap-2 overflow-auto pb-3 mb-3"
          style={{
            scrollbarWidth: "thin",
            borderBottom: "1px solid #303030",
          }}
        >
          {filters.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => setActiveFilter(filter.label)}
              className="btn btn-sm flex-shrink-0"
              style={{
                background:
                  activeFilter === filter.label
                    ? "rgba(214,174,85,0.14)"
                    : "transparent",
                border:
                  activeFilter === filter.label
                    ? `1px solid ${gold}`
                    : "1px solid #383838",
                color: activeFilter === filter.label ? lightGold : muted,
                borderRadius: "8px",
                padding: "8px 13px",
              }}
            >
              {filter.label}
              <span className="ms-2">{filter.count}</span>
            </button>
          ))}
        </div>

        {/* Cards */}
        {filteredTrips.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {filteredTrips.map((trip) => {
              const statusStyle = statusStyles[trip.status];

              return (
                <article
                  key={trip.id}
                  className="p-3 p-lg-4"
                  style={{
                    background:
                      trip.status === "In Progress"
                        ? "rgba(75,155,255,0.035)"
                        : "#151515",
                    border:
                      trip.status === "In Progress"
                        ? "1px solid rgba(75,155,255,0.25)"
                        : "1px solid #303030",
                    borderRadius: "13px",
                  }}
                >
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                        style={{
                          width: 46,
                          height: 46,
                          background: "rgba(214,174,85,0.13)",
                          color: lightGold,
                        }}
                      >
                        {trip.initials}
                      </div>

                      <div>
                        <h6 className="fw-bold mb-1">{trip.passenger}</h6>
                        <small style={{ color: muted }}>{trip.reference}</small>
                      </div>
                    </div>

                    <span
                      className="badge"
                      style={{
                        color: statusStyle.color,
                        background: statusStyle.background,
                        border: `1px solid ${statusStyle.border}`,
                        padding: "8px 11px",
                      }}
                    >
                      {trip.status}
                    </span>
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-lg-7">
                      <div
                        className="p-3 h-100"
                        style={{
                          background: "#111",
                          border: "1px solid #303030",
                          borderRadius: "10px",
                        }}
                      >
                        <div className="d-flex gap-3">
                          <div className="d-flex flex-column align-items-center">
                            <span
                              className="rounded-circle"
                              style={{
                                width: 10,
                                height: 10,
                                background: "#75D6A0",
                              }}
                            />
                            <span
                              style={{
                                height: 28,
                                width: 2,
                                background: "#444",
                              }}
                            />
                            <span
                              style={{
                                width: 10,
                                height: 10,
                                border: `2px solid ${gold}`,
                                borderRadius: "50%",
                              }}
                            />
                          </div>

                          <div className="flex-grow-1">
                            <div className="mb-3">
                              <small style={{ color: muted }}>
                                PICKUP LOCATION
                              </small>
                              <div className="small fw-semibold mt-1">
                                {trip.pickup}
                              </div>
                            </div>

                            <div>
                              <small style={{ color: muted }}>
                                DESTINATION
                              </small>
                              <div className="small fw-semibold mt-1">
                                {trip.destination}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          className="d-flex flex-wrap gap-3 mt-3 pt-3"
                          style={{ borderTop: "1px solid #303030" }}
                        >
                          <small
                            className="d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Route size={14} color={gold} />
                            {trip.distance}
                          </small>

                          <small
                            className="d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Clock3 size={14} color={gold} />
                            {trip.duration}
                          </small>

                          <small
                            className="d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Users size={14} color={gold} />
                            {trip.passengers} passenger
                            {trip.passengers === 1 ? "" : "s"}
                          </small>
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-lg-5">
                      <div
                        className="d-flex flex-column justify-content-between h-100 p-3"
                        style={{
                          background: "#111",
                          border: "1px solid #303030",
                          borderRadius: "10px",
                        }}
                      >
                        <div>
                          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                            <small style={{ color: muted }}>Trip Fare</small>
                            <strong
                              style={{
                                color: lightGold,
                                fontSize: "1.15rem",
                              }}
                            >
                              {formatKES(trip.fare)}
                            </strong>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-2">
                            <CalendarDays size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {trip.date} · {trip.time}
                            </small>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-2">
                            <CarFront size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {trip.rideType}
                            </small>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-3">
                            <Wallet size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {trip.paymentMethod}
                            </small>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTrip(trip)}
                            className="btn btn-sm d-flex align-items-center justify-content-center gap-2 flex-grow-1"
                            style={{
                              background: "#292929",
                              color: "#ddd",
                              border: "1px solid #414141",
                              borderRadius: "8px",
                            }}
                          >
                            <Eye size={14} />
                            Details
                          </button>

                          {trip.status === "Scheduled" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateTripStatus(trip.id, "In Progress")
                              }
                              className="btn btn-sm d-flex align-items-center justify-content-center gap-2 flex-grow-1"
                              style={{
                                background: gold,
                                color: "#111",
                                borderRadius: "8px",
                                fontWeight: 700,
                              }}
                            >
                              <Play size={14} />
                              Start Trip
                            </button>
                          )}

                          {trip.status === "In Progress" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateTripStatus(trip.id, "Completed")
                              }
                              className="btn btn-sm d-flex align-items-center justify-content-center gap-2 flex-grow-1"
                              style={{
                                background: "rgba(75,200,130,0.15)",
                                color: "#75D6A0",
                                border: "1px solid rgba(75,200,130,0.3)",
                                borderRadius: "8px",
                                fontWeight: 700,
                              }}
                            >
                              <Flag size={14} />
                              Complete Trip
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <Route size={40} color="#666" className="mb-3" />
            <h6 className="fw-bold mb-2">No trips found</h6>
            <p className="small mb-0" style={{ color: muted }}>
              Try another search term or select a different trip status.
            </p>
          </div>
        )}
      </section>

      {/* Trip details modal */}
      {selectedTrip && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-md-3"
          style={{
            zIndex: 2100,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTrip(null);
            }
          }}
        >
          <div
            className="w-100"
            style={{
              maxWidth: "590px",
              maxHeight: "92vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
            }}
          >
            <div
              className="d-flex justify-content-between align-items-center gap-3 p-3 p-md-4"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <div>
                <small
                  className="fw-bold"
                  style={{ color: gold, letterSpacing: "1px" }}
                >
                  TRIP DETAILS
                </small>
                <h5 className="fw-bold mb-0 mt-1">{selectedTrip.reference}</h5>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedTrip(null)}
                style={{ background: "#292929", color: "#ddd" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 p-md-4">
              <div
                className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 mb-4"
                style={{
                  background: "#202020",
                  borderRadius: "11px",
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                    style={{
                      width: 46,
                      height: 46,
                      background: "rgba(214,174,85,0.14)",
                      color: lightGold,
                    }}
                  >
                    {selectedTrip.initials}
                  </div>

                  <div>
                    <div className="fw-semibold">{selectedTrip.passenger}</div>
                    <small style={{ color: muted }}>Passenger</small>
                  </div>
                </div>

                <span
                  className="badge"
                  style={{
                    color: statusStyles[selectedTrip.status].color,
                    background: statusStyles[selectedTrip.status].background,
                    border: `1px solid ${
                      statusStyles[selectedTrip.status].border
                    }`,
                  }}
                >
                  {selectedTrip.status}
                </span>
              </div>

              <h6 className="fw-bold mb-3">Journey Information</h6>

              <div
                className="p-3 mb-3"
                style={{
                  background: "#111",
                  border: "1px solid #303030",
                  borderRadius: "10px",
                }}
              >
                <div className="d-flex gap-3">
                  <div className="d-flex flex-column align-items-center">
                    <span
                      className="rounded-circle"
                      style={{
                        width: 11,
                        height: 11,
                        background: "#75D6A0",
                      }}
                    />
                    <span
                      style={{
                        width: 2,
                        height: 42,
                        background: "#444",
                      }}
                    />
                    <span
                      style={{
                        width: 11,
                        height: 11,
                        border: `2px solid ${gold}`,
                        borderRadius: "50%",
                      }}
                    />
                  </div>

                  <div className="flex-grow-1">
                    <div className="mb-4">
                      <small style={{ color: muted }}>PICKUP</small>
                      <div className="fw-semibold mt-1">
                        {selectedTrip.pickup}
                      </div>
                    </div>

                    <div>
                      <small style={{ color: muted }}>DESTINATION</small>
                      <div className="fw-semibold mt-1">
                        {selectedTrip.destination}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="row g-3 mb-4">
                {[
                  {
                    label: "Distance",
                    value: selectedTrip.distance,
                    Icon: Navigation,
                  },
                  {
                    label: "Duration",
                    value: selectedTrip.duration,
                    Icon: Clock3,
                  },
                  {
                    label: "Pickup Date",
                    value: selectedTrip.date,
                    Icon: CalendarDays,
                  },
                  {
                    label: "Pickup Time",
                    value: selectedTrip.time,
                    Icon: Clock3,
                  },
                  {
                    label: "Passengers",
                    value: String(selectedTrip.passengers),
                    Icon: Users,
                  },
                  {
                    label: "Ride Type",
                    value: selectedTrip.rideType,
                    Icon: CarFront,
                  },
                ].map((item) => {
                  const Icon = item.Icon;

                  return (
                    <div className="col-6" key={item.label}>
                      <div
                        className="p-3 h-100"
                        style={{
                          background: "#202020",
                          borderRadius: "9px",
                        }}
                      >
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <Icon size={15} color={gold} />
                          <small style={{ color: muted }}>{item.label}</small>
                        </div>
                        <div className="small fw-semibold">{item.value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="d-flex justify-content-between align-items-center p-3 mb-4"
                style={{
                  background: "rgba(214,174,85,0.08)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "10px",
                }}
              >
                <div>
                  <small style={{ color: muted }}>Trip Fare</small>
                  <h5
                    className="fw-bold mb-0 mt-1"
                    style={{ color: lightGold }}
                  >
                    {formatKES(selectedTrip.fare)}
                  </h5>
                </div>

                <div className="text-end">
                  <small style={{ color: muted }}>Payment Method</small>
                  <div className="small fw-semibold mt-1">
                    {selectedTrip.paymentMethod}
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold mb-2">Passenger Contact</h6>
                <div className="d-flex align-items-center gap-2">
                  <Phone size={16} color={gold} />
                  <small style={{ color: "#ccc" }}>{selectedTrip.phone}</small>
                </div>
              </div>

              <div
                className="p-3 mb-4"
                style={{
                  background: "#202020",
                  borderRadius: "9px",
                }}
              >
                <small
                  className="fw-semibold d-block mb-2"
                  style={{ color: lightGold }}
                >
                  Passenger Instructions
                </small>
                <small style={{ color: "#ccc", lineHeight: 1.6 }}>
                  {selectedTrip.notes}
                </small>
              </div>

              {selectedTrip.status === "Scheduled" && (
                <button
                  type="button"
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  onClick={() =>
                    updateTripStatus(selectedTrip.id, "In Progress")
                  }
                  style={{
                    background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                    color: "#111",
                    borderRadius: "9px",
                  }}
                >
                  <Play size={17} />
                  Start Trip
                </button>
              )}

              {selectedTrip.status === "In Progress" && (
                <button
                  type="button"
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  onClick={() => updateTripStatus(selectedTrip.id, "Completed")}
                  style={{
                    background: "rgba(75,200,130,0.15)",
                    border: "1px solid rgba(75,200,130,0.3)",
                    color: "#75D6A0",
                    borderRadius: "9px",
                  }}
                >
                  <Flag size={17} />
                  Complete Trip
                </button>
              )}

              {selectedTrip.status === "Completed" && (
                <div
                  className="text-center p-3"
                  style={{
                    background: "rgba(75,200,130,0.08)",
                    borderRadius: "9px",
                    color: "#75D6A0",
                  }}
                >
                  <CheckCircle2 size={20} className="mb-2" />
                  <div className="small fw-semibold">
                    This trip has been completed.
                  </div>
                </div>
              )}

              {selectedTrip.status === "Cancelled" && (
                <div
                  className="text-center p-3"
                  style={{
                    background: "rgba(229,100,100,0.08)",
                    borderRadius: "9px",
                    color: "#E58C8C",
                  }}
                >
                  <AlertCircle size={20} className="mb-2" />
                  <div className="small fw-semibold">
                    This trip was cancelled.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Demo data notice */}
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
          Trip records and fares currently use sample data. Starting or
          completing a trip updates only this page's local state. Actual trip
          records, passenger notifications, route tracking and payment
          reconciliation will be connected through the backend.
        </small>
      </div>
    </div>
  );
}

export default DriverTrips;
