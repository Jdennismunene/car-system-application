import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Wallet,
  TrendingUp,
  CarFront,
  Clock3,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Banknote,
  X,
  Send,
  Receipt,
  Building2,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type PaymentStatus = "Paid" | "Pending" | "Processing";
type EarningsRange = "7D" | "30D" | "90D" | "1Y";

interface EarningTransaction {
  id: number;
  reference: string;
  passenger: string;
  route: string;
  date: string;
  timestamp: number;
  grossFare: number;
  platformFee: number;
  netEarning: number;
  paymentMethod: string;
  status: PaymentStatus;
}

interface PayoutRecord {
  id: number;
  reference: string;
  amount: number;
  method: string;
  date: string;
  status: "Completed" | "Processing";
}

const initialTransactions: EarningTransaction[] = [
  {
    id: 1,
    reference: "CRZ-TR-3012",
    passenger: "James Mwangi",
    route: "Kutus → Kerugoya",
    date: "Today, 10:30 AM",
    timestamp: Date.now() - 1000 * 60 * 30,
    grossFare: 850,
    platformFee: 85,
    netEarning: 765,
    paymentMethod: "M-Pesa",
    status: "Paid",
  },
  {
    id: 2,
    reference: "CRZ-TR-3011",
    passenger: "Grace Achieng",
    route: "Kutus → Sagana",
    date: "Today, 9:00 AM",
    timestamp: Date.now() - 1000 * 60 * 120,
    grossFare: 1000,
    platformFee: 100,
    netEarning: 900,
    paymentMethod: "Cash",
    status: "Paid",
  },
  {
    id: 3,
    reference: "CRZ-TR-3010",
    passenger: "Brian Otieno",
    route: "Kerugoya → Kutus",
    date: "Yesterday, 4:00 PM",
    timestamp: Date.now() - 1000 * 60 * 60 * 28,
    grossFare: 800,
    platformFee: 80,
    netEarning: 720,
    paymentMethod: "M-Pesa",
    status: "Pending",
  },
  {
    id: 4,
    reference: "CRZ-TR-3009",
    passenger: "Mary Njeri",
    route: "Kagumo → Kirinyaga University",
    date: "Yesterday, 7:30 AM",
    timestamp: Date.now() - 1000 * 60 * 60 * 34,
    grossFare: 700,
    platformFee: 70,
    netEarning: 630,
    paymentMethod: "Cash",
    status: "Paid",
  },
  {
    id: 5,
    reference: "CRZ-TR-3008",
    passenger: "Peter Kamau",
    route: "Kerugoya → Kagumo",
    date: "Dec 10, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 60,
    grossFare: 650,
    platformFee: 65,
    netEarning: 585,
    paymentMethod: "M-Pesa",
    status: "Processing",
  },
  {
    id: 6,
    reference: "CRZ-TR-3007",
    passenger: "Mary Wanjiku",
    route: "Kirinyaga University → Sagana",
    date: "Dec 10, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 68,
    grossFare: 1200,
    platformFee: 120,
    netEarning: 1080,
    paymentMethod: "Cash",
    status: "Paid",
  },
  {
    id: 7,
    reference: "CRZ-TR-3006",
    passenger: "James Kariuki",
    route: "Kutus → Kerugoya",
    date: "Dec 9, 2026",
    timestamp: Date.now() - 1000 * 60 * 60 * 90,
    grossFare: 950,
    platformFee: 95,
    netEarning: 855,
    paymentMethod: "M-Pesa",
    status: "Paid",
  },
];

