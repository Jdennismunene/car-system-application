import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Search,
  MessageCircle,
  Clock3,
  CheckCircle2,
  X,
  Send,
  CarFront,
  UserRound,
  Inbox,
  ArrowUpRight,
  Filter,
} from "lucide-react";
import gsap from "gsap";

type InquiryStatus = "New" | "Responded" | "Closed";
type InquiryType = "Received" | "Sent";

type Inquiry = {
  id: number;
  vehicle: string;
  image: string;
  person: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status: InquiryStatus;
  type: InquiryType;
  price: number;
};

const initialInquiries: Inquiry[] = [
  {
    id: 1,
    vehicle: "Toyota Land Cruiser Prado",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900",
    person: "James Mwangi",
    email: "james@example.com",
    phone: "+254 712 345 678",
    message:
      "Hello, is this Prado still available? I would also like to know if the price is negotiable.",
    date: "Dec 10, 2026",
    status: "New",
    type: "Received",
    price: 8500000,
  },
  {
    id: 2,
    vehicle: "BMW 320i M Sport",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
    person: "Mary Wanjiku",
    email: "mary@example.com",
    phone: "+254 722 456 789",
    message:
      "Could you share more details about the vehicle's service history?",
    date: "Dec 09, 2026",
    status: "Responded",
    type: "Received",
    price: 5200000,
  },
  {
    id: 3,
    vehicle: "Mercedes-Benz C200 AMG",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=900",
    person: "Peter Kimani",
    email: "peter@example.com",
    phone: "+254 733 123 456",
    message:
      "I am interested in viewing this car. Are you available this weekend?",
    date: "Dec 08, 2026",
    status: "New",
    type: "Received",
    price: 6800000,
  },
  {
    id: 4,
    vehicle: "Mazda CX-5",
    image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=900",
    person: "Dennis Munene",
    email: "dennis@example.com",
    phone: "+254 712 345 678",
    message: "I would like to arrange a viewing and discuss the final price.",
    date: "Dec 07, 2026",
    status: "Responded",
    type: "Sent",
    price: 3100000,
  },
  {
    id: 5,
    vehicle: "Volkswagen Golf GTI",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900",
    person: "Dennis Munene",
    email: "dennis@example.com",
    phone: "+254 712 345 678",
    message: "Is the vehicle accident-free, and can I get additional photos?",
    date: "Dec 06, 2026",
    status: "Closed",
    type: "Sent",
    price: 3900000,
  },
];

const gold = "#D6AE55";

function formatPrice(price: number) {
  return `KES ${price.toLocaleString("en-KE")}`;
}

function statusStyle(status: InquiryStatus) {
  if (status === "New") {
    return {
      color: "#E8B95D",
      background: "rgba(214,174,85,0.13)",
    };
  }

  if (status === "Responded") {
    return {
      color: "#78C99A",
      background: "rgba(67,160,105,0.13)",
    };
  }

  return {
    color: "#AAAAAA",
    background: "rgba(150,150,150,0.13)",
  };
}

