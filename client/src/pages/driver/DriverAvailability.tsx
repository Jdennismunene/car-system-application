import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw,
  Sun,
  Moon,
  Coffee,
  Zap,
  ShieldCheck,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";
const STORAGE_KEY = "carz_driver_availability";

interface DaySchedule {
  day: string;
  shortName: string;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

interface AvailabilitySettings {
  availableNow: boolean;
  schedule: DaySchedule[];
}

const defaultSchedule: DaySchedule[] = [
  {
    day: "Monday",
    shortName: "Mon",
    enabled: true,
    startTime: "07:00",
    endTime: "19:00",
  },
  {
    day: "Tuesday",
    shortName: "Tue",
    enabled: true,
    startTime: "07:00",
    endTime: "19:00",
  },
  {
    day: "Wednesday",
    shortName: "Wed",
    enabled: true,
    startTime: "07:00",
    endTime: "19:00",
  },
  {
    day: "Thursday",
    shortName: "Thu",
    enabled: true,
    startTime: "07:00",
    endTime: "19:00",
  },
  {
    day: "Friday",
    shortName: "Fri",
    enabled: true,
    startTime: "07:00",
    endTime: "19:00",
  },
  {
    day: "Saturday",
    shortName: "Sat",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "Sunday",
    shortName: "Sun",
    enabled: false,
    startTime: "08:00",
    endTime: "17:00",
  },
];

const defaultSettings: AvailabilitySettings = {
  availableNow: true,
  schedule: defaultSchedule,
};

function loadAvailability(): AvailabilitySettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return defaultSettings;

    const parsed = JSON.parse(stored) as Partial<AvailabilitySettings>;

    const savedSchedule = Array.isArray(parsed.schedule) ? parsed.schedule : [];

    const schedule = defaultSchedule.map((defaultDay) => {
      const savedDay = savedSchedule.find(
        (item) => item.day === defaultDay.day,
      );

      return savedDay
        ? {
            ...defaultDay,
            ...savedDay,
          }
        : defaultDay;
    });

    return {
      availableNow:
        typeof parsed.availableNow === "boolean"
          ? parsed.availableNow
          : defaultSettings.availableNow,
      schedule,
    };
  } catch {
    return defaultSettings;
  }
}

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getDayHours(day: DaySchedule) {
  if (!day.enabled || !day.startTime || !day.endTime) return 0;

  const start = timeToMinutes(day.startTime);
  const end = timeToMinutes(day.endTime);

  if (end <= start) return 0;

  return (end - start) / 60;
}

function formatHours(hours: number) {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);

  if (minutes === 0) return `${wholeHours}h`;

  return `${wholeHours}h ${minutes}m`;
}

