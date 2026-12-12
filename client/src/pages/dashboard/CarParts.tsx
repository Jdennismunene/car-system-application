import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  ShoppingCart,
  SlidersHorizontal,
  MapPin,
  Package,
  Plus,
  Minus,
  X,
  ShoppingBag,
  CheckCircle2,
  Trash2,
  Eye,
  Wrench,
  ShieldCheck,
} from "lucide-react";
import gsap from "gsap";

type Part = {
  id: number;
  name: string;
  category: string;
  brand: string;
  compatibleWith: string[];
  condition: "New" | "Used";
  price: number;
  location: string;
  seller: string;
  image: string;
  description: string;
  inStock: number;
};

type CartItem = {
  part: Part;
  quantity: number;
};

const parts: Part[] = [
  {
    id: 1,
    name: "Premium Brake Pads",
    category: "Braking System",
    brand: "Bosch",
    compatibleWith: ["Toyota", "Mazda", "Subaru"],
    condition: "New",
    price: 4500,
    location: "Nairobi, Kenya",
    seller: "AutoCare Kenya",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85",
    description:
      "High-quality brake pads designed to provide reliable stopping power, reduced noise, and long-lasting performance.",
    inStock: 12,
  },
  {
    id: 2,
    name: "Car Battery 12V",
    category: "Electrical",
    brand: "Amaron",
    compatibleWith: ["Toyota", "Nissan", "Honda"],
    condition: "New",
    price: 12500,
    location: "Thika, Kenya",
    seller: "Battery Hub",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1000&q=85",
    description:
      "Reliable 12V automotive battery suitable for everyday driving and dependable engine starting.",
    inStock: 8,
  },
  {
    id: 3,
    name: "Engine Oil Filter",
    category: "Engine Parts",
    brand: "Toyota Genuine",
    compatibleWith: ["Toyota", "Lexus"],
    condition: "New",
    price: 1800,
    location: "Kirinyaga, Kenya",
    seller: "Genuine Parts Store",
    image:
      "https://images.unsplash.com/photo-1635784063388-3f5e6f4b8d2c?auto=format&fit=crop&w=1000&q=85",
    description:
      "Engine oil filter designed to help maintain clean engine oil and protect internal engine components.",
    inStock: 25,
  },
  {
    id: 4,
    name: "LED Headlight Assembly",
    category: "Lighting",
    brand: "Philips",
    compatibleWith: ["BMW", "Mercedes-Benz", "Audi"],
    condition: "New",
    price: 18000,
    location: "Nairobi, Kenya",
    seller: "Elite Auto Spares",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85",
    description:
      "Modern LED lighting assembly offering clear visibility and a premium appearance.",
    inStock: 5,
  },
  {
    id: 5,
    name: "Alloy Wheel Set",
    category: "Wheels & Tyres",
    brand: "Enkei",
    compatibleWith: ["Subaru", "Toyota", "Mazda"],
    condition: "Used",
    price: 35000,
    location: "Nyeri, Kenya",
    seller: "Wheel Masters",
    image:
      "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1000&q=85",
    description:
      "Quality pre-owned alloy wheels inspected for everyday road use. Check fitment before purchase.",
    inStock: 2,
  },
  {
    id: 6,
    name: "Air Conditioning Compressor",
    category: "Engine Parts",
    brand: "Denso",
    compatibleWith: ["Toyota", "Honda", "Nissan"],
    condition: "Used",
    price: 14500,
    location: "Mombasa, Kenya",
    seller: "Coast Auto Parts",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85",
    description:
      "Pre-owned AC compressor. Confirm the part number and vehicle compatibility with the seller.",
    inStock: 3,
  },
  {
    id: 7,
    name: "Performance Air Filter",
    category: "Engine Parts",
    brand: "K&N",
    compatibleWith: ["BMW", "Subaru", "Toyota"],
    condition: "New",
    price: 6500,
    location: "Nakuru, Kenya",
    seller: "Performance Garage",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85",
    description:
      "Reusable performance air filter designed to support consistent airflow to your engine.",
    inStock: 10,
  },
  {
    id: 8,
    name: "Front Suspension Shock",
    category: "Suspension",
    brand: "KYB",
    compatibleWith: ["Toyota", "Nissan", "Mazda"],
    condition: "New",
    price: 9500,
    location: "Nairobi, Kenya",
    seller: "AutoCare Kenya",
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1000&q=85",
    description:
      "Replacement suspension shock absorber designed for improved ride comfort and vehicle stability.",
    inStock: 7,
  },
];

