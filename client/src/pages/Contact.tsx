import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function Contact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-heading", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".contact-heading",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".contact-info", {
        x: -45,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".contact-grid",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".contact-form", {
        x: 45,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".contact-grid",
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setStatus(
      "Your contact form is working! Message delivery will be enabled when we connect the backend.",
    );

    event.currentTarget.reset();
  };

  const contactItems = [
    {
      icon: Mail,
      title: "Email Us",
      value: "Contact details coming soon",
      description: "For general inquiries and assistance.",
    },
    {
      icon: Phone,
      title: "Call Us",
      value: "Contact details coming soon",
      description: "Speak with our support team.",
    },
    {
      icon: MapPin,
      title: "Our Location",
      value: "Kenya",
      description: "Connecting automotive services across Kenya.",
    },
    {
      icon: Clock,
      title: "Working Hours",
      value: "Coming Soon",
      description: "Our support availability will be announced.",
    },
  ];

  const fieldStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#FFFFFF",
    borderRadius: "12px",
    padding: "14px 16px",
    fontSize: "14px",
    boxShadow: "none",
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="position-relative overflow-hidden py-5 px-3"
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
          width: "400px",
          height: "400px",
          background: "rgba(124,58,237,0.12)",
          filter: "blur(130px)",
          top: "10%",
          right: "-180px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Heading */}
        <div
          className="contact-heading text-center mx-auto mb-5"
          style={{ maxWidth: "700px" }}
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
            <MessageCircle size={15} />
            LET'S TALK
          </span>

          <h2 className="display-5 fw-bold mb-3">
            Get In
            <span
              className="d-block"
              style={{
                background: "linear-gradient(90deg, #A78BFA, #60A5FA)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Touch With Us.
            </span>
          </h2>

          <p
            className="mx-auto mb-0"
            style={{
              maxWidth: "580px",
              color: "#A1A1B5",
              fontSize: "15px",
              lineHeight: 1.8,
            }}
          >
            Have a question, need assistance, or want to learn more about CaRz?
            Send us a message. We'd love to hear from you.
          </p>
        </div>

        {/* Contact content */}
        <div className="row g-4 contact-grid">
          {/* Contact information */}
          <div className="col-lg-5">
            <div
              className="contact-info h-100 rounded-4 p-4 p-md-5"
              style={{
                background:
                  "linear-gradient(145deg, rgba(30,27,49,0.95), rgba(17,18,31,0.98))",
                border: "1px solid rgba(167,139,250,0.16)",
              }}
            >
              <h3 className="fw-bold mb-3">Let's Connect</h3>

              <p
                className="mb-5"
                style={{
                  color: "#A1A1B5",
                  fontSize: "14px",
                  lineHeight: 1.9,
                }}
              >
                Whether you're buying, selling, renting, or booking a ride, our
                team is here to help make your experience with CaRz better.
              </p>

              <div className="d-flex flex-column gap-4">
                {contactItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="d-flex align-items-start gap-3"
                    >
                      <div
                        className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: "48px",
                          height: "48px",
                          background: "rgba(124,58,237,0.15)",
                          border: "1px solid rgba(167,139,250,0.15)",
                          color: "#A78BFA",
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <div>
                        <h6 className="fw-bold mb-1">{item.title}</h6>

                        <p
                          className="mb-1"
                          style={{
                            color: "#C4B5FD",
                            fontSize: "13px",
                          }}
                        >
                          {item.value}
                        </p>

                        <small style={{ color: "#85869A" }}>
                          {item.description}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="mt-5 p-4 rounded-4"
                style={{
                  background:
                    "linear-gradient(120deg, rgba(124,58,237,0.16), rgba(37,99,235,0.12))",
                  border: "1px solid rgba(167,139,250,0.15)",
                }}
              >
                <h6 className="fw-bold mb-2">We're Here to Help</h6>

                <p
                  className="mb-0"
                  style={{
                    color: "#A1A1B5",
                    fontSize: "13px",
                    lineHeight: 1.8,
                  }}
                >
                  Your questions and feedback help us build a better automotive
                  marketplace.
                </p>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="col-lg-7">
            <div
              className="contact-form h-100 rounded-4 p-4 p-md-5"
              style={{
                background:
                  "linear-gradient(145deg, rgba(25,25,42,0.96), rgba(13,16,29,0.98))",
                border: "1px solid rgba(167,139,250,0.16)",
                boxShadow: "0 20px 65px rgba(0,0,0,0.2)",
              }}
            >
              <div className="mb-4">
                <h3 className="fw-bold mb-2">Send Us a Message</h3>

                <p
                  className="mb-0"
                  style={{
                    color: "#9293A5",
                    fontSize: "13px",
                  }}
                >
                  Fill in the form below and let us know how we can help.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label text-white small fw-semibold">
                      Your Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Enter your full name"
                      required
                      style={fieldStyle}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-white small fw-semibold">
                      Email Address
                    </label>

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="you@example.com"
                      required
                      style={fieldStyle}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label text-white small fw-semibold">
                      Subject
                    </label>

                    <input
                      type="text"
                      name="subject"
                      className="form-control"
                      placeholder="What is your message about?"
                      required
                      style={fieldStyle}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label text-white small fw-semibold">
                      Your Message
                    </label>

                    <textarea
                      name="message"
                      className="form-control"
                      rows={6}
                      placeholder="Write your message here..."
                      required
                      style={{
                        ...fieldStyle,
                        resize: "vertical",
                      }}
                    />
                  </div>

                  <div className="col-12 mt-4">
                    <button
                      type="submit"
                      className="btn rounded-pill px-4 py-3 text-white fw-semibold d-inline-flex align-items-center justify-content-center gap-2 w-100"
                      style={{
                        background: "linear-gradient(100deg, #7C3AED, #2563EB)",
                        border: "none",
                        boxShadow: "0 8px 30px rgba(124,58,237,0.25)",
                      }}
                      onMouseEnter={(event) => {
                        gsap.to(event.currentTarget, {
                          y: -3,
                          scale: 1.01,
                          duration: 0.25,
                        });
                      }}
                      onMouseLeave={(event) => {
                        gsap.to(event.currentTarget, {
                          y: 0,
                          scale: 1,
                          duration: 0.25,
                        });
                      }}
                    >
                      Send Message
                      <Send size={17} />
                    </button>
                  </div>

                  {status && (
                    <div className="col-12">
                      <div
                        className="rounded-3 p-3"
                        role="status"
                        style={{
                          background: "rgba(59,130,246,0.1)",
                          border: "1px solid rgba(96,165,250,0.2)",
                          color: "#93C5FD",
                          fontSize: "13px",
                          lineHeight: 1.7,
                        }}
                      >
                        {status}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom message */}
        <div className="text-center mt-5">
          <p
            className="d-inline-flex align-items-center gap-2 mb-0"
            style={{
              color: "#A1A1B5",
              fontSize: "13px",
            }}
          >
            Building connections. Driving possibilities.
            <ArrowUpRight size={16} color="#A78BFA" />
          </p>
        </div>
      </div>
    </section>
  );
}

export default Contact;
