import { useEffect, useRef } from "react";
import {
  ShoppingBag,
  Tags,
  CarFront,
  MapPinned,
  Wrench,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    number: "01",
    title: "Buy a Car",
    description:
      "Explore a wide selection of new and pre-owned vehicles from individual sellers and dealerships.",
    category: "VEHICLE MARKETPLACE",
    icon: ShoppingBag,
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85",
    link: "#vehicles",
    accent: "#A78BFA",
  },
  {
    number: "02",
    title: "Sell Your Car",
    description:
      "List your vehicle, showcase its features, and connect with potential buyers.",
    category: "SELLER SERVICES",
    icon: Tags,
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85",
    link: "#sell",
    accent: "#60A5FA",
  },
  {
    number: "03",
    title: "Rent a Car",
    description:
      "Discover vehicles available for hire and find an option that suits your travel needs.",
    category: "CAR RENTALS",
    icon: CarFront,
    image:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1000&q=85",
    link: "/rentals",
    accent: "#C084FC",
  },
  {
    number: "04",
    title: "Book a Ride",
    description:
      "Connect with ride providers, choose your route, and request your next journey.",
    category: "RIDE BOOKING",
    icon: MapPinned,
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=85",
    link: "#rides",
    accent: "#38BDF8",
  },
  {
    number: "05",
    title: "Car Parts",
    description:
      "Discover car parts and accessories to help maintain, repair, and upgrade your vehicle.",
    category: "PARTS & ACCESSORIES",
    icon: Wrench,
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85",
    link: "/car-parts",
    accent: "#F0ABFC",
  },
];

