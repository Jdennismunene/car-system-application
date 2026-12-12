import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Fuel,
  Gauge,
  MapPin,
} from "lucide-react";
import gsap from "gsap";

const vehicles = [
  {
    id: 1,
    name: "Toyota Harrier",
    variant: "Premium SUV",
    year: 2018,
    price: "KES 3,250,000",
    mileage: "68,000 km",
    transmission: "Automatic",
    fuel: "Petrol",
    location: "Nairobi",
    category: "SUVs",
    condition: "Foreign Used",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85",
    featured: true,
  },
  {
    id: 2,
    name: "BMW 3 Series",
    variant: "320i Sport",
    year: 2017,
    price: "KES 2,850,000",
    mileage: "74,000 km",
    transmission: "Automatic",
    fuel: "Petrol",
    location: "Kiambu",
    category: "Sedans",
    condition: "Foreign Used",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=85",
    featured: false,
  },
  {
    id: 3,
    name: "Mazda CX-5",
    variant: "XD L Package",
    year: 2019,
    price: "KES 3,450,000",
    mileage: "56,000 km",
    transmission: "Automatic",
    fuel: "Diesel",
    location: "Mombasa",
    category: "SUVs",
    condition: "Foreign Used",
    image:
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=85",
    featured: true,
  },
  {
    id: 4,
    name: "Volkswagen Golf",
    variant: "Golf GTI",
    year: 2018,
    price: "KES 2,600,000",
    mileage: "61,000 km",
    transmission: "Automatic",
    fuel: "Petrol",
    location: "Nakuru",
    category: "Hatchbacks",
    condition: "Foreign Used",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85",
    featured: false,
  },
];

const categories = ["All", "SUVs", "Sedans", "Hatchbacks"];

