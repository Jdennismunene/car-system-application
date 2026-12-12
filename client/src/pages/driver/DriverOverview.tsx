import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  Wallet,
  ClipboardList,
  Star,
  MapPin,
  Navigation,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  TrendingUp,
  Route,
  Phone,
  MessageCircle,
  Gauge,
  Fuel,
  CircleDot,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

const weeklyEarnings = [
  { day: "Mon", amount: 3200, height: 42 },
  { day: "Tue", amount: 4800, height: 62 },
  { day: "Wed", amount: 2700, height: 35 },
  { day: "Thu", amount: 5900, height: 76 },
  { day: "Fri", amount: 4200, height: 55 },
  { day: "Sat", amount: 7200, height: 94 },
  { day: "Sun", amount: 5100, height: 67 },
];

const upcomingRequests = [
  {
    id: 1,
    passenger: "James Mwangi",
    pickup: "Kutus Town",
    destination: "Kerugoya Town",
    distance: "12.5 km",
    fare: 850,
    time: "10:30 AM",
    type: "Standard Ride",
  },
  {
    id: 2,
    passenger: "Mary Wanjiku",
    pickup: "Kutus University",
    destination: "Sagana",
    distance: "18.2 km",
    fare: 1200,
    time: "11:15 AM",
    type: "Standard Ride",
  },
  {
    id: 3,
    passenger: "Peter Kamau",
    pickup: "Kerugoya",
    destination: "Kagumo",
    distance: "8.4 km",
    fare: 650,
    time: "12:00 PM",
    type: "Scheduled Ride",
  },
];

const recentTrips = [
  {
    id: 1,
    passenger: "Grace Achieng",
    route: "Kutus → Kerugoya",
    date: "Today, 9:20 AM",
    amount: 750,
    status: "Completed",
  },
  {
    id: 2,
    passenger: "Brian Otieno",
    route: "Kerugoya → Sagana",
    date: "Today, 8:10 AM",
    amount: 1100,
    status: "Completed",
  },
  {
    id: 3,
    passenger: "Mary Njeri",
    route: "Kutus → Kirinyaga University",
    date: "Yesterday, 5:40 PM",
    amount: 500,
    status: "Completed",
  },
];

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