function OurServices() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".services-heading", {
        y: 45,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".services-heading",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".service-card", {
        y: 55,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".services-grid",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".services-bottom", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".services-bottom",
          start: "top 90%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const image = card.querySelector(".service-image");

    gsap.to(card, {
      y: -8,
      duration: 0.3,
      ease: "power2.out",
    });

    if (image) {
      gsap.to(image, {
        scale: 1.08,
        duration: 0.6,
        ease: "power2.out",
      });
    }
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const image = card.querySelector(".service-image");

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
      ref={sectionRef}
      id="services"
      className="position-relative overflow-hidden py-5"
      style={{
        background:
          "linear-gradient(180deg, #090A12 0%, #111020 50%, #090A12 100%)",
        color: "#FFFFFF",
      }}
    >
      {/* Background glow */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "450px",
          height: "450px",
          background: "rgba(124,58,237,0.11)",
          filter: "blur(130px)",
          top: "10%",
          left: "-200px",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute rounded-circle"
        style={{
          width: "400px",
          height: "400px",
          background: "rgba(37,99,235,0.10)",
          filter: "blur(120px)",
          bottom: "0",
          right: "-180px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Heading */}
        <div
          className="services-heading text-center mx-auto mb-5"
          style={{ maxWidth: "750px" }}
        >
          <span
            className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill mb-3"
            style={{
              background: "rgba(139,92,246,0.12)",
              border: "1px solid rgba(167,139,250,0.25)",
              color: "#C4B5FD",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            <Sparkles size={15} />
            EVERYTHING AUTOMOTIVE
          </span>

          <h2 className="display-5 fw-bold mb-3">
            One Platform.
            <span
              className="d-block"
              style={{
                background: "linear-gradient(90deg, #A78BFA, #60A5FA)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Endless Possibilities.
            </span>
          </h2>

          <p
            className="mx-auto mb-0"
            style={{
              maxWidth: "620px",
              color: "#A1A1B5",
              lineHeight: 1.8,
              fontSize: "15px",
            }}
          >
            From finding your dream car to booking your next ride, CaRz brings
            all your automotive needs together in one place.
          </p>
        </div>

        {/* Services grid */}
        <div className="row g-4 services-grid">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <div
                className={`col-12 col-md-6 ${
                  index === 4 ? "col-lg-4" : "col-lg-4"
                }`}
                key={service.number}
              >
                <div
                  className="service-card h-100 rounded-4 overflow-hidden position-relative"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(30,27,49,0.9), rgba(17,18,31,0.98))",
                    border: "1px solid rgba(167,139,250,0.15)",
                    transition: "border-color 0.3s ease",
                  }}
                >
                  {/* Image */}
                  <div
                    className="position-relative overflow-hidden"
                    style={{ height: "215px" }}
                  >
                    <img
                      src={service.image}
                      alt={service.title}
                      className="service-image w-100 h-100"
                      loading="lazy"
                      style={{
                        objectFit: "cover",
                        display: "block",
                      }}
                    />

                    <div
                      className="position-absolute top-0 start-0 w-100 h-100"
                      style={{
                        background:
                          "linear-gradient(0deg, rgba(17,18,31,0.85), rgba(9,10,18,0.05) 80%)",
                      }}
                    />

                    <div className="position-absolute top-0 start-0 p-3">
                      <span
                        className="px-3 py-2 rounded-pill fw-bold"
                        style={{
                          background: "rgba(9,10,18,0.75)",
                          border: `1px solid ${service.accent}55`,
                          color: service.accent,
                          fontSize: "9px",
                          letterSpacing: "1px",
                          backdropFilter: "blur(10px)",
                        }}
                      >
                        {service.category}
                      </span>
                    </div>

                    <div className="position-absolute bottom-0 end-0 p-3">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-circle"
                        style={{
                          width: "43px",
                          height: "43px",
                          background: "rgba(9,10,18,0.8)",
                          border: `1px solid ${service.accent}65`,
                          color: service.accent,
                          backdropFilter: "blur(10px)",
                        }}
                      >
                        <Icon size={21} />
                      </div>
                    </div>
                  </div>

                  {/* Card content */}
                  <div className="p-4">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="fw-bold"
                        style={{
                          color: "rgba(255,255,255,0.25)",
                          fontSize: "12px",
                          letterSpacing: "1px",
                        }}
                      >
                        SERVICE {service.number}
                      </span>

                      <span
                        style={{
                          width: "35px",
                          height: "2px",
                          background: service.accent,
                        }}
                      />
                    </div>

                    <h4 className="fw-bold mb-2">{service.title}</h4>

                    <p
                      className="mb-4"
                      style={{
                        color: "#A1A1B5",
                        fontSize: "13px",
                        lineHeight: 1.8,
                        minHeight: "70px",
                      }}
                    >
                      {service.description}
                    </p>

                    <a
                      href={service.link}
                      className="text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
                      style={{
                        color: service.accent,
                        fontSize: "13px",
                      }}
                    >
                      Explore Service
                      <ArrowUpRight size={17} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div
          className="services-bottom mt-5 p-4 p-md-5 rounded-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4"
          style={{
            background:
              "linear-gradient(110deg, rgba(124,58,237,0.18), rgba(37,99,235,0.15))",
            border: "1px solid rgba(167,139,250,0.2)",
          }}
        >
          <div>
            <span
              className="text-uppercase fw-bold d-inline-flex align-items-center gap-2 mb-2"
              style={{
                color: "#C4B5FD",
                fontSize: "10px",
                letterSpacing: "1.5px",
              }}
            >
              <Sparkles size={15} />
              THE CaRz EXPERIENCE
            </span>

            <h4 className="fw-bold mb-2">
              Whatever Your Automotive Needs, We've Got You.
            </h4>

            <p
              className="mb-0"
              style={{
                color: "#A1A1B5",
                fontSize: "13px",
              }}
            >
              Explore the possibilities and get started with CaRz.
            </p>
          </div>

          <a
            href="#vehicles"
            className="btn rounded-pill px-4 py-3 text-white fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0"
            style={{
              background: "linear-gradient(100deg, #7C3AED, #2563EB)",
              border: "none",
            }}
          >
            Explore CaRz
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default OurServices;
