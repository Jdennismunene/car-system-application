import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Phone,
  UserRound,
  CalendarDays,
  Filter,
  CarFront,
  Wallet,
  Eye,
  X,
  MessageCircle,
  AlertCircle,
  Route,
  Users,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type RequestStatus = "Pending" | "Accepted" | "Declined";

interface RideRequest {
  id: number;
  reference: string;
  passenger: string;
  initials: string;
  phone: string;
  email: string;
  pickup: string;
  destination: string;
  distance: string;
  duration: string;
  fare: number;
  date: string;
  time: string;
  requestedAt: string;
  timestamp: number;
  rideType: string;
  passengers: number;
  paymentMethod: string;
  notes: string;
  status: RequestStatus;
}

const initialRequests: RideRequest[] = [
  {
    id: 1,
    reference: "CRZ-RQ-2048",
    passenger: "James Mwangi",
    initials: "JM",
    phone: "+254 712 345 678",
    email: "james.mwangi@example.com",
    pickup: "Kutus Town Centre",
    destination: "Kerugoya Town",
    distance: "12.5 km",
    duration: "25 minutes",
    fare: 850,
    date: "Today",
    time: "10:30 AM",
    requestedAt: "Today, 9:55 AM",
    timestamp: 6,
    rideType: "Standard Ride",
    passengers: 2,
    paymentMethod: "M-Pesa",
    notes: "Please call when you arrive at the pickup point.",
    status: "Pending",
  },
  {
    id: 2,
    reference: "CRZ-RQ-2049",
    passenger: "Mary Wanjiku",
    initials: "MW",
    phone: "+254 722 456 789",
    email: "mary.wanjiku@example.com",
    pickup: "Kirinyaga University",
    destination: "Sagana",
    distance: "18.2 km",
    duration: "35 minutes",
    fare: 1200,
    date: "Today",
    time: "11:15 AM",
    requestedAt: "Today, 9:20 AM",
    timestamp: 5,
    rideType: "Standard Ride",
    passengers: 1,
    paymentMethod: "Cash",
    notes: "I will be waiting near the main gate.",
    status: "Pending",
  },
  {
    id: 3,
    reference: "CRZ-RQ-2050",
    passenger: "Peter Kamau",
    initials: "PK",
    phone: "+254 733 567 890",
    email: "peter.kamau@example.com",
    pickup: "Kerugoya Town",
    destination: "Kagumo",
    distance: "8.4 km",
    duration: "18 minutes",
    fare: 650,
    date: "Tomorrow",
    time: "8:00 AM",
    requestedAt: "Today, 8:45 AM",
    timestamp: 4,
    rideType: "Scheduled Ride",
    passengers: 1,
    paymentMethod: "M-Pesa",
    notes: "Please arrive a few minutes early.",
    status: "Accepted",
  },
  {
    id: 4,
    reference: "CRZ-RQ-2051",
    passenger: "Grace Achieng",
    initials: "GA",
    phone: "+254 701 678 901",
    email: "grace.achieng@example.com",
    pickup: "Kutus Market",
    destination: "Sagana Shopping Centre",
    distance: "15.6 km",
    duration: "30 minutes",
    fare: 1000,
    date: "Today",
    time: "1:30 PM",
    requestedAt: "Today, 8:10 AM",
    timestamp: 3,
    rideType: "Standard Ride",
    passengers: 3,
    paymentMethod: "Cash",
    notes: "We will have small shopping bags.",
    status: "Pending",
  },
  {
    id: 5,
    reference: "CRZ-RQ-2052",
    passenger: "Brian Otieno",
    initials: "BO",
    phone: "+254 711 789 012",
    email: "brian.otieno@example.com",
    pickup: "Kerugoya Bus Park",
    destination: "Kutus Town",
    distance: "11.8 km",
    duration: "22 minutes",
    fare: 800,
    date: "Yesterday",
    time: "4:00 PM",
    requestedAt: "Yesterday, 2:30 PM",
    timestamp: 2,
    rideType: "Standard Ride",
    passengers: 1,
    paymentMethod: "M-Pesa",
    notes: "No additional instructions.",
    status: "Declined",
  },
  {
    id: 6,
    reference: "CRZ-RQ-2053",
    passenger: "Mary Njeri",
    initials: "MN",
    phone: "+254 714 111 222",
    email: "mary.njeri@example.com",
    pickup: "Kagumo",
    destination: "Kirinyaga University",
    distance: "9.6 km",
    duration: "20 minutes",
    fare: 700,
    date: "Tomorrow",
    time: "7:30 AM",
    requestedAt: "Yesterday, 1:15 PM",
    timestamp: 1,
    rideType: "Scheduled Ride",
    passengers: 2,
    paymentMethod: "Cash",
    notes: "Pickup is outside the main shopping centre.",
    status: "Accepted",
  },
];

