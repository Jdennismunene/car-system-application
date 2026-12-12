import { useEffect, useMemo, useRef, useState } from "react";
import {
  DollarSign,
  CarFront,
  MessageCircle,
  Target,
  TrendingUp,
  BarChart3,
  Clock3,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type RangeKey = "7D" | "30D" | "90D" | "1Y";
type ChartMetric = "revenue" | "sales";

interface DataPoint {
  label: string;
  revenue: number;
  sales: number;
  inquiries: number;
}

const reportData: Record<RangeKey, DataPoint[]> = {
  "7D": [
    { label: "Mon", revenue: 450000, sales: 1, inquiries: 8 },
    { label: "Tue", revenue: 620000, sales: 2, inquiries: 11 },
    { label: "Wed", revenue: 300000, sales: 1, inquiries: 7 },
    { label: "Thu", revenue: 850000, sales: 2, inquiries: 15 },
    { label: "Fri", revenue: 700000, sales: 1, inquiries: 12 },
    { label: "Sat", revenue: 1100000, sales: 3, inquiries: 19 },
    { label: "Sun", revenue: 950000, sales: 2, inquiries: 14 },
  ],
  "30D": [
    { label: "Week 1", revenue: 2800000, sales: 5, inquiries: 28 },
    { label: "Week 2", revenue: 3600000, sales: 7, inquiries: 35 },
    { label: "Week 3", revenue: 4100000, sales: 8, inquiries: 42 },
    { label: "Week 4", revenue: 5200000, sales: 10, inquiries: 51 },
  ],
  "90D": [
    { label: "Oct", revenue: 8200000, sales: 16, inquiries: 120 },
    { label: "Nov", revenue: 10400000, sales: 21, inquiries: 145 },
    { label: "Dec", revenue: 15700000, sales: 27, inquiries: 180 },
  ],
  "1Y": [
    { label: "Jan", revenue: 5200000, sales: 10, inquiries: 75 },
    { label: "Feb", revenue: 5800000, sales: 12, inquiries: 84 },
    { label: "Mar", revenue: 6100000, sales: 13, inquiries: 91 },
    { label: "Apr", revenue: 6800000, sales: 14, inquiries: 102 },
    { label: "May", revenue: 7200000, sales: 15, inquiries: 110 },
    { label: "Jun", revenue: 8100000, sales: 17, inquiries: 124 },
    { label: "Jul", revenue: 7800000, sales: 16, inquiries: 118 },
    { label: "Aug", revenue: 8900000, sales: 19, inquiries: 137 },
    { label: "Sep", revenue: 9300000, sales: 20, inquiries: 145 },
    { label: "Oct", revenue: 10200000, sales: 22, inquiries: 153 },
    { label: "Nov", revenue: 11400000, sales: 24, inquiries: 166 },
    { label: "Dec", revenue: 15700000, sales: 27, inquiries: 180 },
  ],
};

const topVehicles = [
  {
    name: "Toyota Land Cruiser Prado",
    category: "SUV",
    sold: 8,
    revenue: 68000000,
    share: 92,
    color: "#D6AE55",
  },
  {
    name: "BMW X5 xDrive40i",
    category: "Luxury SUV",
    sold: 6,
    revenue: 58800000,
    share: 78,
    color: "#75B9FF",
  },
  {
    name: "Mercedes-Benz C200",
    category: "Sedan",
    sold: 5,
    revenue: 21000000,
    share: 64,
    color: "#75D6A0",
  },
  {
    name: "Mazda CX-5",
    category: "SUV",
    sold: 4,
    revenue: 11400000,
    share: 48,
    color: "#C58BE8",
  },
];

const recentActivities = [
  {
    title: "Vehicle sale completed",
    description: "Toyota Prado TX was marked as sold.",
    time: "Today, 11:20 AM",
    icon: CheckCircle2,
    color: "#75D6A0",
  },
  {
    title: "New customer inquiry",
    description: "A customer sent an inquiry about the BMW X5.",
    time: "Today, 10:42 AM",
    icon: MessageCircle,
    color: "#75B9FF",
  },
  {
    title: "Listing awaiting approval",
    description: "Mercedes-Benz C200 was submitted for review.",
    time: "Yesterday, 4:15 PM",
    icon: Clock3,
    color: lightGold,
  },
  {
    title: "Listing needs attention",
    description: "One vehicle listing was returned for review.",
    time: "Yesterday, 1:08 PM",
    icon: AlertCircle,
    color: "#E58C8C",
  },
];

function formatKES(value: number) {
  return `KES ${value.toLocaleString("en-KE")}`;
}

function formatCompact(value: number) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }

  return Math.round(value).toString();
}

