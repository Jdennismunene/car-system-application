import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import carzLogo from "../assets/carz-brand.png";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Explore Cars", href: "#vehicles" },
  { label: "Sell a Car", href: "#sell" },
  { label: "Book a Ride", href: "#rides" },
  { label: "About Us", href: "#about" },
  { label: "Contact", href: "#contact" },
];

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const navbarRef = useRef<HTMLElement | null>(null);

  // GSAP entrance animation
  useEffect(() => {
    const context = gsap.context(() => {
      const timeline = gsap.timeline();

      timeline.fromTo(
        ".carz-navbar-inner",
        { y: -35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
        },
      );

      timeline.fromTo(
        ".carz-nav-link",
        { y: -10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
        },
        "-=0.45",
      );
    }, navbarRef);

    return () => context.revert();
  }, []);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 35);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const closeMobileMenu = () => {
    setIsOpen(false);
  };

  return (
    <header
      ref={navbarRef}
      className="navbar navbar-expand-lg fixed-top py-2"
      style={{
        zIndex: 1050,
        background: isScrolled
          ? "rgba(8, 10, 20, 0.94)"
          : "rgba(8, 10, 20, 0.68)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: isScrolled
          ? "0 8px 30px rgba(0, 0, 0, 0.35)"
          : "0 4px 20px rgba(0, 0, 0, 0.12)",
        transition: "background 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      <div className="container-xl carz-navbar-inner">
        {/* BRAND */}
        <Link
          to="/"
          className="navbar-brand d-flex align-items-center me-4"
          onClick={closeMobileMenu}
        >
          <img
            src={carzLogo}
            alt="CaRz - Your Complete Car Solution"
            className="img-fluid"
            style={{
              width: "125px",
              height: "auto",
              objectFit: "contain",
            }}
          />
        </Link>

        {/* MOBILE TOGGLER */}
        <button
          className="navbar-toggler border-0 shadow-none text-white"
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="carzNavigation"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        {/* NAVIGATION CONTENT */}
        <div
          id="carzNavigation"
          className={`collapse navbar-collapse ${isOpen ? "show" : ""}`}
        >
          {/* NAV LINKS */}
          <ul className="navbar-nav mx-auto align-items-lg-center gap-lg-2 my-3 my-lg-0">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.label}>
                <a
                  href={link.href}
                  className="nav-link carz-nav-link text-white fw-medium px-3 py-2"
                  onClick={closeMobileMenu}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {/* DESKTOP ACTIONS */}
          <div className="d-none d-lg-flex align-items-center gap-3">
            <Link
              to="/login"
              className="text-white text-decoration-none d-flex align-items-center gap-2 fw-semibold"
            >
              <LogIn size={17} />
              <span>Sign In</span>
            </Link>

            <a
              href="#vehicles"
              className="btn rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2 text-white"
              style={{
                background: "linear-gradient(135deg, #7256e8, #287bff)",
                border: "1px solid rgba(255,255,255,0.2)",
                boxShadow: "0 4px 18px rgba(89, 87, 255, 0.35)",
              }}
            >
              Explore Cars
              <ArrowUpRight size={18} />
            </a>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="d-flex d-lg-none flex-column gap-3 pb-3">
            <Link
              to="/login"
              className="btn btn-outline-light rounded-pill d-flex justify-content-center align-items-center gap-2"
              onClick={closeMobileMenu}
            >
              <LogIn size={18} />
              Sign In
            </Link>

            <a
              href="#vehicles"
              className="btn rounded-pill d-flex justify-content-center align-items-center gap-2 text-white"
              style={{
                background: "linear-gradient(135deg, #7256e8, #287bff)",
              }}
              onClick={closeMobileMenu}
            >
              Explore Cars
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