function FeaturedVehicles() {
  const [activeCategory, setActiveCategory] = useState("All");
  const sectionRef = useRef<HTMLElement | null>(null);

  const filteredVehicles = useMemo(() => {
    if (activeCategory === "All") {
      return vehicles;
    }

    return vehicles.filter((vehicle) => vehicle.category === activeCategory);
  }, [activeCategory]);

  // GSAP scroll reveal animation
  useEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        ".carz-vehicles-heading",
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        ".carz-vehicle-card",
        { opacity: 0, y: 45 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.13,
          ease: "power3.out",
        },
      );
    }, sectionRef);

    return () => context.revert();
  }, [activeCategory]);

  // Vehicle card hover effects
  const handleCardEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const image = card.querySelector("img");

    gsap.to(card, {
      y: -8,
      duration: 0.3,
      ease: "power2.out",
    });

    if (image) {
      gsap.to(image, {
        scale: 1.07,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  };

  const handleCardLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const image = card.querySelector("img");

    gsap.to(card, {
      y: 0,
      duration: 0.3,
      ease: "power2.out",
    });

    if (image) {
      gsap.to(image, {
        scale: 1,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  };

  return (
    <section
      id="vehicles"
      ref={sectionRef}
      className="bg-dark text-white position-relative py-5 overflow-hidden"
    >
      {/* BACKGROUND DECORATION */}
      <div
        className="position-absolute top-0 end-0 rounded-circle"
        style={{
          width: "350px",
          height: "350px",
          background: "rgba(93, 77, 235, 0.10)",
          filter: "blur(110px)",
          pointerEvents: "none",
        }}
      />

      <div className="container-xl position-relative py-lg-5">
        {/* SECTION HEADING */}
        <div className="carz-vehicles-heading row align-items-end mb-5">
          <div className="col-lg-7">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span
                className="bg-info rounded-pill"
                style={{ width: "35px", height: "2px" }}
              />
              <span className="small fw-bold text-info text-uppercase">
                Handpicked for you
              </span>
            </div>

            <h2 className="display-5 fw-bold mb-3">
              Featured <span className="text-primary">Vehicles.</span>
            </h2>

            <p className="text-white-50 mb-0">
              Discover exceptional vehicles from trusted sellers. Your next
              drive could be right here.
            </p>
          </div>

          <div className="col-lg-5 text-lg-end mt-4 mt-lg-0">
            <a
              href="#all-vehicles"
              className="btn btn-outline-light rounded-pill px-4 py-2"
            >
              View All Vehicles
              <ArrowUpRight size={18} className="ms-2" />
            </a>
          </div>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="d-flex flex-wrap gap-2 mb-5">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`btn rounded-pill px-4 py-2 fw-semibold ${
                activeCategory === category
                  ? "text-white border-0"
                  : "btn-outline-secondary text-white"
              }`}
              style={
                activeCategory === category
                  ? {
                      background: "linear-gradient(120deg, #7055e8, #287bff)",
                      boxShadow: "0 5px 18px rgba(82, 105, 255, 0.25)",
                    }
                  : {}
              }
            >
              {category}
            </button>
          ))}
        </div>

        {/* VEHICLE CARDS */}
        <div className="row g-4">
          {filteredVehicles.map((vehicle) => (
            <div className="col-sm-6 col-xl-3" key={vehicle.id}>
              <div
                className="carz-vehicle-card h-100 rounded-4 overflow-hidden border border-secondary position-relative"
                style={{
                  background: "#111522",
                  transition: "border-color 0.3s ease",
                }}
                onMouseEnter={handleCardEnter}
                onMouseLeave={handleCardLeave}
              >
                {/* VEHICLE IMAGE */}
                <div className="position-relative overflow-hidden">
                  <div className="ratio ratio-4x3 overflow-hidden">
                    <img
                      src={vehicle.image}
                      alt={`${vehicle.year} ${vehicle.name}`}
                      className="w-100 h-100 object-fit-cover"
                      loading="lazy"
                    />
                  </div>

                  {/* CONDITION BADGE */}
                  <span
                    className="badge position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2"
                    style={{
                      background: "rgba(8, 10, 22, 0.85)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {vehicle.condition}
                  </span>

                  {/* FEATURED BADGE */}
                  {vehicle.featured && (
                    <span
                      className="badge position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2"
                      style={{
                        background: "linear-gradient(120deg, #7055e8, #287bff)",
                      }}
                    >
                      <i className="bi bi-star-fill me-1" />
                      Featured
                    </span>
                  )}

                  {/* YEAR */}
                  <span className="position-absolute bottom-0 end-0 m-3 badge bg-dark bg-opacity-75 rounded-pill px-3 py-2">
                    {vehicle.year}
                  </span>
                </div>

                {/* VEHICLE DETAILS */}
                <div className="p-3 p-lg-4">
                  <div className="mb-3">
                    <h5 className="fw-bold mb-1">{vehicle.name}</h5>

                    <p className="small text-white-50 mb-0">
                      {vehicle.variant}
                    </p>
                  </div>

                  {/* PRICE */}
                  <h5 className="fw-bold mb-3" style={{ color: "#8d83ff" }}>
                    {vehicle.price}
                  </h5>

                  {/* VEHICLE SPECS */}
                  <div className="row g-2 small text-white-50 mb-3">
                    <div className="col-6 d-flex align-items-center gap-2">
                      <Gauge size={15} className="text-info" />
                      {vehicle.mileage}
                    </div>

                    <div className="col-6 d-flex align-items-center gap-2">
                      <Fuel size={15} className="text-info" />
                      {vehicle.fuel}
                    </div>

                    <div className="col-6 d-flex align-items-center gap-2">
                      <CalendarDays size={15} className="text-info" />
                      {vehicle.transmission}
                    </div>

                    <div className="col-6 d-flex align-items-center gap-2">
                      <MapPin size={15} className="text-info" />
                      {vehicle.location}
                    </div>
                  </div>

                  <hr className="border-secondary opacity-50" />

                  {/* CARD ACTION */}
                  <a
                    href={`/vehicles/${vehicle.id}`}
                    className="text-decoration-none d-flex justify-content-between align-items-center fw-semibold text-white"
                  >
                    View Details
                    <span
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: "35px",
                        height: "35px",
                        background: "linear-gradient(135deg, #7055e8, #287bff)",
                      }}
                    >
                      <ArrowUpRight size={18} />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* BOTTOM CTA */}
        <div className="text-center mt-5 pt-3">
          <p className="text-white-50 mb-3">Looking for something different?</p>

          <a
            href="#all-vehicles"
            className="btn rounded-pill px-5 py-3 fw-bold text-white"
            style={{
              background: "linear-gradient(120deg, #7055e8, #287bff)",
              boxShadow: "0 5px 22px rgba(82, 105, 255, 0.25)",
            }}
          >
            Explore All Cars
            <ArrowRight size={19} className="ms-2" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default FeaturedVehicles;
