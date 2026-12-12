import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CarFront,
  MapPin,
  Search,
  Tag,
} from "lucide-react";
import gsap from "gsap";

const heroBackground =
  "https://backiee.com/static/wallpapers/1000x563/210417.jpg";

function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ delay: 0.2 });

      timeline
        .fromTo(
          ".carz-hero-eyebrow",
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        )
        .fromTo(
          ".carz-hero-title",
          { opacity: 0, y: 45 },
          { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" },
          "-=0.35",
        )
        .fromTo(
          ".carz-hero-description",
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
          "-=0.5",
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
          "-=0.35",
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
          "-=0.3",
        )
        .fromTo(
          ".carz-search-panel",
          { opacity: 0, y: 35 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.35",
        );
    }, heroRef);

    return () => context.revert();
  }, []);

  // CTA hover animations
  const handleButtonEnter = (event: React.MouseEvent<HTMLAnchorElement>) => {
    gsap.to(event.currentTarget, {
      scale: 1.045,
      y: -3,
      duration: 0.25,
      boxShadow: "0 10px 35px rgba(82, 105, 255, 0.55)",
      ease: "power2.out",
    });
  };

  const handleButtonLeave = (event: React.MouseEvent<HTMLAnchorElement>) => {
    gsap.to(event.currentTarget, {
      scale: 1,
      y: 0,
      duration: 0.25,
      boxShadow: "0 5px 20px rgba(82, 105, 255, 0.3)",
      ease: "power2.out",
    });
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
            rgba(5, 7, 16, 0.98) 0%,
            rgba(5, 7, 16, 0.88) 35%,
            rgba(5, 7, 16, 0.55) 68%,
            rgba(5, 7, 16, 0.48) 100%
          ),
          linear-gradient(
            0deg,
            rgba(5, 7, 16, 0.98) 0%,
            transparent 45%
          ),
          url("${heroBackground}")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* BACKGROUND DECORATION */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background:
            "radial-gradient(circle at 75% 40%, rgba(69, 88, 255, 0.13), transparent 35%)",
          pointerEvents: "none",
        }}
      />

      <div className="container-xl position-relative">
        {/* HERO CONTENT */}
        <div className="row align-items-center py-4 py-lg-5">
          <div className="col-lg-8 col-xl-7">
            {/* EYEBROW */}
            <div className="carz-hero-eyebrow d-inline-flex align-items-center gap-3 mb-4">
              <span
                className="bg-info rounded-pill"
                style={{ width: "35px", height: "2px" }}
              />

              <span className="text-uppercase small fw-bold text-info">
                Your journey starts here
              </span>
            </div>

            {/* HEADING */}
            <h1 className="carz-hero-title display-2 fw-bold lh-1 mb-4">
              Find your next ride.
              <span
                className="d-block mt-3"
                style={{
                  background:
                    "linear-gradient(90deg, #8b78ff, #39a5ff, #72d9ff)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                Make it yours.
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p className="carz-hero-description lead text-white-50 mb-4">
              Buy your dream car, sell your vehicle or book a ride. Everything
              you need for your journey, all in one place.
            </p>

            {/* SERVICE SHORTCUTS */}
            <div className="d-flex flex-wrap gap-3 mb-5">
              <a
                href="#vehicles"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white border border-secondary rounded-3 px-3 py-3"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <CarFront size={23} className="text-info" />
                <span className="fw-semibold">Buy a Car</span>
                <ArrowUpRight size={15} className="text-white-50" />
              </a>

              <a
                href="#sell"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white border border-secondary rounded-3 px-3 py-3"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <Tag size={22} className="text-warning" />
                <span className="fw-semibold">Sell a Car</span>
                <ArrowUpRight size={15} className="text-white-50" />
              </a>

              <a
                href="#rides"
                className="carz-service-action d-flex align-items-center gap-2 text-decoration-none text-white border border-secondary rounded-3 px-3 py-3"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <CalendarCheck size={22} className="text-success" />
                <span className="fw-semibold">Book a Ride</span>
                <ArrowUpRight size={15} className="text-white-50" />
              </a>
            </div>

            {/* MAIN CTA */}
            <a
              href="#vehicles"
              className="carz-hero-cta btn btn-lg rounded-pill px-5 py-3 fw-bold text-white border-0 d-inline-flex align-items-center gap-3"
              style={{
                background:
                  "linear-gradient(120deg, #7055e8 0%, #4268f5 50%, #168eea 100%)",
                boxShadow: "0 5px 20px rgba(82, 105, 255, 0.3)",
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
          className="carz-search-panel rounded-4 p-4 p-lg-4 mt-4 border"
          style={{
            background: "rgba(8, 10, 22, 0.82)",
            borderColor: "rgba(255,255,255,0.16)",
            backdropFilter: "blur(18px)",
            boxShadow: "0 15px 45px rgba(0,0,0,0.3)",
          }}
        >
          <div className="row align-items-end g-4">
            {/* SEARCH HEADING */}
            <div className="col-12 col-lg-3">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-25 rounded-3 p-3">
                  <Search size={25} className="text-info" />
                </div>

                <div>
                  <h5 className="fw-bold mb-1">Find your perfect car</h5>
                  <p className="small text-white-50 mb-0">
                    Start your vehicle search
                  </p>
                </div>
              </div>
            </div>

            {/* BRAND */}
            <div className="col-12 col-md-4 col-lg-2">
              <label className="form-label small fw-semibold text-white-50">
                Vehicle brand
              </label>

              <select
                className="form-select bg-dark text-white border-secondary"
                defaultValue=""
              >
                <option value="" disabled>
                  Select brand
                </option>
                <option value="toyota">Toyota</option>
                <option value="subaru">Subaru</option>
                <option value="mazda">Mazda</option>
                <option value="nissan">Nissan</option>
                <option value="mercedes">Mercedes-Benz</option>
                <option value="bmw">BMW</option>
              </select>
            </div>

            {/* PRICE */}
            <div className="col-12 col-md-4 col-lg-2">
              <label className="form-label small fw-semibold text-white-50">
                Price range
              </label>

              <select
                className="form-select bg-dark text-white border-secondary"
                defaultValue=""
              >
                <option value="" disabled>
                  Select budget
                </option>
                <option value="under-1m">Below KES 1M</option>
                <option value="1m-2m">KES 1M – 2M</option>
                <option value="2m-5m">KES 2M – 5M</option>
                <option value="5m-10m">KES 5M – 10M</option>
                <option value="above-10m">Above KES 10M</option>
              </select>
            </div>

            {/* LOCATION */}
            <div className="col-12 col-md-4 col-lg-2">
              <label className="form-label small fw-semibold text-white-50">
                Location
              </label>

              <select
                className="form-select bg-dark text-white border-secondary"
                defaultValue=""
              >
                <option value="" disabled>
                  Select location
                </option>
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
              <a
                href="#vehicles"
                className="btn btn-primary w-100 py-2 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2"
                style={{
                  background: "linear-gradient(120deg, #7055e8, #287bff)",
                  border: "none",
                }}
              >
                <MapPin size={18} />
                Search Vehicles
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
