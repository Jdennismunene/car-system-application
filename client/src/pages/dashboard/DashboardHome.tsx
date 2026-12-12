import { useEffect, useRef } from "react";
import {
  CarFront,
  CalendarCheck,
  Heart,
  MessageSquare,
  ArrowUpRight,
  Plus,
  Search,
  Clock,
  MapPin,
  Fuel,
  Gauge,
} from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";

const gold = "#D6AE55";

const stats = [
  {
    title: "My Listings",
    value: "12",
    description: "Vehicles listed",
    icon: CarFront,
    change: "+2 this month",
  },
  {
    title: "Active Bookings",
    value: "04",
    description: "Ongoing reservations",
    icon: CalendarCheck,
    change: "2 awaiting approval",
  },
  {
    title: "Saved Vehicles",
    value: "18",
    description: "Vehicles in wishlist",
    icon: Heart,
    change: "+5 recently added",
  },
  {
    title: "Inquiries",
    value: "09",
    description: "Customer messages",
    icon: MessageSquare,
    change: "3 unread messages",
  },
];

const vehicles = [
  {
    name: "Toyota Land Cruiser Prado",
    year: "2022",
    price: "KES 8,500,000",
    location: "Nairobi, Kenya",
    mileage: "32,000 km",
    fuel: "Diesel",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900",
    tag: "Featured",
  },
  {
    name: "BMW 320i M Sport",
    year: "2021",
    price: "KES 5,200,000",
    location: "Kiambu, Kenya",
    mileage: "28,500 km",
    fuel: "Petrol",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
    tag: "New Arrival",
  },
  {
    name: "Mercedes-Benz C200",
    year: "2023",
    price: "KES 6,800,000",
    location: "Mombasa, Kenya",
    mileage: "15,000 km",
    fuel: "Petrol",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=900",
    tag: "Popular",
  },
];