const categories = [
  "All Categories",
  "Braking System",
  "Electrical",
  "Engine Parts",
  "Lighting",
  "Wheels & Tyres",
  "Suspension",
];

const gold = "#D6AE55";
const muted = "#999999";

const formatPrice = (price: number) => `KES ${price.toLocaleString("en-KE")}`;

function CarParts() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [condition, setCondition] = useState("All");
  const [maxPrice, setMaxPrice] = useState(50000);

  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const filteredParts = useMemo(() => {
    return parts.filter((part) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        part.name.toLowerCase().includes(searchTerm) ||
        part.brand.toLowerCase().includes(searchTerm) ||
        part.seller.toLowerCase().includes(searchTerm) ||
        part.location.toLowerCase().includes(searchTerm) ||
        part.compatibleWith.some((make) =>
          make.toLowerCase().includes(searchTerm),
        );

      const matchesCategory =
        category === "All Categories" || part.category === category;

      const matchesCondition =
        condition === "All" || part.condition === condition;

      const matchesPrice = part.price <= maxPrice;

      return (
        matchesSearch && matchesCategory && matchesCondition && matchesPrice
      );
    });
  }, [search, category, condition, maxPrice]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cart.reduce(
    (total, item) => total + item.part.price * item.quantity,
    0,
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".parts-heading", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".part-card", {
        y: 30,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        delay: 0.15,
      });
    }, pageRef);

    return () => ctx.revert();
  }, [filteredParts.length]);

  const addToCart = (part: Part) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.part.id === part.id);

      if (existing) {
        if (existing.quantity >= part.inStock) return previous;

        return previous.map((item) =>
          item.part.id === part.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previous, { part, quantity: 1 }];
    });
  };

  const updateQuantity = (partId: number, change: number) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.part.id === partId
            ? {
                ...item,
                quantity: Math.min(item.part.inStock, item.quantity + change),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (partId: number) => {
    setCart((previous) => previous.filter((item) => item.part.id !== partId));
  };

  const submitOrder = () => {
    if (cart.length === 0) return;
    setOrderSuccess(true);
    setCart([]);
  };

  const closeCart = () => {
    setShowCart(false);
    setOrderSuccess(false);
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-lg-4 py-4"
      style={{ color: "#F5F5F5" }}
    >
      {/* Heading */}
      <div className="parts-heading d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{ color: gold }}
          >
            <Wrench size={18} />
            <span
              className="small fw-semibold text-uppercase"
              style={{ letterSpacing: 2 }}
            >
              Automotive Marketplace
            </span>
          </div>

          <h2 className="fw-bold mb-2" style={{ letterSpacing: -1 }}>
            Find the right parts.
          </h2>

          <p className="mb-0" style={{ color: muted }}>
            Quality automotive parts and accessories for your vehicle.
          </p>
        </div>

        <button
          className="btn d-flex align-items-center justify-content-center gap-2 px-4 py-3 fw-semibold position-relative"
          onClick={() => setShowCart(true)}
          style={{
            background: `linear-gradient(135deg, ${gold}, #B88932)`,
            color: "#111",
            border: "none",
            borderRadius: 12,
          }}
        >
          <ShoppingCart size={19} />
          My Cart
          {cartCount > 0 && (
            <span
              className="badge rounded-pill position-absolute top-0 start-100 translate-middle"
              style={{
                background: "#fff",
                color: "#111",
                border: "2px solid #080808",
              }}
            >
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Marketplace stats */}
      <div className="row g-3 mb-4">
        {[
          {
            icon: <Package size={20} />,
            label: "Listed Parts",
            value: parts.length,
          },
          {
            icon: <ShieldCheck size={20} />,
            label: "New Parts",
            value: parts.filter((part) => part.condition === "New").length,
          },
          {
            icon: <ShoppingBag size={20} />,
            label: "Cart Items",
            value: cartCount,
          },
        ].map((stat) => (
          <div className="col-md-4" key={stat.label}>
            <div
              className="d-flex align-items-center gap-3 p-3 rounded-4 h-100"
              style={{
                background: "#171717",
                border: "1px solid #303030",
              }}
            >
              <div
                className="rounded-3 p-3"
                style={{
                  color: gold,
                  background: "rgba(214,174,85,.1)",
                }}
              >
                {stat.icon}
              </div>
              <div>
                <div className="small" style={{ color: muted }}>
                  {stat.label}
                </div>
                <h4 className="fw-bold mb-0">{stat.value}</h4>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div
        className="p-3 p-lg-4 rounded-4 mb-4"
        style={{
          background: "linear-gradient(135deg, #1b1b1b, #101010)",
          border: "1px solid #333",
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-3">
          <SlidersHorizontal size={18} color={gold} />
          <h6 className="fw-bold mb-0">Find Automotive Parts</h6>
        </div>

        <div className="row g-3">
          <div className="col-lg-5">
            <label className="form-label small" style={{ color: muted }}>
              Search parts, brands, vehicles or sellers
            </label>
            <div className="position-relative">
              <Search
                size={18}
                className="position-absolute top-50 translate-middle-y"
                style={{ left: 13, color: gold }}
              />
              <input
                className="form-control ps-5"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="e.g. Toyota brake pads..."
                style={{
                  background: "#080808",
                  border: "1px solid #383838",
                  color: "white",
                  minHeight: 46,
                }}
              />
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <label className="form-label small" style={{ color: muted }}>
              Part category
            </label>
            <select
              className="form-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              style={{
                background: "#080808",
                border: "1px solid #383838",
                color: "white",
                minHeight: 46,
              }}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="col-lg-2 col-md-6">
            <label className="form-label small" style={{ color: muted }}>
              Condition
            </label>
            <select
              className="form-select"
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
              style={{
                background: "#080808",
                border: "1px solid #383838",
                color: "white",
                minHeight: 46,
              }}
            >
              <option value="All">All Conditions</option>
              <option value="New">Brand New</option>
              <option value="Used">Used</option>
            </select>
          </div>

          <div className="col-lg-2">
            <label className="form-label small" style={{ color: muted }}>
              Maximum price
            </label>
            <select
              className="form-select"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              style={{
                background: "#080808",
                border: "1px solid #383838",
                color: "white",
                minHeight: 46,
              }}
            >
              <option value={10000}>KES 10,000</option>
              <option value={20000}>KES 20,000</option>
              <option value={30000}>KES 30,000</option>
              <option value={50000}>KES 50,000</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-1">Explore Car Parts</h5>
          <small style={{ color: muted }}>
            {filteredParts.length} products found
          </small>
        </div>
      </div>

      <div className="row g-4">
        {filteredParts.map((part) => {
          const cartItem = cart.find((item) => item.part.id === part.id);

          return (
            <div className="col-xl-3 col-lg-4 col-md-6 part-card" key={part.id}>
              <div
                className="h-100 overflow-hidden rounded-4"
                style={{
                  background: "#171717",
                  border: "1px solid #303030",
                  transition: "all .25s ease",
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.transform = "translateY(-5px)";
                  event.currentTarget.style.borderColor = gold;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.transform = "translateY(0)";
                  event.currentTarget.style.borderColor = "#303030";
                }}
              >
                <div className="position-relative">
                  <img
                    src={part.image}
                    alt={part.name}
                    className="w-100"
                    style={{
                      height: 190,
                      objectFit: "cover",
                    }}
                  />

                  <span
                    className="badge position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill"
                    style={{
                      background: part.condition === "New" ? "#198754" : "#555",
                    }}
                  >
                    {part.condition}
                  </span>

                  <span
                    className="badge position-absolute top-0 end-0 m-3 px-3 py-2 rounded-pill"
                    style={{
                      background: "rgba(0,0,0,.8)",
                      color: gold,
                    }}
                  >
                    {part.category}
                  </span>
                </div>

                <div className="p-3">
                  <div
                    className="small mb-1"
                    style={{ color: gold, letterSpacing: 0.5 }}
                  >
                    {part.brand}
                  </div>

                  <h6 className="fw-bold mb-2">{part.name}</h6>

                  <div
                    className="small mb-2"
                    style={{ color: muted, minHeight: 38 }}
                  >
                    Fits: {part.compatibleWith.join(", ")}
                  </div>

                  <div
                    className="small d-flex align-items-center gap-1 mb-3"
                    style={{ color: muted }}
                  >
                    <MapPin size={14} color={gold} />
                    {part.location}
                  </div>

                  <div
                    className="d-flex justify-content-between align-items-center pt-3"
                    style={{ borderTop: "1px solid #303030" }}
                  >
                    <div>
                      <div
                        className="fw-bold"
                        style={{ color: gold, fontSize: 17 }}
                      >
                        {formatPrice(part.price)}
                      </div>
                      <small style={{ color: muted }}>
                        {part.inStock} in stock
                      </small>
                    </div>

                    <button
                      className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
                      onClick={() => addToCart(part)}
                      disabled={
                        part.inStock === 0 ||
                        (cartItem?.quantity ?? 0) >= part.inStock
                      }
                      style={{
                        background: cartItem ? "#343434" : gold,
                        color: cartItem ? gold : "#111",
                        border: "none",
                        borderRadius: 9,
                      }}
                    >
                      <Plus size={15} />
                      {cartItem ? `Added (${cartItem.quantity})` : "Add"}
                    </button>
                  </div>

                  <button
                    className="btn btn-link w-100 mt-2 text-decoration-none small"
                    onClick={() => setSelectedPart(part)}
                    style={{ color: muted }}
                  >
                    <Eye size={15} className="me-1" />
                    View Product Details
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredParts.length === 0 && (
        <div
          className="text-center rounded-4 p-5 mt-3"
          style={{ background: "#171717", border: "1px solid #303030" }}
        >
          <Package size={45} color={gold} className="mb-3" />
          <h5 className="fw-bold">No matching parts found</h5>
          <p style={{ color: muted }}>
            Try another search term or adjust your filters.
          </p>
          <button
            className="btn btn-sm"
            onClick={() => {
              setSearch("");
              setCategory("All Categories");
              setCondition("All");
              setMaxPrice(50000);
            }}
            style={{ background: gold, color: "#111" }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Product details modal */}
      {selectedPart && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,.82)",
            backdropFilter: "blur(8px)",
            zIndex: 2000,
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPart(null);
            }
          }}
        >
          <div
            className="rounded-4 overflow-hidden w-100"
            style={{
              maxWidth: 700,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid #594923",
              boxShadow: "0 20px 80px rgba(0,0,0,.55)",
            }}
          >
            <div className="position-relative">
              <img
                src={selectedPart.image}
                alt={selectedPart.name}
                className="w-100"
                style={{ height: 260, objectFit: "cover" }}
              />
              <button
                className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-3"
                onClick={() => setSelectedPart(null)}
                aria-label="Close product details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              <div className="small fw-semibold mb-2" style={{ color: gold }}>
                {selectedPart.brand} · {selectedPart.category}
              </div>

              <h4 className="fw-bold">{selectedPart.name}</h4>

              <h4 className="fw-bold my-3" style={{ color: gold }}>
                {formatPrice(selectedPart.price)}
              </h4>

              <p style={{ color: muted, lineHeight: 1.7 }}>
                {selectedPart.description}
              </p>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <small style={{ color: muted }}>Compatible vehicles</small>
                  <div className="fw-semibold">
                    {selectedPart.compatibleWith.join(", ")}
                  </div>
                </div>
                <div className="col-sm-6">
                  <small style={{ color: muted }}>Condition</small>
                  <div className="fw-semibold">{selectedPart.condition}</div>
                </div>
                <div className="col-sm-6">
                  <small style={{ color: muted }}>Seller</small>
                  <div className="fw-semibold">{selectedPart.seller}</div>
                </div>
                <div className="col-sm-6">
                  <small style={{ color: muted }}>Location</small>
                  <div className="fw-semibold">{selectedPart.location}</div>
                </div>
              </div>

              <button
                className="btn w-100 fw-bold py-3"
                onClick={() => {
                  addToCart(selectedPart);
                  setSelectedPart(null);
                }}
                style={{
                  background: gold,
                  color: "#111",
                  border: "none",
                  borderRadius: 11,
                }}
              >
                <ShoppingCart size={18} className="me-2" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping cart modal */}
      {showCart && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
          style={{
            background: "rgba(0,0,0,.82)",
            backdropFilter: "blur(8px)",
            zIndex: 2100,
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeCart();
          }}
        >
          <div
            className="rounded-4 p-3 p-md-4 w-100"
            style={{
              maxWidth: 600,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#171717",
              border: "1px solid #594923",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <div
                  className="small fw-semibold mb-1"
                  style={{ color: gold, letterSpacing: 1 }}
                >
                  CARZ MARKETPLACE
                </div>
                <h5 className="fw-bold mb-0">Your Shopping Cart</h5>
              </div>

              <button
                className="btn btn-dark rounded-circle"
                onClick={closeCart}
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>

            {orderSuccess ? (
              <div className="text-center py-5">
                <CheckCircle2 size={60} color="#38B26C" className="mb-3" />
                <h4 className="fw-bold">Order Submitted!</h4>
                <p style={{ color: muted }}>
                  Your demo order has been submitted successfully.
                </p>
                <button
                  className="btn px-4 py-2 fw-semibold"
                  onClick={closeCart}
                  style={{ background: gold, color: "#111" }}
                >
                  Continue Shopping
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="text-center py-5">
                <ShoppingBag size={55} color={gold} className="mb-3" />
                <h5 className="fw-bold">Your cart is empty</h5>
                <p style={{ color: muted }}>
                  Explore the marketplace and add parts you need.
                </p>
                <button
                  className="btn px-4"
                  onClick={closeCart}
                  style={{ background: gold, color: "#111" }}
                >
                  Browse Parts
                </button>
              </div>
            ) : (
              <>
                {cart.map((item) => (
                  <div
                    key={item.part.id}
                    className="d-flex gap-3 align-items-center py-3"
                    style={{ borderBottom: "1px solid #333" }}
                  >
                    <img
                      src={item.part.image}
                      alt={item.part.name}
                      style={{
                        width: 85,
                        height: 75,
                        objectFit: "cover",
                        borderRadius: 10,
                      }}
                    />

                    <div className="flex-grow-1">
                      <div className="fw-semibold">{item.part.name}</div>
                      <div className="small" style={{ color: gold }}>
                        {formatPrice(item.part.price)}
                      </div>

                      <div className="d-flex align-items-center gap-2 mt-2">
                        <button
                          className="btn btn-sm btn-dark"
                          onClick={() => updateQuantity(item.part.id, -1)}
                        >
                          <Minus size={13} />
                        </button>

                        <span className="small">{item.quantity}</span>

                        <button
                          className="btn btn-sm btn-dark"
                          disabled={item.quantity >= item.part.inStock}
                          onClick={() => updateQuantity(item.part.id, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="text-end">
                      <div className="fw-bold" style={{ color: gold }}>
                        {formatPrice(item.part.price * item.quantity)}
                      </div>
                      <button
                        className="btn btn-sm mt-2"
                        onClick={() => removeFromCart(item.part.id)}
                        style={{ color: "#DC6464" }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                <div
                  className="d-flex justify-content-between align-items-center mt-4 p-3 rounded-3"
                  style={{ background: "#242424" }}
                >
                  <span style={{ color: muted }}>Cart total</span>
                  <h5 className="fw-bold mb-0" style={{ color: gold }}>
                    {formatPrice(cartTotal)}
                  </h5>
                </div>

                <button
                  className="btn w-100 fw-bold py-3 mt-3"
                  onClick={submitOrder}
                  style={{
                    background: gold,
                    color: "#111",
                    border: "none",
                    borderRadius: 11,
                  }}
                >
                  Proceed with Order
                </button>

                <small
                  className="d-block text-center mt-3"
                  style={{ color: muted }}
                >
                  Demo checkout — payment and seller fulfilment are not yet
                  connected.
                </small>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CarParts;