function DriverAvailability() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] =
    useState<AvailabilitySettings>(loadAvailability);

  const [savedSettings, setSavedSettings] =
    useState<AvailabilitySettings>(loadAvailability);

  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const enabledDays = settings.schedule.filter((day) => day.enabled).length;

  const weeklyHours = useMemo(
    () => settings.schedule.reduce((total, day) => total + getDayHours(day), 0),
    [settings.schedule],
  );

  const dailyAverage = enabledDays ? weeklyHours / enabledDays : 0;

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".driver-availability-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".driver-availability-card", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const updateDay = (dayName: string, updates: Partial<DaySchedule>) => {
    setSettings((current) => ({
      ...current,
      schedule: current.schedule.map((day) =>
        day.day === dayName ? { ...day, ...updates } : day,
      ),
    }));

    setNotice("");
    setErrors((current) => ({
      ...current,
      [dayName]: "",
    }));
  };

  const toggleAvailability = () => {
    setSettings((current) => ({
      ...current,
      availableNow: !current.availableNow,
    }));
    setNotice("");
  };

  const applyWeekdayPreset = () => {
    setSettings((current) => ({
      ...current,
      schedule: current.schedule.map((day) => ({
        ...day,
        enabled: !["Saturday", "Sunday"].includes(day.day),
        startTime: "07:00",
        endTime: "19:00",
      })),
    }));

    setErrors({});
    setNotice("Weekday schedule applied. Save to keep these changes.");
  };

  const applyEverydayPreset = () => {
    setSettings((current) => ({
      ...current,
      schedule: current.schedule.map((day) => ({
        ...day,
        enabled: true,
        startTime: "08:00",
        endTime: "18:00",
      })),
    }));

    setErrors({});
    setNotice("Everyday schedule applied. Save to keep these changes.");
  };

  const validateSchedule = () => {
    const nextErrors: Record<string, string> = {};

    settings.schedule.forEach((day) => {
      if (!day.enabled) return;

      if (!day.startTime || !day.endTime) {
        nextErrors[day.day] = "Set both start and finish times.";
        return;
      }

      if (timeToMinutes(day.endTime) <= timeToMinutes(day.startTime)) {
        nextErrors[day.day] = "Finish time must be later than start time.";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateSchedule()) {
      setNotice("Please correct the highlighted schedule times.");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      setSavedSettings(settings);
      setNotice("Your availability settings have been saved.");
      setErrors({});
    } catch {
      setNotice("Unable to save your availability settings in this browser.");
    }
  };

  const handleReset = () => {
    const restored: AvailabilitySettings = {
      ...defaultSettings,
      schedule: defaultSchedule.map((day) => ({ ...day })),
    };

    setSettings(restored);
    setErrors({});
    setNotice("Default schedule restored. Save to apply it.");
  };

  const sectionStyle: CSSProperties = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const inputStyle: CSSProperties = {
    background: "#202020",
    border: "1px solid #383838",
    color: "#fff",
    borderRadius: "8px",
    boxShadow: "none",
    minWidth: 0,
  };

  const stats = [
    {
      label: "Available Days",
      value: `${enabledDays} / 7`,
      description: "Days accepting ride requests",
      Icon: CalendarDays,
      color: gold,
    },
    {
      label: "Weekly Hours",
      value: formatHours(weeklyHours),
      description: "Scheduled driving hours",
      Icon: Clock3,
      color: "#75B9FF",
    },
    {
      label: "Daily Average",
      value: formatHours(dailyAverage),
      description: "Average per active day",
      Icon: Sun,
      color: "#75D6A0",
    },
  ];

  return (
    <div ref={pageRef} className="driver-availability-page text-white">
      {/* Header */}
      <div className="driver-availability-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DRIVER WORKSPACE / AVAILABILITY
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Driver Availability</h2>
            <p className="mb-0" style={{ color: muted }}>
              Set your weekly driving hours and control when you receive ride
              requests.
            </p>
          </div>

          <button
            type="submit"
            form="driver-availability-form"
            className="btn d-flex align-items-center gap-2 fw-semibold"
            style={{
              background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
              color: "#111",
              borderRadius: "9px",
            }}
          >
            <Save size={16} />
            Save Schedule
          </button>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div
          className="d-flex align-items-start gap-2 p-3 mb-4"
          style={{
            background: notice.startsWith("Unable")
              ? "rgba(229,100,100,0.08)"
              : "rgba(214,174,85,0.07)",
            border: notice.startsWith("Unable")
              ? "1px solid rgba(229,100,100,0.25)"
              : "1px solid rgba(214,174,85,0.2)",
            borderRadius: "10px",
          }}
        >
          {notice.startsWith("Unable") ? (
            <AlertCircle size={17} color="#E58C8C" />
          ) : (
            <CheckCircle2 size={17} color={gold} />
          )}
          <small
            style={{
              color: notice.startsWith("Unable") ? "#E58C8C" : lightGold,
            }}
          >
            {notice}
          </small>
        </div>
      )}

      {/* Online availability */}
      <section
        className="driver-availability-card p-3 p-lg-4 mb-4"
        style={sectionStyle}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 52,
                height: 52,
                borderRadius: "13px",
                background: settings.availableNow
                  ? "rgba(75,200,130,0.13)"
                  : "rgba(150,150,150,0.12)",
                color: settings.availableNow ? "#75D6A0" : "#aaa",
              }}
            >
              {settings.availableNow ? <Zap size={25} /> : <Moon size={25} />}
            </div>

            <div>
              <h5 className="fw-bold mb-1">
                {settings.availableNow
                  ? "You're Currently Available"
                  : "You're Currently Offline"}
              </h5>
              <p className="small mb-0" style={{ color: muted }}>
                {settings.availableNow
                  ? "You can receive new ride requests during your scheduled hours."
                  : "You are paused and will not receive new ride requests."}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.availableNow}
            aria-label="Toggle driver availability"
            onClick={toggleAvailability}
            style={{
              width: 58,
              height: 32,
              padding: 4,
              border: "none",
              borderRadius: 20,
              background: settings.availableNow ? "#4CBA7C" : "#454545",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: settings.availableNow ? "flex-end" : "flex-start",
              transition: "background 0.2s ease",
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "#fff",
              }}
            />
          </button>
        </div>

        <div
          className="d-flex align-items-start gap-2 mt-4 pt-3"
          style={{ borderTop: "1px solid #303030" }}
        >
          <ShieldCheck size={16} color={gold} className="flex-shrink-0 mt-1" />
          <small style={{ color: muted, lineHeight: 1.6 }}>
            Switching offline pauses your availability. Your saved weekly
            schedule remains unchanged.
          </small>
        </div>
      </section>

      {/* Summary cards */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.Icon;

          return (
            <div className="col-12 col-sm-4" key={stat.label}>
              <div
                className="driver-availability-card h-100 p-3 p-lg-4"
                style={sectionStyle}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small" style={{ color: muted }}>
                    {stat.label}
                  </span>

                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "10px",
                      background: `${stat.color}18`,
                      color: stat.color,
                    }}
                  >
                    <Icon size={19} />
                  </div>
                </div>

                <h3 className="fw-bold mb-1">{stat.value}</h3>
                <small style={{ color: muted }}>{stat.description}</small>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly schedule */}
      <form id="driver-availability-form" onSubmit={handleSave}>
        <section
          className="driver-availability-card p-3 p-lg-4 mb-4"
          style={sectionStyle}
        >
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <h5 className="fw-bold mb-1">Weekly Driving Schedule</h5>
              <p className="small mb-0" style={{ color: muted }}>
                Choose the days and hours when you are available for rides.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={applyWeekdayPreset}
                className="btn btn-sm"
                style={{
                  background: "#292929",
                  color: "#ddd",
                  border: "1px solid #414141",
                  borderRadius: "8px",
                }}
              >
                Weekdays
              </button>

              <button
                type="button"
                onClick={applyEverydayPreset}
                className="btn btn-sm"
                style={{
                  background: "rgba(214,174,85,0.12)",
                  color: lightGold,
                  border: "1px solid rgba(214,174,85,0.25)",
                  borderRadius: "8px",
                }}
              >
                Every Day
              </button>
            </div>
          </div>

          <div className="d-flex flex-column gap-3">
            {settings.schedule.map((day) => (
              <div
                key={day.day}
                className="p-3"
                style={{
                  background: day.enabled ? "#171717" : "#121212",
                  border: day.enabled
                    ? "1px solid rgba(214,174,85,0.2)"
                    : "1px solid #292929",
                  borderRadius: "11px",
                  opacity: day.enabled ? 1 : 0.72,
                }}
              >
                <div className="row align-items-center g-3">
                  <div className="col-12 col-md-3">
                    <div className="d-flex align-items-center gap-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={day.enabled}
                        aria-label={`Enable ${day.day}`}
                        onClick={() =>
                          updateDay(day.day, {
                            enabled: !day.enabled,
                          })
                        }
                        style={{
                          width: 42,
                          height: 24,
                          padding: 3,
                          border: "none",
                          borderRadius: 20,
                          background: day.enabled ? gold : "#454545",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: day.enabled
                            ? "flex-end"
                            : "flex-start",
                        }}
                      >
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            background: day.enabled ? "#111" : "#eee",
                          }}
                        />
                      </button>

                      <div>
                        <div className="fw-semibold small">{day.day}</div>
                        <small style={{ color: muted }}>
                          {day.enabled ? "Available" : "Day off"}
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-8">
                    <div className="row g-2 align-items-center">
                      <div className="col-5">
                        <label
                          className="small d-block mb-1"
                          style={{ color: muted }}
                        >
                          Start time
                        </label>
                        <input
                          type="time"
                          className="form-control"
                          value={day.startTime}
                          disabled={!day.enabled}
                          onChange={(event) =>
                            updateDay(day.day, {
                              startTime: event.target.value,
                            })
                          }
                          style={{
                            ...inputStyle,
                            opacity: day.enabled ? 1 : 0.4,
                          }}
                        />
                      </div>

                      <div className="col-2 text-center">
                        <span style={{ color: muted }}>to</span>
                      </div>

                      <div className="col-5">
                        <label
                          className="small d-block mb-1"
                          style={{ color: muted }}
                        >
                          Finish time
                        </label>
                        <input
                          type="time"
                          className="form-control"
                          value={day.endTime}
                          disabled={!day.enabled}
                          onChange={(event) =>
                            updateDay(day.day, {
                              endTime: event.target.value,
                            })
                          }
                          style={{
                            ...inputStyle,
                            opacity: day.enabled ? 1 : 0.4,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-1 text-md-end">
                    <span
                      className="small fw-semibold"
                      style={{
                        color: day.enabled ? lightGold : muted,
                      }}
                    >
                      {day.enabled ? formatHours(getDayHours(day)) : "Off"}
                    </span>
                  </div>
                </div>

                {errors[day.day] && (
                  <small className="d-block mt-2" style={{ color: "#F07878" }}>
                    {errors[day.day]}
                  </small>
                )}
              </div>
            ))}
          </div>

          <div
            className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4 pt-3"
            style={{ borderTop: "1px solid #303030" }}
          >
            <div>
              <div className="small fw-semibold mb-1">
                Weekly Schedule Total
              </div>
              <small style={{ color: muted }}>
                Based on the enabled days and working hours.
              </small>
            </div>

            <h4 className="fw-bold mb-0" style={{ color: lightGold }}>
              {formatHours(weeklyHours)}
            </h4>
          </div>
        </section>

        {/* Schedule guidance */}
        <div className="row g-4 mb-4">
          <div className="col-12 col-lg-6">
            <section
              className="driver-availability-card p-3 p-lg-4 h-100"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <Sun color={gold} size={21} />
                <h6 className="fw-bold mb-0">Flexible Working Hours</h6>
              </div>

              <p
                className="small mb-0"
                style={{ color: muted, lineHeight: 1.7 }}
              >
                You can customise your working hours for each day. You are not
                required to follow the same schedule throughout the week. Set
                your hours according to your driving plans.
              </p>
            </section>
          </div>

          <div className="col-12 col-lg-6">
            <section
              className="driver-availability-card p-3 p-lg-4 h-100"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-3">
                <Coffee color={gold} size={21} />
                <h6 className="fw-bold mb-0">Remember to Take Breaks</h6>
              </div>

              <p
                className="small mb-0"
                style={{ color: muted, lineHeight: 1.7 }}
              >
                Plan sufficient rest between driving sessions. Your availability
                schedule should reflect the hours you can safely and reliably
                provide rides.
              </p>
            </section>
          </div>
        </div>

        {/* Save controls */}
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3"
          style={{
            background: "#171717",
            border: "1px solid rgba(214,174,85,0.18)",
            borderRadius: "12px",
          }}
        >
          <div>
            <div className="small fw-semibold mb-1">
              Availability Preferences
            </div>
            <small style={{ color: muted }}>
              {hasChanges
                ? "You have unsaved schedule changes."
                : "Your current schedule matches the last saved version."}
            </small>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="btn d-flex align-items-center gap-2"
              style={{
                background: "#292929",
                color: "#ddd",
                border: "1px solid #414141",
                borderRadius: "9px",
              }}
            >
              <RotateCcw size={15} />
              Reset Schedule
            </button>

            <button
              type="submit"
              className="btn d-flex align-items-center gap-2 fw-semibold"
              style={{
                background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                color: "#111",
                borderRadius: "9px",
              }}
            >
              <Save size={16} />
              Save Availability
            </button>
          </div>
        </div>
      </form>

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
          The availability schedule is currently stored in this browser. The
          online/offline switch does not yet update the server or automatically
          control incoming ride requests. Those functions will be connected
          during backend integration.
        </small>
      </div>
    </div>
  );
}

export default DriverAvailability;