const statusStyles: Record<
  RequestStatus,
  { color: string; background: string; border: string }
> = {
  Pending: {
    color: lightGold,
    background: "rgba(214,174,85,0.12)",
    border: "rgba(214,174,85,0.28)",
  },
  Accepted: {
    color: "#75D6A0",
    background: "rgba(75,200,130,0.12)",
    border: "rgba(75,200,130,0.25)",
  },
  Declined: {
    color: "#E58C8C",
    background: "rgba(229,100,100,0.12)",
    border: "rgba(229,100,100,0.25)",
  },
};

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

function DriverRideRequests() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [requests, setRequests] = useState<RideRequest[]>(initialRequests);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | RequestStatus>(
    "All",
  );
  const [selectedRequest, setSelectedRequest] = useState<RideRequest | null>(
    null,
  );
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-requests-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-request-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".driver-requests-content", {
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
      all: requests.length,
      pending: requests.filter((item) => item.status === "Pending").length,
      accepted: requests.filter((item) => item.status === "Accepted").length,
      declined: requests.filter((item) => item.status === "Declined").length,
    }),
    [requests],
  );

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests
      .filter((request) => {
        const matchesSearch =
          !query ||
          request.passenger.toLowerCase().includes(query) ||
          request.pickup.toLowerCase().includes(query) ||
          request.destination.toLowerCase().includes(query) ||
          request.reference.toLowerCase().includes(query) ||
          request.rideType.toLowerCase().includes(query);

        const matchesStatus =
          activeFilter === "All" || request.status === activeFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [requests, search, activeFilter]);

  const updateRequestStatus = (id: number, status: RequestStatus) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id ? { ...request, status } : request,
      ),
    );

    setSelectedRequest((current) =>
      current && current.id === id ? { ...current, status } : current,
    );
  };

  const filters = [
    { label: "All" as const, count: counts.all },
    { label: "Pending" as const, count: counts.pending },
    { label: "Accepted" as const, count: counts.accepted },
    { label: "Declined" as const, count: counts.declined },
  ];

  const statCards = [
    {
      label: "Total Requests",
      value: counts.all,
      description: "All passenger requests",
      icon: ClipboardList,
      color: gold,
    },
    {
      label: "Pending Requests",
      value: counts.pending,
      description: "Awaiting your response",
      icon: Clock3,
      color: lightGold,
    },
    {
      label: "Accepted Rides",
      value: counts.accepted,
      description: "Requests you accepted",
      icon: CheckCircle2,
      color: "#75D6A0",
    },
    {
      label: "Declined Requests",
      value: counts.declined,
      description: "Requests declined",
      icon: XCircle,
      color: "#E58C8C",
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  return (
    <div ref={pageRef} className="driver-ride-requests-page text-white">
      {/* Header */}
      <div className="driver-requests-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / RIDE REQUESTS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Ride Requests</h2>
            <p className="mb-0" style={{ color: muted }}>
              Review passenger requests and manage your ride commitments.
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
            <ClipboardList size={18} />
            <span className="small fw-semibold">
              {counts.pending} Pending Response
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
                className="driver-request-stat h-100 p-3 p-lg-4"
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

                <h3 className="fw-bold mb-1">{stat.value}</h3>
                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Requests list */}
      <section
        className="driver-requests-content p-3 p-lg-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Passenger Requests</h5>
            <p className="small mb-0" style={{ color: muted }}>
              View route information, passenger details and estimated fares.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            className="btn d-flex align-items-center gap-2"
            style={{
              background: "#292929",
              border: "1px solid #414141",
              color: "#ddd",
              borderRadius: "9px",
            }}
          >
            <Filter size={16} />
            {showFilters ? "Hide Filters" : "Filters"}
          </button>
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
                placeholder="Search passenger, route or request reference..."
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
              <span className="small" style={{ color: muted }}>
                Displaying
              </span>
              <strong style={{ color: lightGold }}>
                {filteredRequests.length} / {requests.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div
            className="p-3 mb-3"
            style={{
              background: "#141414",
              border: "1px solid #333",
              borderRadius: "10px",
            }}
          >
            <div className="small fw-semibold mb-2" style={{ color: muted }}>
              FILTER BY REQUEST STATUS
            </div>

            <div className="d-flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => setActiveFilter(filter.label)}
                  className="btn btn-sm"
                  style={{
                    background:
                      activeFilter === filter.label
                        ? "rgba(214,174,85,0.15)"
                        : "#252525",
                    border:
                      activeFilter === filter.label
                        ? `1px solid ${gold}`
                        : "1px solid #393939",
                    color: activeFilter === filter.label ? lightGold : "#bbb",
                    borderRadius: "8px",
                  }}
                >
                  {filter.label}
                  <span className="ms-2">{filter.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status tabs */}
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

        {/* Request cards */}
        {filteredRequests.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {filteredRequests.map((request) => {
              const statusStyle = statusStyles[request.status];

              return (
                <article
                  key={request.id}
                  className="p-3 p-lg-4"
                  style={{
                    background:
                      request.status === "Pending"
                        ? "rgba(214,174,85,0.035)"
                        : "#151515",
                    border:
                      request.status === "Pending"
                        ? "1px solid rgba(214,174,85,0.25)"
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
                        {request.initials}
                      </div>

                      <div>
                        <h6 className="fw-bold mb-1">{request.passenger}</h6>
                        <small style={{ color: muted }}>
                          {request.reference}
                        </small>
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
                      {request.status}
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
                              <small style={{ color: muted }}>PICKUP</small>
                              <div className="small fw-semibold mt-1">
                                {request.pickup}
                              </div>
                            </div>

                            <div>
                              <small style={{ color: muted }}>
                                DESTINATION
                              </small>
                              <div className="small fw-semibold mt-1">
                                {request.destination}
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
                            {request.distance}
                          </small>

                          <small
                            className="d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Clock3 size={14} color={gold} />
                            {request.duration}
                          </small>

                          <small
                            className="d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Users size={14} color={gold} />
                            {request.passengers} passenger
                            {request.passengers > 1 ? "s" : ""}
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
                            <small style={{ color: muted }}>
                              Estimated Fare
                            </small>
                            <strong
                              style={{
                                color: lightGold,
                                fontSize: "1.2rem",
                              }}
                            >
                              {formatKES(request.fare)}
                            </strong>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-2">
                            <CalendarDays size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {request.date} · {request.time}
                            </small>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-2">
                            <CarFront size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {request.rideType}
                            </small>
                          </div>

                          <div className="d-flex align-items-center gap-2 mb-3">
                            <Wallet size={15} color={gold} />
                            <small style={{ color: "#ccc" }}>
                              {request.paymentMethod}
                            </small>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRequest(request)}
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

                          {request.status === "Pending" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  updateRequestStatus(request.id, "Accepted")
                                }
                                title="Accept ride request"
                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                style={{
                                  background: "rgba(75,200,130,0.15)",
                                  color: "#75D6A0",
                                  border: "1px solid rgba(75,200,130,0.3)",
                                  borderRadius: "8px",
                                  minWidth: 38,
                                }}
                              >
                                <CheckCircle2 size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  updateRequestStatus(request.id, "Declined")
                                }
                                title="Decline ride request"
                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                style={{
                                  background: "rgba(229,100,100,0.12)",
                                  color: "#E58C8C",
                                  border: "1px solid rgba(229,100,100,0.25)",
                                  borderRadius: "8px",
                                  minWidth: 38,
                                }}
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                    <small style={{ color: muted }}>
                      Requested {request.requestedAt}
                    </small>

                    {request.status === "Accepted" && (
                      <span
                        className="small d-flex align-items-center gap-1"
                        style={{ color: "#75D6A0" }}
                      >
                        <CheckCircle2 size={14} />
                        Added to accepted rides
                      </span>
                    )}

                    {request.status === "Declined" && (
                      <span
                        className="small d-flex align-items-center gap-1"
                        style={{ color: "#E58C8C" }}
                      >
                        <XCircle size={14} />
                        Request declined
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <ClipboardList size={40} color="#666" className="mb-3" />
            <h6 className="fw-bold mb-2">No ride requests found</h6>
            <p className="small mb-0" style={{ color: muted }}>
              Try another search term or select a different status.
            </p>
          </div>
        )}
      </section>

      {/* Request details modal */}
      {selectedRequest && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-md-3"
          style={{
            zIndex: 2100,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRequest(null);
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
            {/* Modal header */}
            <div
              className="d-flex justify-content-between align-items-center gap-3 p-3 p-md-4"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <div>
                <small
                  className="fw-bold"
                  style={{ color: gold, letterSpacing: "1px" }}
                >
                  RIDE REQUEST DETAILS
                </small>
                <h5 className="fw-bold mb-0 mt-1">
                  {selectedRequest.reference}
                </h5>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedRequest(null)}
                style={{
                  background: "#292929",
                  color: "#ddd",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 p-md-4">
              {/* Passenger */}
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
                      width: 47,
                      height: 47,
                      background: "rgba(214,174,85,0.14)",
                      color: lightGold,
                    }}
                  >
                    {selectedRequest.initials}
                  </div>

                  <div>
                    <div className="fw-semibold">
                      {selectedRequest.passenger}
                    </div>
                    <small style={{ color: muted }}>Passenger</small>
                  </div>
                </div>

                <span
                  className="badge"
                  style={{
                    color: statusStyles[selectedRequest.status].color,
                    background: statusStyles[selectedRequest.status].background,
                    border: `1px solid ${
                      statusStyles[selectedRequest.status].border
                    }`,
                  }}
                >
                  {selectedRequest.status}
                </span>
              </div>

              {/* Route */}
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
                        height: 43,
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
                      <small style={{ color: muted }}>PICKUP LOCATION</small>
                      <div className="fw-semibold mt-1">
                        {selectedRequest.pickup}
                      </div>
                    </div>

                    <div>
                      <small style={{ color: muted }}>DESTINATION</small>
                      <div className="fw-semibold mt-1">
                        {selectedRequest.destination}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="row g-3 mb-4">
                {[
                  {
                    label: "Estimated Distance",
                    value: selectedRequest.distance,
                    icon: Route,
                  },
                  {
                    label: "Estimated Duration",
                    value: selectedRequest.duration,
                    icon: Clock3,
                  },
                  {
                    label: "Pickup Date",
                    value: selectedRequest.date,
                    icon: CalendarDays,
                  },
                  {
                    label: "Pickup Time",
                    value: selectedRequest.time,
                    icon: Clock3,
                  },
                  {
                    label: "Passengers",
                    value: `${selectedRequest.passengers}`,
                    icon: UserRound,
                  },
                  {
                    label: "Ride Type",
                    value: selectedRequest.rideType,
                    icon: CarFront,
                  },
                ].map((item) => {
                  const Icon = item.icon;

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

              {/* Fare */}
              <div
                className="d-flex justify-content-between align-items-center p-3 mb-4"
                style={{
                  background: "rgba(214,174,85,0.08)",
                  border: "1px solid rgba(214,174,85,0.2)",
                  borderRadius: "10px",
                }}
              >
                <div>
                  <small style={{ color: muted }}>Estimated Ride Fare</small>
                  <h5
                    className="fw-bold mb-0 mt-1"
                    style={{ color: lightGold }}
                  >
                    {formatKES(selectedRequest.fare)}
                  </h5>
                </div>

                <div className="text-end">
                  <small style={{ color: muted }}>Payment Method</small>
                  <div className="small fw-semibold mt-1">
                    {selectedRequest.paymentMethod}
                  </div>
                </div>
              </div>

              {/* Contact */}
              <h6 className="fw-bold mb-3">Passenger Contact</h6>

              <div className="d-flex flex-column gap-3 mb-4">
                <div className="d-flex align-items-center gap-2">
                  <Phone size={16} color={gold} />
                  <span className="small" style={{ color: "#ccc" }}>
                    {selectedRequest.phone}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <MessageCircle size={16} color={gold} />
                  <span className="small" style={{ color: "#ccc" }}>
                    {selectedRequest.email}
                  </span>
                </div>
              </div>

              {/* Passenger notes */}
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
                  {selectedRequest.notes}
                </small>
              </div>

              {/* Actions */}
              {selectedRequest.status === "Pending" ? (
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateRequestStatus(selectedRequest.id, "Declined");
                    }}
                    className="btn flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                    style={{
                      background: "rgba(229,100,100,0.12)",
                      border: "1px solid rgba(229,100,100,0.3)",
                      color: "#E58C8C",
                      borderRadius: "9px",
                    }}
                  >
                    <XCircle size={17} />
                    Decline Request
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      updateRequestStatus(selectedRequest.id, "Accepted");
                    }}
                    className="btn flex-grow-1 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                    style={{
                      background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                      color: "#111",
                      borderRadius: "9px",
                    }}
                  >
                    <CheckCircle2 size={17} />
                    Accept Request
                  </button>
                </div>
              ) : (
                <div
                  className="p-3 text-center"
                  style={{
                    background:
                      selectedRequest.status === "Accepted"
                        ? "rgba(75,200,130,0.08)"
                        : "rgba(229,100,100,0.08)",
                    borderRadius: "9px",
                  }}
                >
                  <div
                    className="small fw-semibold"
                    style={{
                      color:
                        selectedRequest.status === "Accepted"
                          ? "#75D6A0"
                          : "#E58C8C",
                    }}
                  >
                    {selectedRequest.status === "Accepted"
                      ? "You have accepted this ride request."
                      : "You have declined this ride request."}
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
          These ride requests are sample data. Accepting or declining currently
          changes only the local interface state. Passenger notifications, trip
          creation and server-side booking updates will be connected during
          backend integration.
        </small>
      </div>
    </div>
  );
}

export default DriverRideRequests;
