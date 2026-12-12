import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Search,
  MessageCircle,
  Send,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
  CarFront,
  Phone,
  Mail,
  MapPin,
  Filter,
  ArrowLeft,
  UserRound,
  CalendarDays,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type InquiryStatus = "New" | "Replied" | "In Progress" | "Closed";

interface InquiryMessage {
  id: number;
  sender: "customer" | "dealer";
  message: string;
  date: string;
}

interface Inquiry {
  id: number;
  customer: string;
  email: string;
  phone: string;
  location: string;
  vehicle: string;
  vehiclePrice: number;
  vehicleImage: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  date: string;
  unread: boolean;
  messages: InquiryMessage[];
}

const initialInquiries: Inquiry[] = [
  {
    id: 1,
    customer: "James Mwangi",
    email: "james.mwangi@example.com",
    phone: "+254 712 345 678",
    location: "Nairobi, Kenya",
    vehicle: "Toyota Land Cruiser Prado TX",
    vehiclePrice: 8500000,
    vehicleImage:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=700",
    subject: "Vehicle availability and inspection",
    message:
      "Hello, I am interested in this Prado. Is it still available? I would also like to arrange a physical inspection this weekend.",
    status: "New",
    date: "Today, 10:42 AM",
    unread: true,
    messages: [
      {
        id: 1,
        sender: "customer",
        message:
          "Hello, I am interested in this Prado. Is it still available? I would also like to arrange a physical inspection this weekend.",
        date: "Today, 10:42 AM",
      },
    ],
  },
  {
    id: 2,
    customer: "Mary Wanjiku",
    email: "mary.wanjiku@example.com",
    phone: "+254 722 456 789",
    location: "Thika, Kenya",
    vehicle: "Mercedes-Benz C200 AMG",
    vehiclePrice: 4200000,
    vehicleImage:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=700",
    subject: "Negotiating the asking price",
    message:
      "I have viewed your listing and would like to know whether the price is negotiable. I am a serious buyer.",
    status: "In Progress",
    date: "Today, 9:15 AM",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "customer",
        message:
          "I have viewed your listing and would like to know whether the price is negotiable. I am a serious buyer.",
        date: "Today, 9:15 AM",
      },
      {
        id: 2,
        sender: "dealer",
        message:
          "Thank you for your interest. We can discuss the price after you have inspected the vehicle.",
        date: "Today, 9:40 AM",
      },
    ],
  },
  {
    id: 3,
    customer: "Peter Kamau",
    email: "peter.kamau@example.com",
    phone: "+254 733 567 890",
    location: "Kisumu, Kenya",
    vehicle: "BMW X5 xDrive40i",
    vehiclePrice: 9800000,
    vehicleImage:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700",
    subject: "Request for more vehicle details",
    message:
      "Could you share more information about the service history, ownership and current condition of this BMW?",
    status: "Replied",
    date: "Yesterday, 3:28 PM",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "customer",
        message:
          "Could you share more information about the service history, ownership and current condition of this BMW?",
        date: "Yesterday, 3:28 PM",
      },
      {
        id: 2,
        sender: "dealer",
        message:
          "The vehicle has a documented service history and is in good mechanical condition. We can share the records during an inspection.",
        date: "Yesterday, 4:05 PM",
      },
    ],
  },
  {
    id: 4,
    customer: "Grace Achieng",
    email: "grace.achieng@example.com",
    phone: "+254 701 678 901",
    location: "Eldoret, Kenya",
    vehicle: "Mazda CX-5 2.0",
    vehiclePrice: 2850000,
    vehicleImage:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=700",
    subject: "Booking a vehicle viewing",
    message:
      "I would like to book an appointment to view the Mazda. Please let me know which days are convenient.",
    status: "New",
    date: "Yesterday, 11:20 AM",
    unread: true,
    messages: [
      {
        id: 1,
        sender: "customer",
        message:
          "I would like to book an appointment to view the Mazda. Please let me know which days are convenient.",
        date: "Yesterday, 11:20 AM",
      },
    ],
  },
  {
    id: 5,
    customer: "Brian Otieno",
    email: "brian.otieno@example.com",
    phone: "+254 711 789 012",
    location: "Nakuru, Kenya",
    vehicle: "Volkswagen Golf GTI",
    vehiclePrice: 2650000,
    vehicleImage:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=700",
    subject: "Inquiry about payment options",
    message:
      "Do you accept payment through bank financing? I would like to understand the available payment arrangements.",
    status: "Closed",
    date: "Dec 10, 2026",
    unread: false,
    messages: [
      {
        id: 1,
        sender: "customer",
        message:
          "Do you accept payment through bank financing? I would like to understand the available payment arrangements.",
        date: "Dec 10, 2026",
      },
      {
        id: 2,
        sender: "dealer",
        message:
          "Yes, we can discuss financing arrangements with your preferred bank.",
        date: "Dec 10, 2026",
      },
    ],
  },
];