function Inquiries() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [inquiries, setInquiries] = useState(initialInquiries);
  const [activeTab, setActiveTab] = useState<InquiryType>("Received");
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [reply, setReply] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".inquiries-heading", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".inquiry-stat", {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
      });

      gsap.from(".inquiry-card", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        delay: 0.25,
        ease: "power2.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [activeTab, activeFilter, search]);

  const received = inquiries.filter((item) => item.type === "Received");
  const sent = inquiries.filter((item) => item.type === "Sent");

  const currentInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      const matchesTab = item.type === activeTab;

      const matchesSearch =
        item.vehicle.toLowerCase().includes(search.toLowerCase()) ||
        item.person.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || item.status === activeFilter;

      return matchesTab && matchesSearch && matchesFilter;
    });
  }, [inquiries, activeTab, activeFilter, search]);

  const newCount = received.filter((item) => item.status === "New").length;
  const respondedCount = received.filter(
    (item) => item.status === "Responded",
  ).length;

  const updateStatus = (id: number, status: InquiryStatus) => {
    setInquiries((previous) =>
      previous.map((item) => (item.id === id ? { ...item, status } : item)),
    );

    setSelectedInquiry((previous) =>
      previous?.id === id ? { ...previous, status } : previous,
    );
  };

  const handleReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!reply.trim() || !selectedInquiry) return;

    updateStatus(selectedInquiry.id, "Responded");
    setReply("");
    setSuccessMessage("Your demo response has been recorded.");

    setTimeout(() => setSuccessMessage(""), 3500);
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-md-4 py-4"
      style={{ color: "#F5F5F5", minHeight: "100vh" }}
    >
      {/* Heading */}
      <div className="inquiries-heading d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{ color: gold, fontSize: 12, letterSpacing: 2 }}
          >
            <MessageCircle size={15} />
            MARKETPLACE COMMUNICATION
          </div>

          <h2
            className="fw-bold mb-1"
            style={{ fontSize: "clamp(24px, 4vw, 32px)" }}
          >
            My Inquiries
          </h2>

          <p className="mb-0" style={{ color: "#929292" }}>
            Manage conversations about vehicles and marketplace listings.
          </p>
        </div>

        <div
          className="rounded-3 px-3 py-2 d-flex align-items-center gap-2"
          style={{
            background: "rgba(214,174,85,0.08)",
            border: "1px solid rgba(214,174,85,0.2)",
            color: gold,
          }}
        >
          <Inbox size={18} />
          <span className="small fw-semibold">
            {received.length + sent.length} Total Conversations
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {[
          {
            label: "Received Inquiries",
            value: received.length,
            icon: <Inbox size={20} />,
            color: gold,
          },
          {
            label: "Awaiting Response",
            value: newCount,
            icon: <Clock3 size={20} />,
            color: "#E8B95D",
          },
          {
            label: "Responded",
            value: respondedCount,
            icon: <CheckCircle2 size={20} />,
            color: "#78C99A",
          },
          {
            label: "Sent Inquiries",
            value: sent.length,
            icon: <Send size={20} />,
            color: "#A9A9D6",
          },
        ].map((stat) => (
          <div className="col-6 col-xl-3 inquiry-stat" key={stat.label}>
            <div
              className="h-100 p-3 rounded-4"
              style={{
                background: "linear-gradient(145deg, #191919, #101010)",
                border: "1px solid #292929",
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center rounded-3 mb-3"
                style={{
                  width: 42,
                  height: 42,
                  color: stat.color,
                  background: `${stat.color}18`,
                }}
              >
                {stat.icon}
              </div>

              <h3 className="fw-bold mb-1">{stat.value}</h3>
              <p className="small mb-0" style={{ color: "#929292" }}>
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div
        className="rounded-4 p-3 p-md-4"
        style={{
          background: "#121212",
          border: "1px solid #292929",
        }}
      >
        {/* Tabs */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div className="d-flex gap-2">
            {(["Received", "Sent"] as InquiryType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setActiveFilter("All");
                }}
                className="btn rounded-3 px-3 py-2 fw-semibold"
                style={{
                  background: activeTab === tab ? gold : "#1C1C1C",
                  color: activeTab === tab ? "#111" : "#AAAAAA",
                  border:
                    activeTab === tab
                      ? `1px solid ${gold}`
                      : "1px solid #303030",
                  fontSize: 13,
                }}
              >
                {tab} ({tab === "Received" ? received.length : sent.length})
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2">
            <div className="position-relative">
              <Search
                size={17}
                className="position-absolute"
                style={{
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#888",
                }}
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search inquiries..."
                className="form-control rounded-3"
                style={{
                  width: "min(260px, 75vw)",
                  paddingLeft: 38,
                  background: "#1B1B1B",
                  border: "1px solid #333",
                  color: "#FFF",
                  fontSize: 13,
                }}
              />
            </div>

            <div className="position-relative">
              <Filter
                size={15}
                className="position-absolute"
                style={{
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: gold,
                  pointerEvents: "none",
                }}
              />

              <select
                value={activeFilter}
                onChange={(event) => setActiveFilter(event.target.value)}
                className="form-select rounded-3"
                style={{
                  paddingLeft: 32,
                  backgroundColor: "#1B1B1B",
                  border: "1px solid #333",
                  color: "#FFF",
                  fontSize: 13,
                  minWidth: 135,
                }}
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="Responded">Responded</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Inquiry cards */}
        <div className="d-flex flex-column gap-3">
          {currentInquiries.length > 0 ? (
            currentInquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="inquiry-card rounded-4 p-3"
                style={{
                  background: "#191919",
                  border: "1px solid #2B2B2B",
                }}
              >
                <div className="row g-3 align-items-center">
                  <div className="col-12 col-md-3 col-lg-2">
                    <img
                      src={inquiry.image}
                      alt={inquiry.vehicle}
                      className="rounded-3 w-100"
                      style={{
                        height: 125,
                        objectFit: "cover",
                      }}
                    />
                  </div>

                  <div className="col-12 col-md-6 col-lg-7">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span
                        className="badge rounded-pill px-3 py-2"
                        style={statusStyle(inquiry.status)}
                      >
                        {inquiry.status}
                      </span>

                      <span className="small" style={{ color: "#858585" }}>
                        {inquiry.date}
                      </span>
                    </div>

                    <h5 className="fw-bold mb-1" style={{ fontSize: 16 }}>
                      {inquiry.vehicle}
                    </h5>

                    <div className="small mb-2" style={{ color: gold }}>
                      {formatPrice(inquiry.price)}
                    </div>

                    <div
                      className="d-flex flex-wrap gap-3 small mb-2"
                      style={{ color: "#AAA" }}
                    >
                      <span className="d-flex align-items-center gap-1">
                        <UserRound size={14} />
                        {inquiry.person}
                      </span>

                      <span className="d-flex align-items-center gap-1">
                        <MessageCircle size={14} />
                        {inquiry.type}
                      </span>
                    </div>

                    <p
                      className="mb-0 small"
                      style={{
                        color: "#999",
                        lineHeight: 1.6,
                      }}
                    >
                      {inquiry.message}
                    </p>
                  </div>

                  <div className="col-12 col-md-3 col-lg-3">
                    <button
                      onClick={() => {
                        setSelectedInquiry(inquiry);
                        setReply("");
                      }}
                      className="btn w-100 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
                      style={{
                        background: "rgba(214,174,85,0.12)",
                        border: "1px solid rgba(214,174,85,0.35)",
                        color: gold,
                        fontSize: 13,
                        padding: "11px",
                      }}
                    >
                      View Conversation
                      <ArrowUpRight size={16} />
                    </button>

                    {inquiry.status !== "Closed" && (
                      <button
                        onClick={() => updateStatus(inquiry.id, "Closed")}
                        className="btn btn-sm w-100 mt-2"
                        style={{ color: "#999", fontSize: 12 }}
                      >
                        Close inquiry
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-5">
              <MessageCircle
                size={42}
                className="mb-3"
                style={{ color: "#555" }}
              />
              <h5 className="fw-semibold">No inquiries found</h5>
              <p className="small mb-0" style={{ color: "#888" }}>
                Try changing your search or filter.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Conversation modal */}
      {selectedInquiry && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 1100,
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(8px)",
          }}
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            className="rounded-4 w-100"
            style={{
              maxWidth: 650,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.3)",
              boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="p-3 p-md-4 d-flex justify-content-between align-items-center"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <div>
                <h5 className="fw-bold mb-1">Inquiry Conversation</h5>
                <p className="small mb-0" style={{ color: "#999" }}>
                  {selectedInquiry.vehicle}
                </p>
              </div>

              <button
                onClick={() => setSelectedInquiry(null)}
                className="btn rounded-circle"
                style={{ color: "#AAA", background: "#292929" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 p-md-4">
              <div
                className="rounded-3 p-3 mb-3"
                style={{
                  background: "#222",
                  border: "1px solid #333",
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 38,
                      height: 38,
                      background: "rgba(214,174,85,0.15)",
                      color: gold,
                    }}
                  >
                    <UserRound size={18} />
                  </div>

                  <div>
                    <div className="fw-semibold small">
                      {selectedInquiry.person}
                    </div>
                    <div className="small" style={{ color: "#888" }}>
                      {selectedInquiry.email}
                    </div>
                  </div>
                </div>

                <p className="mb-2" style={{ color: "#DDD", lineHeight: 1.7 }}>
                  {selectedInquiry.message}
                </p>

                <div className="small" style={{ color: "#777" }}>
                  {selectedInquiry.date}
                </div>
              </div>

              <div
                className="d-flex flex-wrap gap-2 mb-4 small"
                style={{ color: "#AAA" }}
              >
                <span>
                  <CarFront size={15} className="me-1" />
                  {selectedInquiry.vehicle}
                </span>

                <span className="ms-auto" style={{ color: gold }}>
                  {formatPrice(selectedInquiry.price)}
                </span>
              </div>

              {successMessage && (
                <div
                  className="alert py-2 small"
                  style={{
                    background: "rgba(67,160,105,0.12)",
                    color: "#78C99A",
                    border: "1px solid rgba(67,160,105,0.3)",
                  }}
                >
                  {successMessage}
                </div>
              )}

              {selectedInquiry.status !== "Closed" ? (
                <form onSubmit={handleReply}>
                  <label className="form-label small fw-semibold">
                    Your Response
                  </label>

                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    className="form-control rounded-3 mb-3"
                    rows={4}
                    placeholder="Write your response here..."
                    style={{
                      background: "#222",
                      border: "1px solid #383838",
                      color: "#FFF",
                      resize: "vertical",
                    }}
                    required
                  />

                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    className="btn rounded-3 d-flex align-items-center gap-2 fw-semibold"
                    style={{
                      background: gold,
                      color: "#111",
                      opacity: reply.trim() ? 1 : 0.5,
                    }}
                  >
                    <Send size={16} />
                    Send Response
                  </button>
                </form>
              ) : (
                <div
                  className="rounded-3 p-3 small"
                  style={{
                    background: "#222",
                    color: "#AAA",
                  }}
                >
                  This inquiry is closed.
                </div>
              )}

              {selectedInquiry.status !== "Closed" && (
                <button
                  onClick={() => updateStatus(selectedInquiry.id, "Closed")}
                  className="btn btn-sm mt-3"
                  style={{ color: "#999" }}
                >
                  Close this inquiry
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inquiries;
