import { useEffect, useRef } from "react";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import carzLogo from "../assets/carz-brand.png";

gsap.registerPlugin(ScrollTrigger);

function Footer() {
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const ctx = gsap.context(() => {
      gsap.from(".footer-content", {
        opacity: 0,
        y: 35,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: footer,
          start: "top 90%",
          once: true,
        },
      });
    }, footer);

    return () => ctx.revert();
  }, []);

  const quickLinks = [
    { name: "Home", link: "#home" },
    { name: "Explore Cars", link: "#vehicles" },
    { name: "About Us", link: "#about" },
    { name: "Testimonials", link: "#testimonials" },
    { name: "Contact", link: "#contact" },
  ];

  const serviceLinks = [
    { name: "Buy a Car", link: "#vehicles" },
    { name: "Sell Your Car", link: "#sell" },
    { name: "Rent a Car", link: "/rentals" },
    { name: "Book a Ride", link: "#rides" },
    { name: "Car Parts", link: "/car-parts" },
  ];

  const socialLinks = [
    {
      icon: "bi-instagram",
      link: "https://instagram.com",
      label: "Instagram",
    },
    {
      icon: "bi-facebook",
      link: "https://facebook.com",
      label: "Facebook",
    },
    {
      icon: "bi-twitter-x",
      link: "https://x.com",
      label: "X",
    },
    {
      icon: "bi-linkedin",
      link: "https://linkedin.com",
      label: "LinkedIn",
    },
  ];

  const linkStyle = {
    color: "#9293a5",
    textDecoration: "none",
    fontSize: "0.92rem",
    transition: "all 0.25s ease",
  };

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="pt-5 px-3"
      style={{
        background: "#070910",
        borderTop: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="container pt-4">
        <div className="row g-5 pb-5">
          {/* Brand */}
          <div className="col-lg-4 col-md-6 footer-content">
            <a href="#home" className="d-inline-flex align-items-center mb-3">
              <img
                src={carzLogo}
                alt="CaRz Logo"
                style={{
                  width: "160px",
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            </a>

            <p
              className="mb-4"
              style={{
                color: "#9293a5",
                maxWidth: "340px",
                lineHeight: 1.9,
                fontSize: "0.94rem",
              }}
            >
              Your complete car solution. Discover vehicles, connect with
              sellers, rent cars, find parts, and book rides — all in one
              convenient platform.
            </p>

            <div className="d-flex gap-2">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="d-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: "42px",
                    height: "42px",
                    color: "#c4b5fd",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    transition: "all 0.25s ease",
                  }}
                  onMouseEnter={(event) => {
                    gsap.to(event.currentTarget, {
                      y: -4,
                      backgroundColor: "#7046c8",
                      color: "#ffffff",
                      duration: 0.25,
                    });
                  }}
                  onMouseLeave={(event) => {
                    gsap.to(event.currentTarget, {
                      y: 0,
                      backgroundColor: "rgba(255,255,255,0.06)",
                      color: "#c4b5fd",
                      duration: 0.25,
                    });
                  }}
                >
                  <i className={`bi ${social.icon}`} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 footer-content">
            <h6 className="text-white fw-bold mb-4">Quick Links</h6>

            <ul className="list-unstyled d-flex flex-column gap-3">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.link}
                    style={linkStyle}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.color = "#a78bfa";
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.color = "#9293a5";
                    }}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="col-lg-2 col-md-6 footer-content">
            <h6 className="text-white fw-bold mb-4">Our Services</h6>

            <ul className="list-unstyled d-flex flex-column gap-3">
              {serviceLinks.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.link}
                    style={linkStyle}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.color = "#a78bfa";
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.color = "#9293a5";
                    }}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-4 col-md-6 footer-content">
            <h6 className="text-white fw-bold mb-4">Get In Touch</h6>

            <p
              className="mb-4"
              style={{
                color: "#9293a5",
                fontSize: "0.92rem",
                lineHeight: 1.8,
              }}
            >
              Have a question or need assistance? We'd love to hear from you.
            </p>

            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: "42px",
                  height: "42px",
                  background: "rgba(112,70,200,0.15)",
                  color: "#a78bfa",
                }}
              >
                <Mail size={19} />
              </div>

              <div>
                <small className="d-block" style={{ color: "#77788b" }}>
                  Email
                </small>
                <span className="text-white small">
                  Contact details coming soon
                </span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: "42px",
                  height: "42px",
                  background: "rgba(112,70,200,0.15)",
                  color: "#a78bfa",
                }}
              >
                <Phone size={19} />
              </div>

              <div>
                <small className="d-block" style={{ color: "#77788b" }}>
                  Phone
                </small>
                <span className="text-white small">
                  Contact details coming soon
                </span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  width: "42px",
                  height: "42px",
                  background: "rgba(112,70,200,0.15)",
                  color: "#a78bfa",
                }}
              >
                <MapPin size={19} />
              </div>

              <div>
                <small className="d-block" style={{ color: "#77788b" }}>
                  Location
                </small>
                <span className="text-white small">Kenya</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div
          className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 py-4"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <p
            className="mb-0 text-center text-md-start"
            style={{
              color: "#77788b",
              fontSize: "0.85rem",
            }}
          >
            © {new Date().getFullYear()} CaRz. All rights reserved.
          </p>

          <div className="d-flex gap-4">
            <a href="/privacy" style={linkStyle}>
              Privacy Policy
            </a>
            <a href="/terms" style={linkStyle}>
              Terms of Service
            </a>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="btn rounded-pill d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: "linear-gradient(100deg, #7046c8, #2868d9)",
              color: "#ffffff",
              border: "none",
              fontSize: "0.85rem",
            }}
          >
            Back to top
            <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