const chartData: Record<EarningsRange, { label: string; amount: number }[]> = {
  "7D": [
    { label: "Mon", amount: 3200 },
    { label: "Tue", amount: 4800 },
    { label: "Wed", amount: 2700 },
    { label: "Thu", amount: 5900 },
    { label: "Fri", amount: 4200 },
    { label: "Sat", amount: 7200 },
    { label: "Sun", amount: 5100 },
  ],
  "30D": [
    { label: "Week 1", amount: 12500 },
    { label: "Week 2", amount: 16800 },
    { label: "Week 3", amount: 14300 },
    { label: "Week 4", amount: 19400 },
  ],
  "90D": [
    { label: "Oct", amount: 48500 },
    { label: "Nov", amount: 52700 },
    { label: "Dec", amount: 68300 },
  ],
  "1Y": [
    { label: "Jan", amount: 28000 },
    { label: "Feb", amount: 31500 },
    { label: "Mar", amount: 34700 },
    { label: "Apr", amount: 32000 },
    { label: "May", amount: 38900 },
    { label: "Jun", amount: 42500 },
    { label: "Jul", amount: 39800 },
    { label: "Aug", amount: 45500 },
    { label: "Sep", amount: 47200 },
    { label: "Oct", amount: 48500 },
    { label: "Nov", amount: 52700 },
    { label: "Dec", amount: 68300 },
  ],
};

const initialPayouts: PayoutRecord[] = [
  {
    id: 1,
    reference: "PAY-CRZ-1008",
    amount: 12500,
    method: "M-Pesa",
    date: "Dec 10, 2026",
    status: "Completed",
  },
  {
    id: 2,
    reference: "PAY-CRZ-1007",
    amount: 8200,
    method: "Bank Transfer",
    date: "Dec 6, 2026",
    status: "Completed",
  },
  {
    id: 3,
    reference: "PAY-CRZ-1006",
    amount: 5600,
    method: "M-Pesa",
    date: "Dec 2, 2026",
    status: "Processing",
  },
];