const statusStyles: Record<
  InquiryStatus,
  { color: string; background: string; border: string }
> = {
  New: {
    color: "#75B9FF",
    background: "rgba(75,155,255,0.12)",
    border: "rgba(75,155,255,0.25)",
  },
  Replied: {
    color: "#75D6A0",
    background: "rgba(75,200,130,0.12)",
    border: "rgba(75,200,130,0.25)",
  },
  "In Progress": {
    color: lightGold,
    background: "rgba(214,174,85,0.12)",
    border: "rgba(214,174,85,0.25)",
  },
  Closed: {
    color: "#AAAAAA",
    background: "rgba(150,150,150,0.12)",
    border: "rgba(150,150,150,0.2)",
  },
};

function formatPrice(price: number) {
  return `KES ${price.toLocaleString("en-KE")}`;
}

function DealerInquiries() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [reply, setReply] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-inquiries-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-inquiry-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".dealer-inquiries-content", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const counts = useMemo(
    () => ({
      all: inquiries.length,
      new: inquiries.filter((item) => item.status === "New").length,
      replied: inquiries.filter((item) => item.status === "Replied").length,
      inProgress: inquiries.filter((item) => item.status === "In Progress")
        .length,
      closed: inquiries.filter((item) => item.status === "Closed").length,
    }),
    [inquiries],
  );

  const filteredInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return inquiries.filter((inquiry) => {
      const matchesSearch =
        !query ||
        inquiry.customer.toLowerCase().includes(query) ||
        inquiry.vehicle.toLowerCase().includes(query) ||
        inquiry.subject.toLowerCase().includes(query) ||
        inquiry.message.toLowerCase().includes(query);

      const matchesStatus =
        activeFilter === "All" || inquiry.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [inquiries, search, activeFilter]);

  const updateInquiry = (id: number, updates: Partial<Inquiry>) => {
    setInquiries((current) =>
      current.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );

    setSelectedInquiry((current) =>
      current && current.id === id ? { ...current, ...updates } : current,
    );
  };

  const openInquiry = (inquiry: Inquiry) => {
    updateInquiry(inquiry.id, { unread: false });
    setSelectedInquiry({ ...inquiry, unread: false });
    setReply("");
  };

  const sendReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedInquiry || !reply.trim()) return;

    const newMessage: InquiryMessage = {
      id: Date.now(),
      sender: "dealer",
      message: reply.trim(),
      date: new Date().toLocaleString(),
    };

    const updatedMessages = [...selectedInquiry.messages, newMessage];

    updateInquiry(selectedInquiry.id, {
      messages: updatedMessages,
      status: "Replied",
      unread: false,
    });

    setReply("");
  };

  const changeStatus = (status: InquiryStatus) => {
    if (!selectedInquiry) return;
    updateInquiry(selectedInquiry.id, { status });
  };

  const statCards = [
    {
      label: "Total Inquiries",
      value: counts.all,
      icon: MessageCircle,
      color: gold,
      description: "All customer messages",
    },
    {
      label: "New Inquiries",
      value: counts.new,
      icon: AlertCircle,
      color: "#75B9FF",
      description: "Awaiting your response",
    },
    {
      label: "Replied",
      value: counts.replied,
      icon: CheckCircle2,
      color: "#75D6A0",
      description: "Responses sent",
    },
    {
      label: "In Progress",
      value: counts.inProgress,
      icon: Clock3,
      color: lightGold,
      description: "Active conversations",
    },
  ];

  const filters = [
    { label: "All", count: counts.all },
    { label: "New", count: counts.new },
    { label: "Replied", count: counts.replied },
    { label: "In Progress", count: counts.inProgress },
    { label: "Closed", count: counts.closed },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const inputStyle = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#fff",
    borderRadius: "9px",
    boxShadow: "none",
  };

  return (
    <div ref={pageRef} className="dealer-inquiries-page text-white">
      {/* Page header */}
      <div className="dealer-inquiries-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / CUSTOMER INQUIRIES
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Customer Inquiries</h2>
            <p className="mb-0" style={{ color: muted }}>
              Manage customer questions, follow-ups and vehicle interests.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: "rgba(214,174,85,0.09)",
              border: "1px solid rgba(214,174,85,0.2)",
              borderRadius: "10px",
              color: lightGold,
            }}
          >
            <MessageCircle size={18} />
            <span className="small fw-semibold">
              {counts.new} Awaiting Response
            </span>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="dealer-inquiry-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>
                  <span
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "11px",
                      color: stat.color,
                      background: `${stat.color}18`,
                    }}
                  >
                    <Icon size={20} />
                  </span>
                </div>

                <h3 className="fw-bold mb-1">{stat.value}</h3>
                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inquiries content */}
      <section
        className="dealer-inquiries-content p-3 p-lg-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">All Conversations</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Review and respond to customer inquiries.
            </p>
          </div>

          <button
            type="button"
            className="btn d-flex align-items-center gap-2"
            onClick={() => setShowFilters((current) => !current)}
            style={{
              background: "#292929",
              border: "1px solid #414141",
              color: "#ddd",
              borderRadius: "9px",
            }}
          >
            <Filter size={16} />
            Filters
          </button>
        </div>

        {/* Search */}
        <div className="row g-3 mb-3">
          <div className="col-12 col-lg-8">
            <div className="input-group">
              <span
                className="input-group-text"
                style={{
                  background: "#202020",
                  color: muted,
                  borderColor: "#383838",
                }}
              >
                <Search size={17} />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search customer, vehicle or message..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div
              className="d-flex align-items-center justify-content-between h-100 px-3 py-2"
              style={{
                background: "#202020",
                border: "1px solid #383838",
                borderRadius: "9px",
                color: muted,
              }}
            >
              <span className="small">Showing inquiries</span>
              <strong style={{ color: lightGold }}>
                {filteredInquiries.length} of {inquiries.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Filter options */}
        {showFilters && (
          <div
            className="d-flex flex-wrap gap-2 p-3 mb-3"
            style={{
              background: "#141414",
              border: "1px solid #333",
              borderRadius: "10px",
            }}
          >
            {filters.map((filter) => (
              <button
                key={filter.label}
                type="button"
                onClick={() => setActiveFilter(filter.label)}
                className="btn btn-sm"
                style={{
                  background:
                    activeFilter === filter.label
                      ? "rgba(214,174,85,0.16)"
                      : "#242424",
                  border:
                    activeFilter === filter.label
                      ? `1px solid ${gold}`
                      : "1px solid #393939",
                  color: activeFilter === filter.label ? lightGold : "#bbb",
                  borderRadius: "8px",
                }}
              >
                {filter.label}
                <span className="ms-2">{filter.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Status tabs */}
        <div
          className="d-flex flex-nowrap gap-2 overflow-auto pb-3 mb-2"
          style={{ scrollbarWidth: "thin" }}
        >
          {filters.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={() => setActiveFilter(filter.label)}
              className="btn btn-sm flex-shrink-0"
              style={{
                background:
                  activeFilter === filter.label
                    ? "rgba(214,174,85,0.14)"
                    : "transparent",
                border:
                  activeFilter === filter.label
                    ? `1px solid ${gold}`
                    : "1px solid #383838",
                color: activeFilter === filter.label ? lightGold : muted,
                borderRadius: "8px",
                padding: "8px 13px",
              }}
            >
              {filter.label}
              <span
                className="ms-2"
                style={{
                  color: activeFilter === filter.label ? lightGold : "#777",
                }}
              >
                {filter.count}
              </span>
            </button>
          ))}
        </div>

        {/* Inquiry list */}
        {filteredInquiries.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {filteredInquiries.map((inquiry) => {
              const statusStyle = statusStyles[inquiry.status];

              return (
                <div
                  key={inquiry.id}
                  className="p-3"
                  style={{
                    background: inquiry.unread
                      ? "rgba(214,174,85,0.045)"
                      : "#151515",
                    border: inquiry.unread
                      ? "1px solid rgba(214,174,85,0.32)"
                      : "1px solid #303030",
                    borderRadius: "12px",
                  }}
                >
                  <div className="d-flex flex-wrap justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3 flex-grow-1">
                      <div
                        className="d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 45,
                          height: 45,
                          borderRadius: "50%",
                          background: "rgba(214,174,85,0.13)",
                          color: lightGold,
                        }}
                      >
                        <UserRound size={21} />
                      </div>

                      <div className="flex-grow-1 min-width-0">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <h6 className="fw-bold mb-0">{inquiry.customer}</h6>

                          {inquiry.unread && (
                            <span
                              className="badge"
                              style={{
                                background: "rgba(75,155,255,0.16)",
                                color: "#75B9FF",
                              }}
                            >
                              New message
                            </span>
                          )}
                        </div>

                        <p className="small mb-2" style={{ color: muted }}>
                          {inquiry.subject}
                        </p>

                        <p className="small mb-3" style={{ color: "#C5C5C5" }}>
                          {inquiry.message}
                        </p>

                        <div className="d-flex flex-wrap align-items-center gap-3">
                          <span
                            className="small d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <CarFront size={14} />
                            {inquiry.vehicle}
                          </span>

                          <span
                            className="small d-flex align-items-center gap-1"
                            style={{ color: muted }}
                          >
                            <Clock3 size={14} />
                            {inquiry.date}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex flex-column align-items-start align-items-sm-end gap-3">
                      <span
                        className="badge"
                        style={{
                          color: statusStyle.color,
                          background: statusStyle.background,
                          border: `1px solid ${statusStyle.border}`,
                          padding: "7px 10px",
                        }}
                      >
                        {inquiry.status}
                      </span>

                      <button
                        type="button"
                        className="btn btn-sm d-flex align-items-center gap-2"
                        onClick={() => openInquiry(inquiry)}
                        style={{
                          background: gold,
                          color: "#111",
                          fontWeight: 700,
                          borderRadius: "8px",
                        }}
                      >
                        <MessageCircle size={15} />
                        View Conversation
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-5">
            <MessageCircle size={38} color="#666" className="mb-3" />
            <h6 className="fw-bold mb-2">No inquiries found</h6>
            <p className="small mb-0" style={{ color: muted }}>
              Try another search term or select a different status.
            </p>
          </div>
        )}
      </section>

      {/* Conversation modal */}
      {selectedInquiry && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-md-3"
          style={{
            zIndex: 2000,
            background: "rgba(0,0,0,0.78)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedInquiry(null);
            }
          }}
        >
          <div
            className="w-100 d-flex flex-column"
            style={{
              maxWidth: "760px",
              maxHeight: "92vh",
              background: "#151515",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
              overflow: "hidden",
            }}
          >
            {/* Modal header */}
            <div
              className="d-flex align-items-center justify-content-between gap-3 p-3 p-md-4"
              style={{ borderBottom: "1px solid #303030" }}
            >
              <div className="d-flex align-items-center gap-3">
                <button
                  type="button"
                  className="btn btn-sm d-md-none"
                  onClick={() => setSelectedInquiry(null)}
                  style={{ color: "#ddd", background: "#292929" }}
                >
                  <ArrowLeft size={18} />
                </button>

                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{
                    width: 43,
                    height: 43,
                    borderRadius: "50%",
                    background: "rgba(214,174,85,0.14)",
                    color: lightGold,
                  }}
                >
                  <UserRound size={21} />
                </div>

                <div>
                  <h6 className="fw-bold mb-1">{selectedInquiry.customer}</h6>
                  <small style={{ color: muted }}>
                    {selectedInquiry.vehicle}
                  </small>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedInquiry(null)}
                style={{ background: "#292929", color: "#ddd" }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Customer and vehicle information */}
            <div
              className="p-3"
              style={{
                background: "#1B1B1B",
                borderBottom: "1px solid #303030",
              }}
            >
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-7">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <Mail size={14} color={gold} />
                    <small style={{ color: "#ccc" }}>
                      {selectedInquiry.email}
                    </small>
                  </div>

                  <div className="d-flex align-items-center gap-2 mb-2">
                    <Phone size={14} color={gold} />
                    <small style={{ color: "#ccc" }}>
                      {selectedInquiry.phone}
                    </small>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <MapPin size={14} color={gold} />
                    <small style={{ color: "#ccc" }}>
                      {selectedInquiry.location}
                    </small>
                  </div>
                </div>

                <div className="col-12 col-md-5">
                  <div
                    className="d-flex align-items-center gap-3 p-2"
                    style={{
                      background: "#111",
                      borderRadius: "10px",
                    }}
                  >
                    <img
                      src={selectedInquiry.vehicleImage}
                      alt={selectedInquiry.vehicle}
                      style={{
                        width: 76,
                        height: 58,
                        objectFit: "cover",
                        borderRadius: "7px",
                      }}
                    />
                    <div>
                      <small className="d-block" style={{ color: muted }}>
                        Listed vehicle
                      </small>
                      <small className="fw-semibold d-block">
                        {selectedInquiry.vehicle}
                      </small>
                      <small style={{ color: lightGold }}>
                        {formatPrice(selectedInquiry.vehiclePrice)}
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                <label className="small" style={{ color: muted }}>
                  Inquiry status:
                </label>

                <select
                  className="form-select form-select-sm"
                  value={selectedInquiry.status}
                  onChange={(event) =>
                    changeStatus(event.target.value as InquiryStatus)
                  }
                  style={{
                    ...inputStyle,
                    width: "auto",
                    minWidth: "145px",
                  }}
                >
                  <option value="New">New</option>
                  <option value="Replied">Replied</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Conversation messages */}
            <div
              className="flex-grow-1 p-3 p-md-4 overflow-auto"
              style={{ minHeight: "160px" }}
            >
              <div className="text-center mb-4">
                <span
                  className="small px-3 py-2"
                  style={{
                    color: muted,
                    background: "#222",
                    borderRadius: "20px",
                  }}
                >
                  <CalendarDays size={13} className="me-1" />
                  {selectedInquiry.date}
                </span>
              </div>

              <div className="d-flex flex-column gap-3">
                {selectedInquiry.messages.map((message) => {
                  const isDealer = message.sender === "dealer";

                  return (
                    <div
                      key={message.id}
                      className={`d-flex ${
                        isDealer
                          ? "justify-content-end"
                          : "justify-content-start"
                      }`}
                    >
                      <div
                        style={{
                          maxWidth: "85%",
                          padding: "12px 14px",
                          borderRadius: isDealer
                            ? "13px 13px 3px 13px"
                            : "13px 13px 13px 3px",
                          background: isDealer
                            ? "rgba(214,174,85,0.15)"
                            : "#242424",
                          border: isDealer
                            ? "1px solid rgba(214,174,85,0.25)"
                            : "1px solid #353535",
                        }}
                      >
                        <small
                          className="d-block fw-semibold mb-2"
                          style={{
                            color: isDealer ? lightGold : "#ddd",
                          }}
                        >
                          {isDealer ? "You · Dealer" : selectedInquiry.customer}
                        </small>

                        <p
                          className="small mb-2"
                          style={{
                            color: "#E4E4E4",
                            lineHeight: 1.6,
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {message.message}
                        </p>

                        <small
                          className="d-block text-end"
                          style={{ color: muted, fontSize: "0.68rem" }}
                        >
                          {message.date}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reply composer */}
            <form
              onSubmit={sendReply}
              className="p-3"
              style={{
                borderTop: "1px solid #303030",
                background: "#191919",
              }}
            >
              {selectedInquiry.status === "Closed" ? (
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <small style={{ color: muted }}>
                    This inquiry is closed. Reopen it to send another reply.
                  </small>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => changeStatus("In Progress")}
                    style={{
                      background: "rgba(214,174,85,0.15)",
                      color: lightGold,
                      border: "1px solid rgba(214,174,85,0.3)",
                    }}
                  >
                    Reopen Inquiry
                  </button>
                </div>
              ) : (
                <>
                  <textarea
                    className="form-control mb-2"
                    rows={3}
                    placeholder="Write your reply to the customer..."
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                  />

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <small style={{ color: muted }}>
                      Replying as Dealer Account
                    </small>

                    <button
                      type="submit"
                      disabled={!reply.trim()}
                      className="btn d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        background: gold,
                        color: "#111",
                        borderRadius: "8px",
                        opacity: reply.trim() ? 1 : 0.5,
                      }}
                    >
                      <Send size={15} />
                      Send Reply
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerInquiries;
