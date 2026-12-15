import { useEffect, useMemo, useRef, useState } from "react";
import {
  DollarSign,
  CarFront,
  MessageCircle,
  Eye,
  TrendingUp,
  BarChart3,
  Clock3,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Package,
} from "lucide-react";
import gsap from "gsap";
import api from "../../services/api";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type RangeKey = "7D" | "30D" | "90D" | "1Y";
type ChartMetric = "inquiries" | "listings";

interface AnalyticsSummary {
  total_vehicles: number;
  active_listings: number;
  pending_listings: number;
  rejected_listings: number;
  sold_vehicles: number;
  rented_vehicles: number;
  draft_listings: number;
  archived_listings: number;
  total_views: number;
  total_inquiries: number;
  unread_inquiries: number;
  period_inquiries: number;
  period_listings: number;
  sold_listing_value: number;
  sold_inquiry_ratio: number;
}

interface ChartPoint {
  label: string;
  listings: number;
  inquiries: number;
}

interface TopVehicle {
  id: number;
  name: string;
  category: string;
  views: number;
  status: string;
  price: number;
  sold: boolean;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
}

interface AnalyticsResponse {
  period: RangeKey;
  summary: AnalyticsSummary;
  chart: ChartPoint[];
  top_vehicles: TopVehicle[];
  recent_activities: RecentActivity[];
  revenue_available: boolean;
}

const emptySummary: AnalyticsSummary = {
  total_vehicles: 0,
  active_listings: 0,
  pending_listings: 0,
  rejected_listings: 0,
  sold_vehicles: 0,
  rented_vehicles: 0,
  draft_listings: 0,
  archived_listings: 0,
  total_views: 0,
  total_inquiries: 0,
  unread_inquiries: 0,
  period_inquiries: 0,
  period_listings: 0,
  sold_listing_value: 0,
  sold_inquiry_ratio: 0,
};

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

function formatKES(value: number) {
  return `KES ${Number(value || 0).toLocaleString("en-KE")}`;
}

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("en-KE");
}