function formatKES(amount: number) {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

function DriverEarnings() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [transactions] = useState<EarningTransaction[]>(initialTransactions);
  const [payouts, setPayouts] = useState<PayoutRecord[]>(initialPayouts);

  const [range, setRange] = useState<EarningsRange>("30D");
  const [activeFilter, setActiveFilter] = useState<"All" | PaymentStatus>(
    "All",
  );
  const [search, setSearch] = useState("");
  const [availableBalance, setAvailableBalance] = useState(18500);

  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("M-Pesa");
  const [payoutError, setPayoutError] = useState("");
  const [payoutNotice, setPayoutNotice] = useState("");
  const [selectedTransaction, setSelectedTransaction] =
    useState<EarningTransaction | null>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-earnings-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-earnings-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".driver-earnings-panel", {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const paidEarnings = transactions
    .filter((item) => item.status === "Paid")
    .reduce((total, item) => total + item.netEarning, 0);

  const pendingEarnings = transactions
    .filter((item) => item.status === "Pending" || item.status === "Processing")
    .reduce((total, item) => total + item.netEarning, 0);

  const totalGross = transactions.reduce(
    (total, item) => total + item.grossFare,
    0,
  );

  const totalFees = transactions.reduce(
    (total, item) => total + item.platformFee,
    0,
  );

  const completedTrips = transactions.filter(
    (item) => item.status === "Paid",
  ).length;

  const averageEarning = completedTrips ? paidEarnings / completedTrips : 0;

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions
      .filter((item) => {
        const matchesSearch =
          !query ||
          item.passenger.toLowerCase().includes(query) ||
          item.reference.toLowerCase().includes(query) ||
          item.route.toLowerCase().includes(query) ||
          item.paymentMethod.toLowerCase().includes(query);

        const matchesStatus =
          activeFilter === "All" || item.status === activeFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, search, activeFilter]);

  const currentChart = chartData[range];

  const chartTotal = currentChart.reduce(
    (total, item) => total + item.amount,
    0,
  );

  const chartMaximum = Math.max(...currentChart.map((item) => item.amount), 1);

  const handlePayoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(payoutAmount);

    if (!payoutAmount || !Number.isFinite(amount) || amount <= 0) {
      setPayoutError("Enter a valid payout amount.");
      return;
    }

    if (amount < 500) {
      setPayoutError("The minimum payout request is KES 500.");
      return;
    }

    if (amount > availableBalance) {
      setPayoutError("The requested amount exceeds your available balance.");
      return;
    }

    const newPayout: PayoutRecord = {
      id: Date.now(),
      reference: `PAY-CRZ-${Date.now().toString().slice(-5)}`,
      amount,
      method: payoutMethod,
      date: new Date().toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      status: "Processing",
    };

    setPayouts((current) => [newPayout, ...current]);
    setAvailableBalance((current) => current - amount);
    setPayoutNotice(
      `Your demo payout request for ${formatKES(amount)} has been recorded.`,
    );
    setPayoutAmount("");
    setPayoutError("");
    setShowPayoutModal(false);
  };

  const downloadStatement = () => {
    const rows = [
      [
        "Trip Reference",
        "Passenger",
        "Route",
        "Date",
        "Gross Fare",
        "Platform Fee",
        "Net Earning",
        "Payment Method",
        "Status",
      ],
      ...filteredTransactions.map((item) => [
        item.reference,
        item.passenger,
        item.route,
        item.date,
        item.grossFare.toString(),
        item.platformFee.toString(),
        item.netEarning.toString(),
        item.paymentMethod,
        item.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "carz-driver-earnings.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const filters: {
    label: "All" | PaymentStatus;
    count: number;
  }[] = [
    { label: "All", count: transactions.length },
    {
      label: "Paid",
      count: transactions.filter((item) => item.status === "Paid").length,
    },
    {
      label: "Pending",
      count: transactions.filter((item) => item.status === "Pending").length,
    },
    {
      label: "Processing",
      count: transactions.filter((item) => item.status === "Processing").length,
    },
  ];

  const stats = [
    {
      label: "Paid Earnings",
      value: formatKES(paidEarnings),
      description: "Net earnings from paid trips",
      Icon: Wallet,
      color: "#75D6A0",
    },
    {
      label: "Pending Earnings",
      value: formatKES(pendingEarnings),
      description: "Awaiting payment settlement",
      Icon: Clock3,
      color: lightGold,
    },
    {
      label: "Completed Trips",
      value: completedTrips.toString(),
      description: "Trips marked as paid",
      Icon: CarFront,
      color: "#75B9FF",
    },
    {
      label: "Average per Paid Trip",
      value: formatKES(averageEarning),
      description: "Average net trip earnings",
      Icon: TrendingUp,
      color: "#C58BE8",
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const statusStyle: Record<
    PaymentStatus,
    { color: string; background: string; border: string }
  > = {
    Paid: {
      color: "#75D6A0",
      background: "rgba(75,200,130,0.12)",
      border: "rgba(75,200,130,0.25)",
    },
    Pending: {
      color: lightGold,
      background: "rgba(214,174,85,0.12)",
      border: "rgba(214,174,85,0.25)",
    },
    Processing: {
      color: "#75B9FF",
      background: "rgba(75,155,255,0.12)",
      border: "rgba(75,155,255,0.25)",
    },
  };

  return (
    <div ref={pageRef} className="driver-earnings-page text-white">
      {/* Header */}
      <div className="driver-earnings-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / EARNINGS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">My Earnings</h2>
            <p className="mb-0" style={{ color: muted }}>
              Monitor your ride income, payouts and payment history.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadStatement}
            className="btn d-flex align-items-center gap-2"
            style={{
              background: "#292929",
              border: "1px solid #414141",
              color: "#ddd",
              borderRadius: "9px",
            }}
          >
            <Download size={16} />
            Download Statement
          </button>
        </div>
      </div>

      {/* Payout notice */}
      {payoutNotice && (
        <div
          className="d-flex align-items-start justify-content-between gap-3 p-3 mb-4"
          style={{
            background: "rgba(75,200,130,0.07)",
            border: "1px solid rgba(75,200,130,0.22)",
            borderRadius: "10px",
          }}
        >
          <div className="d-flex align-items-start gap-2">
            <CheckCircle2
              size={18}
              color="#75D6A0"
              className="flex-shrink-0 mt-1"
            />
            <small style={{ color: "#75D6A0" }}>{payoutNotice}</small>
          </div>

          <button
            type="button"
            className="btn btn-sm p-0"
            onClick={() => setPayoutNotice("")}
            style={{ color: "#75D6A0" }}
            aria-label="Dismiss payout message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Balance card */}
      <section
        className="driver-earnings-panel p-3 p-lg-4 mb-4"
        style={{
          ...panelStyle,
          background:
            "radial-gradient(circle at 85% 15%, rgba(214,174,85,0.18), transparent 38%), linear-gradient(135deg, #1E1B14, #111111 70%)",
          border: "1px solid rgba(214,174,85,0.28)",
        }}
      >
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-7">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "11px",
                  background: "rgba(214,174,85,0.15)",
                  color: lightGold,
                }}
              >
                <Wallet size={21} />
              </div>
              <span className="small fw-semibold" style={{ color: "#ccc" }}>
                Available Balance
              </span>
            </div>

            <h2
              className="fw-bold mb-2"
              style={{
                color: lightGold,
                fontSize: "clamp(1.8rem, 4vw, 2.5rem)",
              }}
            >
              {formatKES(availableBalance)}
            </h2>

            <p className="small mb-0" style={{ color: muted }}>
              Sample balance available for payout requests.
            </p>
          </div>

          <div className="col-12 col-lg-5">
            <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                onClick={() => {
                  setPayoutError("");
                  setShowPayoutModal(true);
                }}
                disabled={availableBalance < 500}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "9px",
                  padding: "11px 18px",
                  opacity: availableBalance < 500 ? 0.5 : 1,
                }}
              >
                <Send size={16} />
                Request Payout
              </button>

              <div
                className="d-flex align-items-center gap-2 px-3 py-2"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "9px",
                }}
              >
                <Clock3 size={15} color={lightGold} />
                <small style={{ color: "#ccc" }}>Demo payout flow</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Earnings statistics */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.Icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="driver-earnings-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 41,
                      height: 41,
                      borderRadius: "11px",
                      background: `${stat.color}18`,
                      color: stat.color,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                <h4
                  className="fw-bold mb-2"
                  style={{
                    fontSize: stat.value.length > 12 ? "1.15rem" : "1.65rem",
                  }}
                >
                  {stat.value}
                </h4>

                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Earnings chart */}
      <section
        className="driver-earnings-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Earnings Performance</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Track your income over different reporting periods.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {[
              { label: "7 Days", value: "7D" as const },
              { label: "30 Days", value: "30D" as const },
              { label: "90 Days", value: "90D" as const },
              { label: "1 Year", value: "1Y" as const },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRange(option.value)}
                className="btn btn-sm"
                style={{
                  background:
                    range === option.value
                      ? `linear-gradient(135deg, ${lightGold}, ${gold})`
                      : "#292929",
                  border:
                    range === option.value
                      ? `1px solid ${gold}`
                      : "1px solid #3a3a3a",
                  color: range === option.value ? "#111" : "#ccc",
                  fontWeight: 700,
                  borderRadius: "8px",
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
          <div>
            <small style={{ color: muted }}>Selected period earnings</small>
            <h4 className="fw-bold mb-0 mt-1" style={{ color: lightGold }}>
              {formatKES(chartTotal)}
            </h4>
          </div>

          <small style={{ color: muted }}>Illustrative earnings chart</small>
        </div>

        <div
          className="d-flex align-items-end justify-content-between gap-2 pt-3"
          style={{
            minHeight: "220px",
            borderBottom: "1px solid #383838",
            backgroundImage:
              "linear-gradient(to bottom, transparent 24%, #2a2a2a 25%, transparent 25.5%, transparent 49%, #2a2a2a 50%, transparent 50.5%, transparent 74%, #2a2a2a 75%, transparent 75.5%)",
          }}
        >
          {currentChart.map((item) => {
            const height = Math.max(7, (item.amount / chartMaximum) * 155);

            return (
              <div
                key={item.label}
                className="d-flex flex-column align-items-center justify-content-end flex-grow-1 h-100"
                style={{ minWidth: 0 }}
              >
                <small
                  className="mb-2 text-center"
                  style={{
                    color: "#bbb",
                    fontSize: "0.66rem",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatKES(item.amount).replace("KES ", "")}
                </small>

                <div
                  title={`${item.label}: ${formatKES(item.amount)}`}
                  style={{
                    width: "min(100%, 45px)",
                    height: `${height}px`,
                    background: "linear-gradient(180deg, #F2D58A, #A87924)",
                    borderRadius: "7px 7px 0 0",
                    boxShadow: "0 0 15px rgba(214,174,85,0.08)",
                    transition: "height 0.25s ease",
                  }}
                />

                <small
                  className="mt-2 mb-2 text-center"
                  style={{
                    color: muted,
                    fontSize: "0.7rem",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.label}
                </small>
              </div>
            );
          })}
        </div>
      </section>

      {/* Earnings breakdown and payout history */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-6">
          <section
            className="driver-earnings-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-4">
              <Receipt color={gold} size={21} />
              <div>
                <h5 className="fw-bold mb-1">Earnings Breakdown</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Gross fares, platform fees and net earnings.
                </p>
              </div>
            </div>

            {[
              {
                label: "Gross Trip Fares",
                amount: totalGross,
                color: "#75B9FF",
                Icon: Banknote,
              },
              {
                label: "Platform Fees",
                amount: totalFees,
                color: "#E58C8C",
                Icon: ArrowDownRight,
              },
              {
                label: "Net Earnings",
                amount: totalGross - totalFees,
                color: "#75D6A0",
                Icon: ArrowUpRight,
              },
            ].map((item) => {
              const Icon = item.Icon;

              return (
                <div
                  key={item.label}
                  className="d-flex align-items-center justify-content-between gap-3 py-3"
                  style={{ borderBottom: "1px solid #303030" }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center"
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: "10px",
                        color: item.color,
                        background: `${item.color}18`,
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <span className="small fw-semibold">{item.label}</span>
                  </div>

                  <strong style={{ color: item.color }}>
                    {formatKES(item.amount)}
                  </strong>
                </div>
              );
            })}

            <small
              className="d-block mt-3"
              style={{ color: muted, lineHeight: 1.6 }}
            >
              Net earnings are calculated by subtracting the illustrative
              platform fee from the gross trip fare.
            </small>
          </section>
        </div>

        <div className="col-12 col-xl-6">
          <section
            className="driver-earnings-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Payout History</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Previous withdrawals and payout requests.
                </p>
              </div>
              <CreditCard color={gold} size={22} />
            </div>

            <div className="d-flex flex-column gap-3">
              {payouts.length > 0 ? (
                payouts.slice(0, 4).map((payout) => (
                  <div
                    key={payout.id}
                    className="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3"
                    style={{
                      background: "#151515",
                      border: "1px solid #303030",
                      borderRadius: "10px",
                    }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{
                          width: 39,
                          height: 39,
                          borderRadius: "10px",
                          background: "rgba(214,174,85,0.1)",
                          color: gold,
                        }}
                      >
                        <Building2 size={18} />
                      </div>

                      <div>
                        <div className="small fw-semibold">{payout.method}</div>
                        <small style={{ color: muted }}>
                          {payout.reference} · {payout.date}
                        </small>
                      </div>
                    </div>

                    <div className="text-end">
                      <strong className="small">
                        {formatKES(payout.amount)}
                      </strong>
                      <small
                        className="d-block"
                        style={{
                          color:
                            payout.status === "Completed"
                              ? "#75D6A0"
                              : lightGold,
                        }}
                      >
                        {payout.status}
                      </small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="small" style={{ color: muted }}>
                  No payout requests yet.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Transactions */}
      <section className="driver-earnings-panel p-3 p-lg-4" style={panelStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Trip Earnings History</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Review individual trip fares and payment settlements.
            </p>
          </div>
          <span className="small" style={{ color: muted }}>
            {filteredTransactions.length} transactions
          </span>
        </div>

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
                placeholder="Search passenger, trip reference or route..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{
                  background: "#202020",
                  border: "1px solid #383838",
                  color: "#fff",
                  boxShadow: "none",
                }}
              />
            </div>
          </div>
          <div className="col-12 col-lg-4">
            <div className="d-flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => setActiveFilter(filter.label)}
                  className="btn btn-sm"
                  style={{
                    background:
                      activeFilter === filter.label
                        ? "rgba(214,174,85,0.15)"
                        : "#252525",
                    border:
                      activeFilter === filter.label
                        ? `1px solid ${gold}`
                        : "1px solid #393939",
                    color: activeFilter === filter.label ? lightGold : "#bbb",
                    borderRadius: "8px",
                  }}
                >
                  {filter.label} ({filter.count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTransactions.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr style={{ borderBottom: "1px solid #383838" }}>
                  {[
                    "Trip Reference",
                    "Passenger & Route",
                    "Gross Fare",
                    "Platform Fee",
                    "Net Earning",
                    "Payment",
                    "Status",
                    "Details",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="small fw-semibold py-3"
                      style={{
                        color: muted,
                        background: "transparent",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => (
                  <tr
                    key={item.id}
                    style={{ borderBottom: "1px solid #292929" }}
                  >
                    <td
                      className="small fw-semibold py-3"
                      style={{
                        color: lightGold,
                        background: "transparent",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.reference}
                    </td>

                    <td
                      className="py-3"
                      style={{ background: "transparent", minWidth: 190 }}
                    >
                      <div className="small fw-semibold">{item.passenger}</div>
                      <small style={{ color: muted }}>{item.route}</small>
                    </td>

                    <td
                      className="small py-3"
                      style={{ color: "#ccc", background: "transparent" }}
                    >
                      {formatKES(item.grossFare)}
                    </td>

                    <td
                      className="small py-3"
                      style={{ color: "#E58C8C", background: "transparent" }}
                    >
                      -{formatKES(item.platformFee)}
                    </td>

                    <td
                      className="small fw-semibold py-3"
                      style={{
                        color: "#75D6A0",
                        background: "transparent",
                      }}
                    >
                      {formatKES(item.netEarning)}
                    </td>

                    <td
                      className="small py-3"
                      style={{ color: "#ccc", background: "transparent" }}
                    >
                      {item.paymentMethod}
                    </td>

                    <td className="py-3" style={{ background: "transparent" }}>
                      <span
                        className="badge"
                        style={{
                          color: statusStyle[item.status].color,
                          background: statusStyle[item.status].background,
                          border: `1px solid ${statusStyle[item.status].border}`,
                        }}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-3" style={{ background: "transparent" }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setSelectedTransaction(item)}
                        style={{
                          color: lightGold,
                          background: "#292929",
                          border: "1px solid #414141",
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-5">
            <Receipt size={38} color="#666" className="mb-3" />
            <h6 className="fw-bold mb-2">No transactions found</h6>
            <p className="small mb-0" style={{ color: muted }}>
              Try another search term or payment status.
            </p>
          </div>
        )}
      </section>

      {/* Transaction details modal */}
      {selectedTransaction && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 2100,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTransaction(null);
            }
          }}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "480px",
              background: "#171717",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
            }}
          >
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <small
                  className="fw-bold"
                  style={{ color: gold, letterSpacing: "1px" }}
                >
                  EARNING DETAILS
                </small>
                <h5 className="fw-bold mb-0 mt-1">
                  {selectedTransaction.reference}
                </h5>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedTransaction(null)}
                style={{ background: "#292929", color: "#ddd" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-3">
              <small style={{ color: muted }}>Passenger</small>
              <div className="fw-semibold">{selectedTransaction.passenger}</div>
            </div>

            <div className="mb-3">
              <small style={{ color: muted }}>Route</small>
              <div className="fw-semibold">{selectedTransaction.route}</div>
            </div>

            <div className="mb-3">
              <small style={{ color: muted }}>Trip Date</small>
              <div className="fw-semibold">{selectedTransaction.date}</div>
            </div>

            <div
              className="p-3 mb-3"
              style={{
                background: "#202020",
                borderRadius: "10px",
              }}
            >
              <div className="d-flex justify-content-between py-2">
                <small style={{ color: muted }}>Gross Fare</small>
                <strong>{formatKES(selectedTransaction.grossFare)}</strong>
              </div>

              <div className="d-flex justify-content-between py-2">
                <small style={{ color: muted }}>Platform Fee</small>
                <strong style={{ color: "#E58C8C" }}>
                  -{formatKES(selectedTransaction.platformFee)}
                </strong>
              </div>

              <div
                className="d-flex justify-content-between py-3 mt-2"
                style={{ borderTop: "1px solid #383838" }}
              >
                <strong>Net Earning</strong>
                <strong style={{ color: "#75D6A0" }}>
                  {formatKES(selectedTransaction.netEarning)}
                </strong>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
              <small style={{ color: muted }}>
                {selectedTransaction.paymentMethod}
              </small>

              <span
                className="badge"
                style={{
                  color: statusStyle[selectedTransaction.status].color,
                  background:
                    statusStyle[selectedTransaction.status].background,
                  border: `1px solid ${statusStyle[selectedTransaction.status].border}`,
                }}
              >
                {selectedTransaction.status}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Payout request modal */}
      {showPayoutModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 2200,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPayoutModal(false);
            }
          }}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "460px",
              background: "#191919",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
            }}
          >
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <small
                  className="fw-bold"
                  style={{ color: gold, letterSpacing: "1px" }}
                >
                  DRIVER PAYOUT
                </small>
                <h5 className="fw-bold mb-0 mt-1">Request Withdrawal</h5>
              </div>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowPayoutModal(false)}
                style={{ background: "#292929", color: "#ddd" }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="p-3 mb-4"
              style={{
                background: "rgba(214,174,85,0.08)",
                border: "1px solid rgba(214,174,85,0.2)",
                borderRadius: "10px",
              }}
            >
              <small style={{ color: muted }}>Available balance</small>
              <h4 className="fw-bold mb-0 mt-1" style={{ color: lightGold }}>
                {formatKES(availableBalance)}
              </h4>
            </div>

            <form onSubmit={handlePayoutSubmit}>
              <div className="mb-3">
                <label
                  className="form-label small fw-semibold"
                  htmlFor="payout-amount"
                  style={{ color: "#ddd" }}
                >
                  Payout Amount (KES)
                </label>

                <input
                  id="payout-amount"
                  type="number"
                  min="500"
                  max={availableBalance}
                  step="1"
                  required
                  className="form-control"
                  placeholder="Enter amount"
                  value={payoutAmount}
                  onChange={(event) => {
                    setPayoutAmount(event.target.value);
                    setPayoutError("");
                  }}
                  style={{
                    background: "#202020",
                    border: "1px solid #383838",
                    color: "#fff",
                    boxShadow: "none",
                  }}
                />
                <small style={{ color: muted }}>Minimum payout: KES 500</small>
              </div>

              <div className="mb-3">
                <label
                  className="form-label small fw-semibold"
                  htmlFor="payout-method"
                  style={{ color: "#ddd" }}
                >
                  Payout Method
                </label>

                <select
                  id="payout-method"
                  className="form-select"
                  value={payoutMethod}
                  onChange={(event) => setPayoutMethod(event.target.value)}
                  style={{
                    background: "#202020",
                    border: "1px solid #383838",
                    color: "#fff",
                    boxShadow: "none",
                  }}
                >
                  <option value="M-Pesa">M-Pesa</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              {payoutError && (
                <div className="small mb-3" style={{ color: "#E58C8C" }}>
                  <AlertCircle size={14} className="me-1" />
                  {payoutError}
                </div>
              )}

              <button
                type="submit"
                className="btn w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold py-2"
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "9px",
                }}
              >
                <Send size={16} />
                Confirm Payout Request
              </button>
            </form>

            <small
              className="d-block text-center mt-3"
              style={{ color: muted, lineHeight: 1.5 }}
            >
              Demo only: no actual money transfer will take place.
            </small>
          </div>
        </div>
      )}

      {/* Demo notice */}
      <div
        className="d-flex align-items-start gap-2 mt-4 p-3"
        style={{
          background: "rgba(214,174,85,0.06)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: "10px",
        }}
      >
        <AlertCircle size={17} color={gold} className="flex-shrink-0 mt-1" />
        <small style={{ color: muted, lineHeight: 1.6 }}>
          Earnings, payment records and balances are sample data. Payout
          requests are simulated in the frontend only. Actual payment
          reconciliation, driver commissions, M-Pesa and bank transfers will be
          integrated securely through the backend.
        </small>
      </div>
    </div>
  );
}

export default DriverEarnings;