function DriverOverview() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-overview-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-overview-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".driver-overview-panel", {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const stats = [
    {
      label: "Trips Today",
      value: "08",
      description: "Completed rides",
      icon: CarFront,
      color: gold,
      change: "+2 from yesterday",
    },
    {
      label: "Today's Earnings",
      value: "KES 6,450",
      description: "Your daily income",
      icon: Wallet,
      color: "#75D6A0",
      change: "+12.5% this week",
    },
    {
      label: "Ride Requests",
      value: "03",
      description: "Waiting for response",
      icon: ClipboardList,
      color: "#75B9FF",
      change: "Requires attention",
    },
    {
      label: "Driver Rating",
      value: "4.9",
      description: "Customer satisfaction",
      icon: Star,
      color: "#C58BE8",
      change: "Excellent performance",
    },
  ];

  const totalWeeklyEarnings = weeklyEarnings.reduce(
    (total, item) => total + item.amount,
    0,
  );

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  return (
    <div ref={pageRef} className="driver-overview-page text-white">
      {/* Header */}
      <div className="driver-overview-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / OVERVIEW
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Driver Dashboard</h2>
            <p className="mb-0" style={{ color: muted }}>
              Monitor your trips, earnings and daily driving activity.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-3 p-3"
            style={{
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.18)",
              borderRadius: "12px",
            }}
          >
            <div>
              <div className="small fw-semibold mb-1">Driver Availability</div>
              <small
                style={{
                  color: isOnline ? "#75D6A0" : muted,
                }}
              >
                {isOnline ? "You're online and available" : "You're offline"}
              </small>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isOnline}
              aria-label="Toggle driver availability"
              onClick={() => setIsOnline((current) => !current)}
              style={{
                width: 48,
                height: 27,
                padding: 3,
                border: "none",
                borderRadius: 20,
                background: isOnline ? "#4CBA7C" : "#454545",
                display: "flex",
                justifyContent: isOnline ? "flex-end" : "flex-start",
                alignItems: "center",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 21,
                  height: 21,
                  borderRadius: "50%",
                  background: "#fff",
                }}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="driver-overview-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 42,
                      height: 42,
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
                      stat.label === "Today's Earnings" ? "1.3rem" : "1.7rem",
                  }}
                >
                  {stat.value}
                </h4>

                <small className="d-block mb-2" style={{ color: muted }}>
                  {stat.description}
                </small>

                <small
                  style={{
                    color:
                      stat.label === "Ride Requests" ? lightGold : "#75D6A0",
                  }}
                >
                  {stat.change}
                </small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current trip and vehicle */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-8">
          <section
            className="driver-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Current Trip</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Your active ride information.
                </p>
              </div>

              <span
                className="badge d-flex align-items-center gap-2"
                style={{
                  background: "rgba(75,200,130,0.12)",
                  color: "#75D6A0",
                  border: "1px solid rgba(75,200,130,0.25)",
                  padding: "8px 11px",
                }}
              >
                <CircleDot size={12} />
                In Progress
              </span>
            </div>

            <div
              className="p-3 p-lg-4 mb-4"
              style={{
                background: "#141414",
                border: "1px solid #303030",
                borderRadius: "12px",
              }}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                  <small style={{ color: muted }}>TRIP ID</small>
                  <h6 className="fw-bold mb-0 mt-1">#CRZ-2048</h6>
                </div>

                <div className="text-end">
                  <small style={{ color: muted }}>Estimated fare</small>
                  <h5
                    className="fw-bold mb-0 mt-1"
                    style={{ color: lightGold }}
                  >
                    KES 950
                  </h5>
                </div>
              </div>

              <div className="d-flex gap-3">
                <div className="d-flex flex-column align-items-center">
                  <span
                    className="rounded-circle"
                    style={{
                      width: 11,
                      height: 11,
                      background: "#75D6A0",
                      boxShadow: "0 0 10px rgba(117,214,160,0.3)",
                    }}
                  />
                  <span
                    style={{
                      width: 2,
                      height: 43,
                      background: "#454545",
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
                  <div className="mb-3">
                    <small style={{ color: muted }}>PICKUP LOCATION</small>
                    <div className="fw-semibold mt-1">Kutus Town Centre</div>
                  </div>

                  <div>
                    <small style={{ color: muted }}>DESTINATION</small>
                    <div className="fw-semibold mt-1">Kerugoya Town</div>
                  </div>
                </div>
              </div>

              <div
                className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3"
                style={{ borderTop: "1px solid #303030" }}
              >
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{
                      width: 39,
                      height: 39,
                      background: "rgba(214,174,85,0.13)",
                      color: lightGold,
                    }}
                  >
                    <span className="fw-bold">JM</span>
                  </div>

                  <div>
                    <div className="small fw-semibold">James Mwangi</div>
                    <small style={{ color: muted }}>Passenger</small>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm"
                    title="Call passenger"
                    style={{
                      background: "#252525",
                      color: "#ddd",
                      border: "1px solid #393939",
                    }}
                  >
                    <Phone size={15} />
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm"
                    title="Message passenger"
                    style={{
                      background: "#252525",
                      color: "#ddd",
                      border: "1px solid #393939",
                    }}
                  >
                    <MessageCircle size={15} />
                  </button>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link
                to="/driver/trips"
                className="btn fw-semibold d-flex align-items-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "9px",
                }}
              >
                <Navigation size={16} />
                Manage Trip
                <ArrowUpRight size={15} />
              </Link>

              <Link
                to="/driver/requests"
                className="btn"
                style={{
                  background: "#292929",
                  color: "#ddd",
                  border: "1px solid #414141",
                  borderRadius: "9px",
                }}
              >
                View Ride Requests
              </Link>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section
            className="driver-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5 className="fw-bold mb-1">My Vehicle</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Registered driving vehicle.
                </p>
              </div>
              <CarFront color={gold} size={23} />
            </div>

            <div
              className="d-flex align-items-center justify-content-center mb-3"
              style={{
                height: 125,
                borderRadius: "12px",
                background:
                  "linear-gradient(135deg, rgba(214,174,85,0.12), rgba(214,174,85,0.025))",
                border: "1px solid rgba(214,174,85,0.13)",
              }}
            >
              <CarFront size={80} strokeWidth={1.1} color={lightGold} />
            </div>

            <h6 className="fw-bold mb-1">Toyota Fielder</h6>
            <small style={{ color: muted }}>2019 · Silver · Automatic</small>

            <div className="row g-3 mt-2">
              <div className="col-6">
                <div className="d-flex align-items-center gap-2">
                  <Gauge size={15} color={gold} />
                  <small style={{ color: muted }}>1800cc</small>
                </div>
              </div>

              <div className="col-6">
                <div className="d-flex align-items-center gap-2">
                  <Fuel size={15} color={gold} />
                  <small style={{ color: muted }}>Petrol</small>
                </div>
              </div>

              <div className="col-6">
                <div className="d-flex align-items-center gap-2">
                  <MapPin size={15} color={gold} />
                  <small style={{ color: muted }}>Kirinyaga</small>
                </div>
              </div>

              <div className="col-6">
                <div className="d-flex align-items-center gap-2">
                  <CheckCircle2 size={15} color="#75D6A0" />
                  <small style={{ color: "#75D6A0" }}>Registered</small>
                </div>
              </div>
            </div>

            <Link
              to="/driver/vehicle"
              className="btn w-100 mt-4"
              style={{
                background: "#292929",
                color: lightGold,
                border: "1px solid rgba(214,174,85,0.25)",
                borderRadius: "9px",
              }}
            >
              Manage My Vehicle
            </Link>
          </section>
        </div>
      </div>

      {/* Earnings chart and requests */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-7">
          <section
            className="driver-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Weekly Earnings</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Your performance over the last seven days.
                </p>
              </div>

              <div className="text-end">
                <small style={{ color: muted }}>Weekly Total</small>
                <h5 className="fw-bold mb-0" style={{ color: lightGold }}>
                  {formatKES(totalWeeklyEarnings)}
                </h5>
              </div>
            </div>

            <div
              className="d-flex align-items-end justify-content-between gap-2"
              style={{ height: 190 }}
            >
              {weeklyEarnings.map((day) => (
                <div
                  key={day.day}
                  className="d-flex flex-column align-items-center justify-content-end flex-grow-1 h-100"
                >
                  <small
                    className="mb-2"
                    style={{
                      color: muted,
                      fontSize: "0.68rem",
                    }}
                  >
                    {formatKES(day.amount).replace("KES ", "")}
                  </small>

                  <div
                    title={formatKES(day.amount)}
                    style={{
                      width: "100%",
                      maxWidth: 43,
                      height: `${day.height}%`,
                      minHeight: 8,
                      borderRadius: "7px 7px 0 0",
                      background: "linear-gradient(180deg, #F2D58A, #A87924)",
                      boxShadow: "0 0 12px rgba(214,174,85,0.08)",
                    }}
                  />

                  <small
                    className="mt-2"
                    style={{ color: muted, fontSize: "0.72rem" }}
                  >
                    {day.day}
                  </small>
                </div>
              ))}
            </div>

            <div
              className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3"
              style={{ borderTop: "1px solid #303030" }}
            >
              <span
                className="small d-flex align-items-center gap-2"
                style={{ color: "#75D6A0" }}
              >
                <TrendingUp size={16} />
                Earnings performance
              </span>

              <Link
                to="/driver/earnings"
                className="small text-decoration-none d-flex align-items-center gap-1"
                style={{ color: lightGold }}
              >
                View Earnings
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-5">
          <section
            className="driver-overview-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Upcoming Requests</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Ride requests waiting for your attention.
                </p>
              </div>

              <span
                className="badge"
                style={{
                  background: "rgba(214,174,85,0.13)",
                  color: lightGold,
                  padding: "7px 10px",
                }}
              >
                {upcomingRequests.length} New
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              {upcomingRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-3"
                  style={{
                    background: "#151515",
                    border: "1px solid #303030",
                    borderRadius: "11px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <div className="small fw-semibold">{request.passenger}</div>

                    <strong className="small" style={{ color: lightGold }}>
                      {formatKES(request.fare)}
                    </strong>
                  </div>

                  <div className="d-flex align-items-start gap-2 mb-2">
                    <MapPin size={14} color="#75D6A0" />
                    <small style={{ color: "#ccc" }}>{request.pickup}</small>
                  </div>

                  <div className="d-flex align-items-start gap-2 mb-3">
                    <Navigation size={14} color={gold} />
                    <small style={{ color: "#ccc" }}>
                      {request.destination}
                    </small>
                  </div>

                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <small style={{ color: muted }}>
                      {request.distance} · {request.time}
                    </small>
                    <small style={{ color: muted }}>{request.type}</small>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/driver/requests"
              className="btn w-100 mt-3"
              style={{
                background: "rgba(214,174,85,0.12)",
                border: "1px solid rgba(214,174,85,0.25)",
                color: lightGold,
                borderRadius: "9px",
              }}
            >
              View All Requests
            </Link>
          </section>
        </div>
      </div>

      {/* Recent trips */}
      <section className="driver-overview-panel p-3 p-lg-4" style={panelStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Recent Trips</h5>
            <p className="small mb-0" style={{ color: muted }}>
              A summary of your latest completed rides.
            </p>
          </div>

          <Link
            to="/driver/trips"
            className="small text-decoration-none d-flex align-items-center gap-1"
            style={{ color: lightGold }}
          >
            View All Trips
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr style={{ borderBottom: "1px solid #383838" }}>
                {["Passenger", "Route", "Date", "Fare", "Status"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="small fw-semibold py-3"
                      style={{
                        color: muted,
                        background: "transparent",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody>
              {recentTrips.map((trip) => (
                <tr key={trip.id} style={{ borderBottom: "1px solid #292929" }}>
                  <td
                    className="small fw-semibold py-3"
                    style={{ color: "#eee", background: "transparent" }}
                  >
                    {trip.passenger}
                  </td>

                  <td
                    className="small py-3"
                    style={{ color: "#bbb", background: "transparent" }}
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Route size={15} color={gold} />
                      {trip.route}
                    </span>
                  </td>

                  <td
                    className="small py-3"
                    style={{ color: muted, background: "transparent" }}
                  >
                    {trip.date}
                  </td>

                  <td
                    className="small fw-semibold py-3"
                    style={{ color: lightGold, background: "transparent" }}
                  >
                    {formatKES(trip.amount)}
                  </td>

                  <td className="py-3" style={{ background: "transparent" }}>
                    <span
                      className="badge"
                      style={{
                        background: "rgba(75,200,130,0.12)",
                        color: "#75D6A0",
                        border: "1px solid rgba(75,200,130,0.2)",
                      }}
                    >
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Demo data notice */}
      <div
        className="d-flex align-items-start gap-2 mt-4 p-3"
        style={{
          background: "rgba(214,174,85,0.06)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: "10px",
        }}
      >
        <Clock3 size={17} color={gold} className="flex-shrink-0 mt-1" />
        <small style={{ color: muted, lineHeight: 1.6 }}>
          Driver statistics, trips, passenger information and earnings currently
          use sample data. The online/offline switch is a local interface
          demonstration and does not yet change server availability.
        </small>
      </div>
    </div>
  );
}

export default DriverOverview;