function formatCompact(value: number) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return Math.round(value).toString();
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function DealerAnalytics() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [range, setRange] = useState<RangeKey>("30D");
  const [metric, setMetric] = useState<ChartMetric>("inquiries");

  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get<AnalyticsResponse>(
        `/vehicles/analytics/?range=${range}`,
      );

      setData(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load dealer analytics.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [range]);

  useEffect(() => {
    if (!pageRef.current || loading || error) return;

    const context = gsap.context(() => {
      gsap.from(".dealer-analytics-header", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        ease: "power3.out",
      });

      gsap.from(".dealer-analytics-stat", {
        opacity: 0,
        y: 18,
        duration: 0.45,
        stagger: 0.08,
        ease: "power3.out",
      });

      gsap.from(".dealer-analytics-panel", {
        opacity: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.08,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, [loading, error, data]);

  const summary = data?.summary || emptySummary;
  const chartData = data?.chart || [];
  const topVehicles = data?.top_vehicles || [];
  const activities = data?.recent_activities || [];

  const chartValues = chartData.map((point) => point[metric]);
  const chartMax = Math.max(...chartValues, 1) * 1.2;

  const chartWidth = 760;
  const chartHeight = 250;
  const padding = 32;

  const chartPoints = chartData.map((point, index) => {
    const x =
      chartData.length === 1
        ? chartWidth / 2
        : padding +
          (index / (chartData.length - 1)) * (chartWidth - padding * 2);

    const y =
      chartHeight -
      padding -
      (point[metric] / chartMax) * (chartHeight - padding * 2);

    return { x, y };
  });

  const linePath = chartPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const areaPath = chartPoints.length
    ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${
        chartHeight - padding
      } L ${chartPoints[0].x} ${chartHeight - padding} Z`
    : "";

  const yTicks = Array.from({ length: 5 }, (_, index) => ({
    value: chartMax * (1 - index / 4),
    y: padding + (index / 4) * (chartHeight - padding * 2),
  }));

  const inventoryItems = [
    { label: "Active Listings", value: summary.active_listings, color: gold },
    {
      label: "Pending Approval",
      value: summary.pending_listings,
      color: "#75B9FF",
    },
    { label: "Rejected", value: summary.rejected_listings, color: "#E58C8C" },
    { label: "Sold", value: summary.sold_vehicles, color: "#75D6A0" },
    { label: "Rented", value: summary.rented_vehicles, color: "#C58BE8" },
    { label: "Draft", value: summary.draft_listings, color: "#AAAAAA" },
    { label: "Archived", value: summary.archived_listings, color: "#666666" },
  ];

  const inventoryTotal = inventoryItems.reduce(
    (total, item) => total + item.value,
    0,
  );

  const inventoryGradient = useMemo(() => {
    if (!inventoryTotal) return "#303030";

    let current = 0;

    return `conic-gradient(${inventoryItems
      .map((item) => {
        const start = current;
        current += (item.value / inventoryTotal) * 100;

        return `${item.color} ${start}% ${current}%`;
      })
      .join(", ")})`;
  }, [inventoryTotal, summary]);

  const maxViews = Math.max(...topVehicles.map((vehicle) => vehicle.views), 1);

  const statCards = [
    {
      label: "Total Vehicles",
      value: formatNumber(summary.total_vehicles),
      description: "Your complete inventory",
      icon: CarFront,
      color: gold,
    },
    {
      label: "Active Listings",
      value: formatNumber(summary.active_listings),
      description: "Currently available vehicles",
      icon: Package,
      color: "#75D6A0",
    },
    {
      label: "Customer Inquiries",
      value: formatNumber(summary.total_inquiries),
      description: `${summary.unread_inquiries} unread inquiries`,
      icon: MessageCircle,
      color: "#75B9FF",
    },
    {
      label: "Vehicle Views",
      value: formatNumber(summary.total_views),
      description: "Total views across your listings",
      icon: Eye,
      color: "#C58BE8",
    },
  ];

  if (loading && !data) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-white"
        style={{ minHeight: "65vh" }}
      >
        <div
          className="spinner-border mb-3"
          style={{ color: gold }}
          role="status"
        />
        <p style={{ color: muted }}>Loading your analytics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-4 text-white" style={panelStyle}>
        <AlertCircle color="#E58C8C" size={35} />
        <h5 className="fw-bold mt-3">Unable to load analytics</h5>
        <p style={{ color: muted }}>{error}</p>
        <button
          type="button"
          className="btn"
          onClick={() => fetchAnalytics()}
          style={{
            background: gold,
            color: "#111",
            fontWeight: 700,
          }}
        >
          <RefreshCw size={15} className="me-2" />
          Try Again
        </button>
      </div>
    );
  }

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
              Monitor your actual inventory, customer interest and listing
              performance.
            </p>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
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
              <span className="small fw-semibold">
                Reporting Period: {range}
              </span>
            </div>

            <button
              type="button"
              onClick={() => fetchAnalytics(true)}
              disabled={refreshing}
              className="btn btn-sm d-flex align-items-center gap-2"
              style={{
                background: "#292929",
                border: "1px solid #444",
                color: lightGold,
                borderRadius: "9px",
                padding: "9px 13px",
              }}
            >
              <RefreshCw size={15} className={refreshing ? "spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          className="alert py-2 mb-3"
          style={{
            background: "rgba(229,140,140,0.08)",
            color: "#E58C8C",
            border: "1px solid rgba(229,140,140,0.2)",
          }}
        >
          {error}
        </div>
      )}

      {/* Period selector */}
      <div
        className="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 mb-4"
        style={panelStyle}
      >
        <div>
          <h6 className="fw-bold mb-1">Performance Overview</h6>
          <small style={{ color: muted }}>Select a reporting period.</small>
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
                <div className="d-flex justify-content-between align-items-center mb-3">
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

                <h4 className="fw-bold mb-2">{stat.value}</h4>

                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance chart */}
      <section
        className="dealer-analytics-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Performance Trend</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Actual listing and customer inquiry activity.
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
            {(["inquiries", "listings"] as ChartMetric[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMetric(item)}
                className="btn btn-sm"
                style={{
                  background:
                    metric === item ? "rgba(214,174,85,0.16)" : "transparent",
                  color: metric === item ? lightGold : muted,
                  border: "none",
                  borderRadius: "7px",
                }}
              >
                {item === "inquiries" ? "Inquiries" : "Listings"}
              </button>
            ))}
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="text-center py-5" style={{ color: muted }}>
            No performance data available for this period.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-label={`${metric} performance chart`}
              style={{
                display: "block",
                width: "100%",
                minWidth: "480px",
              }}
            >
              <defs>
                <linearGradient
                  id="dealerAnalyticsGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={gold} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={gold} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {yTicks.map((tick, index) => (
                <g key={index}>
                  <line
                    x1={padding}
                    y1={tick.y}
                    x2={chartWidth - padding}
                    y2={tick.y}
                    stroke="#333"
                    strokeDasharray="4 6"
                  />
                  <text x="0" y={tick.y + 4} fill="#858585" fontSize="11">
                    {Math.round(tick.value)}
                  </text>
                </g>
              ))}

              <path d={areaPath} fill="url(#dealerAnalyticsGradient)" />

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
                    r="6"
                    fill="#151515"
                    stroke={gold}
                    strokeWidth="3"
                  />
                  <title>
                    {chartData[index].label}: {chartData[index][metric]}
                  </title>
                </g>
              ))}
            </svg>

            <div
              className="d-flex justify-content-between gap-2 mt-2"
              style={{
                paddingLeft: padding,
                paddingRight: padding,
              }}
            >
              {chartData.map((point) => (
                <span
                  key={point.label}
                  className="small text-center"
                  style={{
                    color: muted,
                    flex: 1,
                    fontSize: "0.72rem",
                  }}
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          className="d-flex justify-content-between align-items-center gap-3 flex-wrap mt-4 pt-3"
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
              {metric === "inquiries"
                ? "Customer inquiries"
                : "New vehicle listings"}
            </small>
          </div>

          <div className="text-end">
            <small className="d-block" style={{ color: muted }}>
              Total for selected period
            </small>
            <strong style={{ color: lightGold }}>
              {formatNumber(
                metric === "inquiries"
                  ? summary.period_inquiries
                  : summary.period_listings,
              )}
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
                Actual distribution of your vehicle listings.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-center gap-4">
              <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 175,
                  height: 175,
                  borderRadius: "50%",
                  background: inventoryGradient,
                }}
              >
                <div
                  className="d-flex flex-column align-items-center justify-content-center"
                  style={{
                    width: 125,
                    height: 125,
                    borderRadius: "50%",
                    background: "#151515",
                  }}
                >
                  <h3 className="fw-bold mb-0">{summary.total_vehicles}</h3>
                  <small style={{ color: muted }}>Total Vehicles</small>
                </div>
              </div>

              <div className="d-flex flex-column gap-3 flex-grow-1">
                {inventoryItems.map((item) => (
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
            <div className="d-flex justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h5 className="fw-bold mb-1">Top Performing Vehicles</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Ranked by actual vehicle views.
                </p>
              </div>
              <BarChart3 color={gold} size={22} />
            </div>

            {topVehicles.length === 0 ? (
              <div className="text-center py-5" style={{ color: muted }}>
                You haven't listed any vehicles yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {topVehicles.map((vehicle) => (
                  <div key={vehicle.id}>
                    <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                      <div>
                        <div className="fw-semibold small">{vehicle.name}</div>
                        <small style={{ color: muted }}>
                          {vehicle.category} · {vehicle.status}
                        </small>
                      </div>

                      <div className="text-end">
                        <strong className="small">
                          {formatNumber(vehicle.views)} views
                        </strong>
                      </div>
                    </div>

                    <div
                      style={{
                        height: 7,
                        borderRadius: 10,
                        background: "#303030",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(vehicle.views / maxViews) * 100}%`,
                          height: "100%",
                          borderRadius: 10,
                          background: gold,
                          transition: "width 0.4s ease",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Sold listing value */}
      <section
        className="dealer-analytics-panel p-3 p-lg-4 mb-4"
        style={panelStyle}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "rgba(214,174,85,0.12)",
              color: gold,
            }}
          >
            <DollarSign size={23} />
          </div>

          <div>
            <small style={{ color: muted }}>
              Listed value of sold vehicles
            </small>
            <h4 className="fw-bold mb-0 mt-1">
              {formatKES(summary.sold_listing_value)}
            </h4>
            <small style={{ color: muted }}>
              {summary.sold_vehicles} vehicles marked as sold. This is listing
              value, not verified payment revenue.
            </small>
          </div>
        </div>
      </section>

      {/* Recent activity */}
      <section className="dealer-analytics-panel p-3 p-lg-4" style={panelStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Recent Business Activity</h5>
            <p className="small mb-0" style={{ color: muted }}>
              Latest recorded inquiries and vehicle listings.
            </p>
          </div>

          <span
            className="small d-flex align-items-center gap-1"
            style={{ color: lightGold }}
          >
            <TrendingUp size={15} />
            Live Database Activity
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="text-center py-5" style={{ color: muted }}>
            <Clock3 size={30} className="mb-2" />
            <p className="mb-0">No business activity recorded yet.</p>
          </div>
        ) : (
          <div className="d-flex flex-column">
            {activities.map((activity, index) => {
              const isInquiry = activity.type === "inquiry";
              const Icon = isInquiry ? MessageCircle : CheckCircle2;
              const color = isInquiry ? "#75B9FF" : "#75D6A0";

              return (
                <div
                  key={activity.id}
                  className="d-flex align-items-start gap-3 py-3"
                  style={{
                    borderBottom:
                      index === activities.length - 1
                        ? "none"
                        : "1px solid #303030",
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      background: `${color}18`,
                      color,
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-semibold small mb-1">
                      {activity.title}
                    </div>
                    <small style={{ color: muted }}>
                      {activity.description}
                    </small>
                  </div>

                  <small
                    className="text-end flex-shrink-0"
                    style={{ color: muted }}
                  >
                    {formatDate(activity.time)}
                  </small>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Data information */}
      <div
        className="d-flex align-items-start gap-2 mt-4 p-3"
        style={{
          background: "rgba(214,174,85,0.06)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: 10,
        }}
      >
        <AlertCircle size={17} color={gold} className="flex-shrink-0 mt-1" />
        <small style={{ color: muted, lineHeight: 1.6 }}>
          Analytics are retrieved from your authenticated dealer account. Sales
          revenue requires a verified transaction record. The sold listing value
          shown above is calculated from vehicle listing prices. The
          sold-to-inquiry ratio is indicative and does not establish which
          inquiries resulted in sales.
        </small>
      </div>
    </div>
  );
}

export default DealerAnalytics;
