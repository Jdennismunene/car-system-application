
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CarFront,
  MapPin,
  Search,
  Tag,
  SlidersHorizontal,
} from "lucide-react";
import gsap from "gsap";

const heroBackground =
  "https://backiee.com/static/wallpapers/1000x563/210417.jpg";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const brown = "#70452C";
const dark = "#100D09";

interface VehicleSearchFilters {
  brand: string;
  budget: string;
  location: string;
}

function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);

  const [filters, setFilters] = useState<VehicleSearchFilters>({
    brand: "",
    budget: "",
    location: "",
  });

  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ delay: 0.2 });

      timeline
        .fromTo(
          ".carz-hero-eyebrow",
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
        )
        .fromTo(
          ".carz-hero-title",
          { opacity: 0, y: 45 },
          { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
          "-=0.35"
        )
        .fromTo(
          ".carz-hero-description",
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
          "-=0.5"
        )
        .fromTo(
          ".carz-service-action",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.13,
            ease: "power2.out",
          },
          "-=0.35"
        )
        .fromTo(
          ".carz-hero-cta",
          { opacity: 0, y: 20, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            ease: "back.out(1.5)",
          },
          "-=0.3"
        )
        .fromTo(
          ".carz-search-panel",
          { opacity: 0, y: 35 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.35"
        );
    }, heroRef);

    return () => context.revert();
  }, []);

  const updateFilter = (
    field: keyof VehicleSearchFilters,
    value: string
  ) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSearching(true);

    // Notify the vehicle listing component.
    window.dispatchEvent(
      new CustomEvent("carz:vehicle-search", {
        detail: filters,
      })
    );

    document.getElementById("vehicles")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    window.setTimeout(() => {
      setSearching(false);
    }, 700);
  };

  const handleButtonEnter = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    gsap.to(event.currentTarget, {
      scale: 1.04,
      y: -3,
      duration: 0.25,
      boxShadow: "0 12px 30px rgba(214,174,85,0.3)",
      ease: "power2.out",
    });
  };

  const handleButtonLeave = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    gsap.to(event.currentTarget, {
      scale: 1,
      y: 0,
      duration: 0.25,
      boxShadow: "0 6px 20px rgba(214,174,85,0.15)",
      ease: "power2.out",
    });
  };

  const inputStyle: React.CSSProperties = {
    background: "#1D1812",
    color: "#FFFFFF",
    border: "1px solid rgba(214,174,85,0.3)",
    borderRadius: "10px",
    minHeight: "48px",
    boxShadow: "none",
  };

  const shortcutStyle: React.CSSProperties = {
    background: "rgba(25,19,12,0.78)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(214,174,85,0.35)",
    transition: "all 0.3s ease",
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="position-relative text-white overflow-hidden"
      style={{
        minHeight: "100vh",
        paddingTop: "145px",
        paddingBottom: "65px",
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(12,9,6,0.98) 0%,
            rgba(12,9,6,0.91) 35%,
            rgba(12,9,6,0.65) 70%,
            rgba(12,9,6,0.45) 100%
          ),
          linear-gradient(
            0deg,
            rgba(12,9,6,0.98) 0%,
            transparent 55%
          ),
          url("${heroBackground}")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* GOLD BACKGROUND ACCENTS */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background:
            "radial-gradient(circle at 75% 40%, rgba(214,174,85,0.14), transparent 38%)",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute top-0 end-0"
        style={{
          width: "350px",
          height: "350px",
          borderRadius: "50%",
          border: "1px solid rgba(214,174,85,0.08)",
          transform: "translate(35%,-40%)",
          pointerEvents: "none",
        }}
      />

      <div className="container-xl position-relative">
        {/* HERO CONTENT */}
        <div className="row align-items-center py-4 py-lg-5">
          <div className="col-lg-9 col-xl-8">

            {/* EYEBROW */}
            <div className="carz-hero-eyebrow d-inline-flex align-items-center gap-3 mb-4">
              <span
                style={{
                  width: "38px",
                  height: "2px",
                  background: gold,
                }}
              />

              <span
                className="text-uppercase small fw-bold"
                style={{
                  color: lightGold,
                  letterSpacing: "3px",
                }}
              >
                Your journey starts here
              </span>
            </div>

            {/* HEADING */}
            <h1
              className="carz-hero-title fw-bold mb-4"
              style={{
                fontSize: "clamp(3rem, 6.5vw, 5.8rem)",
                lineHeight: 1.05,
                letterSpacing: "-2px",
              }}
            >
              Find your next ride.

              <span
                className="d-block mt-3"
                style={{
                  background:
                    "linear-gradient(90deg, #F2D58A, #D6AE55, #9A6937)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                Make it yours.
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p
              className="carz-hero-description mb-4"
              style={{
                color: "#C9BDAE",
                fontSize: "1.12rem",
                lineHeight: 1.8,
                maxWidth: "650px",
              }}
            >
              Buy your dream car, sell your vehicle or book a ride.
              Discover premium automotive services, all in one place.
            </p>

            {/* SERVICE SHORTCUTS */}
            <div className="d-flex flex-wrap gap-3 mb-5">

              <a
                href="#vehicles"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white rounded-3 px-3 py-3"
                style={shortcutStyle}
              >
                <CarFront size={23} color={gold} />
                <span className="fw-semibold">Buy a Car</span>
                <ArrowUpRight size={15} color={lightGold} />
              </a>

              <a
                href="#sell"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white rounded-3 px-3 py-3"
                style={shortcutStyle}
              >
                <Tag size={22} color={gold} />
                <span className="fw-semibold">Sell a Car</span>
                <ArrowUpRight size={15} color={lightGold} />
              </a>

              <a
                href="#rides"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white rounded-3 px-3 py-3"
                style={shortcutStyle}
              >
                <CalendarCheck size={22} color={gold} />
                <span className="fw-semibold">Book a Ride</span>
                <ArrowUpRight size={15} color={lightGold} />
              </a>

              <a
                href="#services"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white rounded-3 px-3 py-3"
                style={shortcutStyle}
              >
                <SlidersHorizontal size={21} color={gold} />
                <span className="fw-semibold">More Services</span>
                <ArrowUpRight size={15} color={lightGold} />
              </a>
            </div>

            {/* MAIN CTA */}
            <a
              href="#vehicles"
              className="carz-hero-cta btn btn-lg rounded-pill px-5 py-3 fw-bold border-0 d-inline-flex align-items-center gap-3"
              style={{
                background:
                  "linear-gradient(120deg, #F2D58A, #D6AE55, #A8793F)",
                color: "#17110A",
                boxShadow: "0 6px 20px rgba(214,174,85,0.15)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={handleButtonEnter}
              onMouseLeave={handleButtonLeave}
            >
              Explore Vehicles
              <ArrowRight size={20} />
            </a>
          </div>
        </div>

        {/* VEHICLE SEARCH PANEL */}
        <div
          className="carz-search-panel rounded-4 p-4 p-lg-4 mt-4"
          style={{
            background: "rgba(17,13,9,0.91)",
            border: "1px solid rgba(214,174,85,0.35)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 20px 55px rgba(0,0,0,0.4)",
          }}
        >
          <form onSubmit={handleSearch}>
            <div className="row align-items-end g-4">

              {/* SEARCH HEADING */}
              <div className="col-12 col-lg-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3"
                    style={{
                      background: "rgba(214,174,85,0.13)",
                    }}
                  >
                    <Search size={25} color={gold} />
                  </div>

                  <div>
                    <h5 className="fw-bold mb-1">
                      Find your perfect car
                    </h5>

                    <p className="small mb-0" style={{ color: "#B5A794" }}>
                      Start your vehicle search
                    </p>
                  </div>
                </div>
              </div>

              {/* BRAND */}
              <div className="col-12 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">
                  Vehicle brand
                </label>

                <select
                  className="form-select"
                  style={inputStyle}
                  value={filters.brand}
                  onChange={(e) =>
                    updateFilter("brand", e.target.value)
                  }
                >
                  <option value="">All brands</option>
                  <option value="toyota">Toyota</option>
                  <option value="subaru">Subaru</option>
                  <option value="mazda">Mazda</option>
                  <option value="nissan">Nissan</option>
                  <option value="mercedes">Mercedes-Benz</option>
                  <option value="bmw">BMW</option>
                  <option value="volkswagen">Volkswagen</option>
                  <option value="honda">Honda</option>
                </select>
              </div>

              {/* PRICE */}
              <div className="col-12 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">
                  Price range
                </label>

                <select
                  className="form-select"
                  style={inputStyle}
                  value={filters.budget}
                  onChange={(e) =>
                    updateFilter("budget", e.target.value)
                  }
                >
                  <option value="">Any budget</option>
                  <option value="under-1m">Below KES 1M</option>
                  <option value="1m-2m">KES 1M – 2M</option>
                  <option value="2m-5m">KES 2M – 5M</option>
                  <option value="5m-10m">KES 5M – 10M</option>
                  <option value="above-10m">Above KES 10M</option>
                </select>
              </div>

              {/* LOCATION */}
              <div className="col-12 col-md-4 col-lg-2">
                <label className="form-label small fw-semibold">
                  Location
                </label>

                <select
                  className="form-select"
                  style={inputStyle}
                  value={filters.location}
                  onChange={(e) =>
                    updateFilter("location", e.target.value)
                  }
                >
                  <option value="">All locations</option>
                  <option value="nairobi">Nairobi</option>
                  <option value="kirinyaga">Kirinyaga</option>
                  <option value="nakuru">Nakuru</option>
                  <option value="mombasa">Mombasa</option>
                  <option value="kisumu">Kisumu</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* SEARCH BUTTON */}
              <div className="col-12 col-lg-3">
                <button
                  type="submit"
                  disabled={searching}
                  className="btn w-100 py-3 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2"
                  style={{
                    background:
                      "linear-gradient(120deg, #F2D58A, #D6AE55, #A8793F)",
                    color: "#17110A",
                    border: "none",
                    minHeight: "48px",
                  }}
                >
                  <MapPin size={18} />
                  {searching ? "Searching..." : "Search Vehicles"}
                  <ArrowRight size={18} />
                </button>
              </div>

            </div>
          </form>
        </div>

        {/* BOTTOM BRAND ACCENT */}
        <div
          className="mt-5"
          style={{
            width: "65px",
            height: "3px",
            background: `linear-gradient(90deg, ${gold}, transparent)`,
          }}
        />
      </div>
    </section>
  );
}

export default Hero;