function DealerAnalytics() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [range, setRange] = useState<RangeKey>("30D");
  const [metric, setMetric] = useState<ChartMetric>("revenue");

  const chartData = reportData[range];

  const totals = useMemo(() => {
    const revenue = chartData.reduce(
      (total, point) => total + point.revenue,
      0,
    );
    const sales = chartData.reduce((total, point) => total + point.sales, 0);
    const inquiries = chartData.reduce(
      (total, point) => total + point.inquiries,
      0,
    );

    return {
      revenue,
      sales,
      inquiries,
      conversion: inquiries ? (sales / inquiries) * 100 : 0,
    };
  }, [chartData]);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-analytics-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-analytics-stat", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".dealer-analytics-panel", {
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

  const chartWidth = 760;
  const chartHeight = 260;
  const chartPadding = 28;

  const chartValues = chartData.map((point) => point[metric]);
  const chartMax = Math.max(...chartValues, 1) * 1.15;

  const chartPoints = chartData.map((point, index) => {
    const x =
      chartData.length === 1
        ? chartWidth / 2
        : chartPadding +
          (index / (chartData.length - 1)) * (chartWidth - chartPadding * 2);

    const y =
      chartHeight -
      chartPadding -
      (point[metric] / chartMax) * (chartHeight - chartPadding * 2);

    return { x, y };
  });

  const linePath = chartPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const firstPoint = chartPoints[0];
  const lastPoint = chartPoints[chartPoints.length - 1];

  const areaPath = `${linePath} L ${lastPoint.x} ${
    chartHeight - chartPadding
  } L ${firstPoint.x} ${chartHeight - chartPadding} Z`;

  const yTicks = Array.from({ length: 5 }, (_, index) => {
    const value = chartMax * (1 - index / 4);
    const y = chartPadding + (index / 4) * (chartHeight - chartPadding * 2);

    return { value, y };
  });

  const statCards = [
    {
      label: "Total Revenue",
      value: formatKES(totals.revenue),
      change: "+12.8%",
      positive: true,
      description: "Revenue generated",
      icon: DollarSign,
      color: gold,
    },
    {
      label: "Vehicles Sold",
      value: totals.sales.toString(),
      change: "+8.4%",
      positive: true,
      description: "Completed vehicle sales",
      icon: CarFront,
      color: "#75D6A0",
    },
    {
      label: "Customer Inquiries",
      value: totals.inquiries.toLocaleString(),
      change: "+18.2%",
      positive: true,
      description: "Customer interest received",
      icon: MessageCircle,
      color: "#75B9FF",
    },
    {
      label: "Conversion Rate",
      value: `${totals.conversion.toFixed(1)}%`,
      change: "+4.6%",
      positive: true,
      description: "Inquiries converted to sales",
      icon: Target,
      color: "#C58BE8",
    },
  ];

  const panelStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const rangeOptions: { label: string; value: RangeKey }[] = [
    { label: "7 Days", value: "7D" },
    { label: "30 Days", value: "30D" },
    { label: "90 Days", value: "90D" },
    { label: "1 Year", value: "1Y" },
  ];

  return (
    <div ref={pageRef} className="dealer-analytics-page text-white">
      {/* Header */}
      <div className="dealer-analytics-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / SALES ANALYTICS
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Sales Analytics</h2>
            <p className="mb-0" style={{ color: muted }}>
              Track revenue, sales performance and customer activity.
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
            <CalendarDays size={17} />
            <span className="small fw-semibold">Reporting Period: {range}</span>
          </div>
        </div>
      </div>

      {/* Reporting period selector */}
      <div
        className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 mb-4"
        style={panelStyle}
      >
        <div>
          <h6 className="fw-bold mb-1">Performance Overview</h6>
          <small style={{ color: muted }}>
            Select a period to update the report.
          </small>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {rangeOptions.map((option) => (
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
                    : "1px solid #3A3A3A",
                color: range === option.value ? "#111" : "#ccc",
                fontWeight: 700,
                borderRadius: "8px",
                padding: "8px 13px",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.label}>
              <div
                className="dealer-analytics-stat h-100 p-3 p-lg-4"
                style={panelStyle}
              >
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 42,
                      height: 42,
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
                    color: "#F5F5F5",
                    fontSize:
                      stat.label === "Total Revenue" ? "1.25rem" : "1.65rem",
                  }}
                >
                  {stat.value}
                </h4>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span
                    className="small fw-semibold d-flex align-items-center gap-1"
                    style={{ color: "#75D6A0" }}
                  >
                    <TrendingUp size={13} />
                    {stat.change}
                  </span>
                  <span className="small" style={{ color: muted }}>
                    vs previous period
                  </span>
                </div>

                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main chart */}
      <section
        className="dealer-analytics-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Performance Trend</h5>
            <p className="small mb-0" style={{ color: muted }}>
              {metric === "revenue"
                ? "Revenue generated during the selected period."
                : "Number of vehicles sold during the selected period."}
            </p>
          </div>

          <div
            className="d-flex gap-1 p-1"
            style={{
              background: "#101010",
              border: "1px solid #333",
              borderRadius: "9px",
            }}
          >
            <button
              type="button"
              onClick={() => setMetric("revenue")}
              className="btn btn-sm"
              style={{
                background:
                  metric === "revenue"
                    ? "rgba(214,174,85,0.16)"
                    : "transparent",
                color: metric === "revenue" ? lightGold : muted,
                border: "none",
                borderRadius: "7px",
              }}
            >
              Revenue
            </button>

            <button
              type="button"
              onClick={() => setMetric("sales")}
              className="btn btn-sm"
              style={{
                background:
                  metric === "sales" ? "rgba(214,174,85,0.16)" : "transparent",
                color: metric === "sales" ? lightGold : muted,
                border: "none",
                borderRadius: "7px",
              }}
            >
              Vehicles Sold
            </button>
          </div>
        </div>

        <div className="w-100" style={{ overflowX: "auto" }}>
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label={
              metric === "revenue"
                ? "Revenue performance chart"
                : "Vehicles sold performance chart"
            }
            style={{
              display: "block",
              width: "100%",
              minWidth: "480px",
              overflow: "visible",
            }}
          >
            <defs>
              <linearGradient
                id="dealerRevenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={gold} stopOpacity="0.32" />
                <stop offset="100%" stopColor={gold} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {yTicks.map((tick, index) => (
              <g key={index}>
                <line
                  x1={chartPadding}
                  y1={tick.y}
                  x2={chartWidth - chartPadding}
                  y2={tick.y}
                  stroke="#333"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />
                <text x="0" y={tick.y + 4} fill="#858585" fontSize="11">
                  {metric === "revenue"
                    ? formatCompact(tick.value)
                    : Math.round(tick.value)}
                </text>
              </g>
            ))}

            <path d={areaPath} fill="url(#dealerRevenueGradient)" />

            <path
              d={linePath}
              fill="none"
              stroke={gold}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {chartPoints.map((point, index) => (
              <g key={chartData[index].label}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="7"
                  fill="#151515"
                  stroke={gold}
                  strokeWidth="3"
                />
              </g>
            ))}
          </svg>

          <div
            className="d-flex justify-content-between gap-2 mt-2"
            style={{ paddingLeft: "28px", paddingRight: "28px" }}
          >
            {chartData.map((point) => (
              <span
                key={point.label}
                className="small text-center"
                style={{
                  color: muted,
                  flex: 1,
                  minWidth: 0,
                  fontSize: "0.72rem",
                }}
              >
                {point.label}
              </span>
            ))}
          </div>
        </div>

        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3"
          style={{ borderTop: "1px solid #303030" }}
        >
          <div className="d-flex align-items-center gap-2">
            <span
              style={{
                width: 9,
                height: 9,
                background: gold,
                borderRadius: "50%",
              }}
            />
            <small style={{ color: muted }}>
              {metric === "revenue" ? "Revenue generated" : "Vehicles sold"}
            </small>
          </div>

          <div className="text-end">
            <small className="d-block" style={{ color: muted }}>
              Total for selected period
            </small>
            <strong style={{ color: lightGold }}>
              {metric === "revenue"
                ? formatKES(totals.revenue)
                : `${totals.sales} vehicles`}
            </strong>
          </div>
        </div>
      </section>

      {/* Inventory and top vehicles */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-5">
          <section
            className="dealer-analytics-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="mb-4">
              <h5 className="fw-bold mb-1">Inventory Overview</h5>
              <p className="small mb-0" style={{ color: muted }}>
                Current distribution of your vehicle listings.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-center gap-4">
              <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 190,
                  height: 190,
                  borderRadius: "50%",
                  background:
                    "conic-gradient(#D6AE55 0% 75%, #75B9FF 75% 91.67%, #E58C8C 91.67% 95.83%, #75D6A0 95.83% 100%)",
                }}
              >
                <div
                  className="d-flex flex-column align-items-center justify-content-center"
                  style={{
                    width: 135,
                    height: 135,
                    borderRadius: "50%",
                    background: "#151515",
                  }}
                >
                  <h3 className="fw-bold mb-0">48</h3>
                  <small style={{ color: muted }}>Total Vehicles</small>
                </div>
              </div>

              <div className="d-flex flex-column gap-3 flex-grow-1">
                {[
                  {
                    label: "Active Listings",
                    value: 36,
                    color: gold,
                  },
                  {
                    label: "Pending Approval",
                    value: 8,
                    color: "#75B9FF",
                  },
                  {
                    label: "Rejected",
                    value: 2,
                    color: "#E58C8C",
                  },
                  {
                    label: "Sold",
                    value: 2,
                    color: "#75D6A0",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="d-flex align-items-center justify-content-between gap-2"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          background: item.color,
                          borderRadius: "50%",
                        }}
                      />
                      <small style={{ color: "#ccc" }}>{item.label}</small>
                    </div>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-7">
          <section
            className="dealer-analytics-panel h-100 p-3 p-lg-4"
            style={panelStyle}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Top Performing Vehicles</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Vehicles generating the most sales revenue.
                </p>
              </div>

              <BarChart3 color={gold} size={22} />
            </div>

            <div className="d-flex flex-column gap-4">
              {topVehicles.map((vehicle) => (
                <div key={vehicle.name}>
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <div className="fw-semibold small">{vehicle.name}</div>
                      <small style={{ color: muted }}>
                        {vehicle.category} · {vehicle.sold} sold
                      </small>
                    </div>

                    <div className="text-end">
                      <strong className="small">
                        {formatKES(vehicle.revenue)}
                      </strong>
                    </div>
                  </div>

                  <div
                    style={{
                      height: 7,
                      borderRadius: "10px",
                      background: "#303030",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${vehicle.share}%`,
                        height: "100%",
                        borderRadius: "10px",
                        background: vehicle.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Recent business activity */}
      <section className="dealer-analytics-panel p-3 p-lg-4" style={panelStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Recent Business Activity</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Latest updates from your dealer workspace.
            </p>
          </div>

          <span
            className="small d-flex align-items-center gap-1"
            style={{ color: lightGold }}
          >
            <TrendingUp size={15} />
            Activity Summary
          </span>
        </div>

        <div className="d-flex flex-column">
          {recentActivities.map((activity, index) => {
            const Icon = activity.icon;

            return (
              <div
                key={activity.title}
                className="d-flex align-items-start gap-3 py-3"
                style={{
                  borderBottom:
                    index === recentActivities.length - 1
                      ? "none"
                      : "1px solid #303030",
                }}
              >
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "11px",
                    background: `${activity.color}18`,
                    color: activity.color,
                  }}
                >
                  <Icon size={19} />
                </div>

                <div className="flex-grow-1">
                  <div className="fw-semibold small mb-1">{activity.title}</div>
                  <small style={{ color: muted }}>{activity.description}</small>
                </div>

                <small
                  className="text-end flex-shrink-0"
                  style={{ color: muted }}
                >
                  {activity.time}
                </small>
              </div>
            );
          })}
        </div>
      </section>

      {/* Demo data notice */}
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
          Analytics figures are currently sample data for interface development.
          We will connect revenue, sales, inventory and inquiry statistics to
          the actual database during backend integration.
        </small>
      </div>
    </div>
  );
}

export default DealerAnalytics;