function DashboardHome() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dashboard-welcome", {
        opacity: 0,
        y: 25,
        duration: 0.8,
        ease: "power3.out",
      });

      gsap.from(".dashboard-stat", {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });

      gsap.from(".dashboard-content-card", {
        opacity: 0,
        y: 25,
        duration: 0.7,
        stagger: 0.15,
        delay: 0.35,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  return (
    <div ref={pageRef} className="container-fluid px-0">
      {/* Welcome Section */}
      <section className="dashboard-welcome mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <p
              className="mb-2 text-uppercase"
              style={{
                color: gold,
                letterSpacing: "3px",
                fontSize: "11px",
                fontWeight: 700,
              }}
            >
              YOUR AUTOMOTIVE SPACE
            </p>

            <h2
              className="fw-bold mb-2"
              style={{ color: "#F5F5F5", fontSize: "clamp(25px, 3vw, 34px)" }}
            >
              Welcome back, Dennis!
            </h2>

            <p className="mb-0" style={{ color: "#888", fontSize: "14px" }}>
              Here's what's happening with your CaRz account today.
            </p>
          </div>

          <Link
            to="/dashboard/vehicles"
            className="btn d-flex align-items-center gap-2 px-4 py-3"
            style={{
              background: "linear-gradient(135deg, #F2D58A, #B88932)",
              color: "#111",
              borderRadius: "10px",
              fontWeight: 700,
              fontSize: "13px",
              border: "none",
              boxShadow: "0 5px 20px rgba(214,174,85,0.15)",
            }}
          >
            <Search size={17} />
            Explore Vehicles
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
              <div
                className="dashboard-stat h-100 p-4"
                style={{
                  background: "linear-gradient(145deg, #191919, #101010)",
                  border: "1px solid rgba(214,174,85,0.13)",
                  borderRadius: "14px",
                  transition: "all 0.3s ease",
                }}
              >
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div>
                    <p
                      className="mb-2"
                      style={{ color: "#999", fontSize: "13px" }}
                    >
                      {stat.title}
                    </p>

                    <h3
                      className="fw-bold mb-0"
                      style={{ color: "#F5F5F5", fontSize: "29px" }}
                    >
                      {stat.value}
                    </h3>
                  </div>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: "45px",
                      height: "45px",
                      borderRadius: "12px",
                      background: "rgba(214,174,85,0.12)",
                      color: gold,
                    }}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mb-2" style={{ color: "#777", fontSize: "12px" }}>
                  {stat.description}
                </p>

                <span style={{ color: gold, fontSize: "11px" }}>
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className="dashboard-content-card mb-4">
        <div className="mb-3">
          <h5 className="fw-bold mb-1" style={{ color: "#F5F5F5" }}>
            Quick Actions
          </h5>
          <p className="mb-0" style={{ color: "#777", fontSize: "13px" }}>
            Get things done faster.
          </p>
        </div>

        <div className="row g-3">
          {[
            {
              title: "List a Vehicle",
              description: "Put your car up for sale",
              icon: Plus,
              link: "/dashboard/listings",
            },
            {
              title: "Find a Car",
              description: "Explore available vehicles",
              icon: Search,
              link: "/dashboard/vehicles",
            },
            {
              title: "Book a Ride",
              description: "Find your next journey",
              icon: MapPin,
              link: "/dashboard/rides",
            },
            {
              title: "Rent a Car",
              description: "Find a vehicle to hire",
              icon: CalendarCheck,
              link: "/dashboard/rentals",
            },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <div className="col-12 col-sm-6 col-xl-3" key={action.title}>
                <Link
                  to={action.link}
                  className="text-decoration-none d-flex align-items-center gap-3 p-3 h-100"
                  style={{
                    background: "#151515",
                    border: "1px solid rgba(214,174,85,0.12)",
                    borderRadius: "12px",
                    color: "#F5F5F5",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = gold;
                    e.currentTarget.style.transform = "translateY(-4px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(214,174,85,0.12)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: "43px",
                      height: "43px",
                      background: "rgba(214,174,85,0.12)",
                      color: gold,
                      borderRadius: "11px",
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="flex-grow-1">
                    <h6
                      className="mb-1 fw-semibold"
                      style={{ fontSize: "13px" }}
                    >
                      {action.title}
                    </h6>
                    <p
                      className="mb-0"
                      style={{ color: "#888", fontSize: "11px" }}
                    >
                      {action.description}
                    </p>
                  </div>

                  <ArrowUpRight size={16} color="#777" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently Added Vehicles */}
      <section className="dashboard-content-card mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1" style={{ color: "#F5F5F5" }}>
              Recently Added Vehicles
            </h5>
            <p className="mb-0" style={{ color: "#777", fontSize: "13px" }}>
              Discover some of the latest vehicles on CaRz.
            </p>
          </div>

          <Link
            to="/dashboard/vehicles"
            className="text-decoration-none d-flex align-items-center gap-1"
            style={{ color: gold, fontSize: "12px" }}
          >
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="row g-3">
          {vehicles.map((vehicle) => (
            <div className="col-12 col-md-6 col-xl-4" key={vehicle.name}>
              <div
                className="h-100 overflow-hidden"
                style={{
                  background: "#151515",
                  border: "1px solid rgba(214,174,85,0.13)",
                  borderRadius: "13px",
                }}
              >
                <div className="position-relative">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-100"
                    style={{ height: "180px", objectFit: "cover" }}
                  />

                  <span
                    className="position-absolute top-0 start-0 m-3 px-3 py-2"
                    style={{
                      background: "rgba(8,8,8,0.85)",
                      color: gold,
                      fontSize: "10px",
                      borderRadius: "6px",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {vehicle.tag}
                  </span>
                </div>

                <div className="p-3">
                  <p
                    className="mb-1"
                    style={{ color: "#888", fontSize: "11px" }}
                  >
                    {vehicle.year}
                  </p>

                  <h6 className="fw-bold mb-2" style={{ color: "#F5F5F5" }}>
                    {vehicle.name}
                  </h6>

                  <h5 className="fw-bold mb-3" style={{ color: gold }}>
                    {vehicle.price}
                  </h5>

                  <div
                    className="d-flex flex-wrap gap-3 pt-3"
                    style={{
                      borderTop: "1px solid rgba(255,255,255,0.07)",
                      color: "#888",
                      fontSize: "11px",
                    }}
                  >
                    <span className="d-flex align-items-center gap-1">
                      <Gauge size={13} /> {vehicle.mileage}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <Fuel size={13} /> {vehicle.fuel}
                    </span>
                  </div>

                  <div
                    className="d-flex align-items-center gap-1 mt-3"
                    style={{ color: "#777", fontSize: "11px" }}
                  >
                    <MapPin size={13} />
                    {vehicle.location}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section
        className="dashboard-content-card p-4 mb-4"
        style={{
          background: "linear-gradient(145deg, #191919, #101010)",
          border: "1px solid rgba(214,174,85,0.13)",
          borderRadius: "14px",
        }}
      >
        <h5 className="fw-bold mb-1" style={{ color: "#F5F5F5" }}>
          Recent Activity
        </h5>

        <p className="mb-4" style={{ color: "#777", fontSize: "13px" }}>
          A quick overview of your latest account activity.
        </p>

        {[
          {
            title: "Vehicle listing submitted",
            detail: "Toyota Harrier 2021",
            time: "2 hours ago",
          },
          {
            title: "New booking request",
            detail: "Rental reservation received",
            time: "Yesterday",
          },
          {
            title: "Vehicle saved",
            detail: "BMW 320i M Sport",
            time: "2 days ago",
          },
        ].map((activity, index) => (
          <div
            key={index}
            className="d-flex align-items-center gap-3 py-3"
            style={{
              borderTop: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                background: "rgba(214,174,85,0.12)",
                color: gold,
              }}
            >
              <Clock size={17} />
            </div>

            <div className="flex-grow-1">
              <p className="mb-1" style={{ color: "#eee", fontSize: "13px" }}>
                {activity.title}
              </p>
              <p className="mb-0" style={{ color: "#777", fontSize: "11px" }}>
                {activity.detail}
              </p>
            </div>

            <span style={{ color: "#777", fontSize: "11px" }}>
              {activity.time}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

export default DashboardHome;
