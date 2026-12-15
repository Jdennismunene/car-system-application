import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  Building2,
  CarFront,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  Filter,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import gsap from "gsap";
import { api } from "../../services/api";

const gold = "#D6AE55";

type UserRole = "Customer" | "Dealer" | "Driver";
type UserStatus = "Active" | "Suspended";

type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  location: string;
};

type AdminUserApi = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "DEALER" | "DRIVER";
  is_active: boolean;
  date_joined: string;
};

type AdminUsersResponse =
  | AdminUserApi[]
  | {
      results: AdminUserApi[];
    };

const statusStyles: Record<UserStatus, CSSProperties> = {
  Active: {
    color: "#65D6A0",
    background: "rgba(46, 204, 113, 0.12)",
    border: "1px solid rgba(46, 204, 113, 0.2)",
  },
  Suspended: {
    color: "#FF8585",
    background: "rgba(231, 76, 60, 0.12)",
    border: "1px solid rgba(231, 76, 60, 0.2)",
  },
};

const roleStyles: Record<UserRole, { color: string; icon: ReactNode }> = {
  Customer: {
    color: "#8AB4F8",
    icon: <UserRound size={13} />,
  },
  Dealer: {
    color: gold,
    icon: <Building2 size={13} />,
  },
  Driver: {
    color: "#65D6A0",
    icon: <CarFront size={13} />,
  },
};

const AdminUsers = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const itemsPerPage = 8;

  // Fetch actual accounts from the Django database.
  const fetchUsers = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      setFetchError("");

      const response = await api.get<AdminUsersResponse>(
        "/accounts/admin/users/",
      );

      const records = Array.isArray(response) ? response : response.results;

      const mappedUsers: AdminUser[] = records.map((user) => ({
        id: user.id,
        name: user.full_name,
        email: user.email,
        phone: user.phone || "Not provided",
        role:
          user.role === "CUSTOMER"
            ? "Customer"
            : user.role === "DEALER"
              ? "Dealer"
              : "Driver",
        status: user.is_active ? "Active" : "Suspended",
        joined: user.date_joined,
        location: "Not provided",
      }));

      setUsers(mappedUsers);
    } catch (error) {
      console.error("Failed to fetch admin users:", error);

      setFetchError(
        "Unable to load registered users. Check your backend connection and administrator permissions.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch and automatic refresh every 15 seconds.
  useEffect(() => {
    fetchUsers();

    const interval = window.setInterval(() => {
      fetchUsers();
    }, 15000);

    const handleFocus = () => {
      fetchUsers();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchUsers]);

  // Page entrance animations.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".admin-users-header", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".admin-user-stat", {
        y: 25,
        opacity: 0,
        stagger: 0.1,
        duration: 0.6,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".admin-users-content", {
        y: 25,
        opacity: 0,
        duration: 0.7,
        delay: 0.2,
        ease: "power3.out",
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Search and filter.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone.toLowerCase().includes(query);

      const matchesRole = roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage),
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Statistics are calculated from the actual database records.
  const counts = useMemo(
    () => ({
      total: users.length,
      customers: users.filter((user) => user.role === "Customer").length,
      dealers: users.filter((user) => user.role === "Dealer").length,
      drivers: users.filter((user) => user.role === "Driver").length,
      active: users.filter((user) => user.status === "Active").length,
      suspended: users.filter((user) => user.status === "Suspended").length,
    }),
    [users],
  );

  const statCards = [
    {
      title: "Total Users",
      value: counts.total,
      icon: <Users size={21} />,
      color: gold,
    },
    {
      title: "Customers",
      value: counts.customers,
      icon: <UserRound size={21} />,
      color: "#8AB4F8",
    },
    {
      title: "Dealers",
      value: counts.dealers,
      icon: <Building2 size={21} />,
      color: "#D6AE55",
    },
    {
      title: "Drivers",
      value: counts.drivers,
      icon: <CarFront size={21} />,
      color: "#65D6A0",
    },
  ];

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-KE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      ref={pageRef}
      className="admin-users-page w-100"
      style={{
        minWidth: 0,
        maxWidth: "100%",
        color: "#F5F5F5",
      }}
    >
      {/* Header */}
      <div className="admin-users-header d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{
              color: gold,
              fontSize: 12,
              letterSpacing: 2,
            }}
          >
            <ShieldCheck size={15} />
            ADMINISTRATION / USERS
          </div>

          <h3 className="fw-bold mb-1">User Management</h3>

          <p className="mb-0 text-secondary" style={{ fontSize: 13 }}>
            Manage customer, dealer and driver accounts across CaRz.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div
            className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
            style={{
              background: "#171717",
              border: "1px solid #292929",
              fontSize: 12,
              color: "#BDBDBD",
            }}
          >
            <Users size={15} color={gold} />
            {counts.total} registered accounts
          </div>

          <button
            type="button"
            className="btn d-flex align-items-center gap-2"
            onClick={() => fetchUsers(true)}
            disabled={refreshing || loading}
            style={{
              background: "rgba(214,174,85,0.12)",
              border: "1px solid rgba(214,174,85,0.3)",
              color: gold,
              fontSize: 12,
            }}
          >
            <RefreshCw
              size={14}
              className={refreshing ? "spinner-border-sm" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div
          className="text-center py-5 rounded-4 mb-4"
          style={{
            background: "#151515",
            border: "1px solid #292929",
          }}
        >
          <div
            className="spinner-border"
            role="status"
            style={{ color: gold }}
          />
          <p className="text-secondary mt-3 mb-0" style={{ fontSize: 13 }}>
            Loading registered users from CaRz database...
          </p>
        </div>
      )}

      {/* Error */}
      {fetchError && (
        <div
          className="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 rounded-3 mb-4"
          style={{
            background: "rgba(231,76,60,0.1)",
            border: "1px solid rgba(231,76,60,0.3)",
            color: "#FF8585",
          }}
        >
          <div className="d-flex align-items-center gap-2">
            <AlertCircle size={18} />
            <span style={{ fontSize: 13 }}>{fetchError}</span>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fetchUsers(true)}
            style={{
              background: "#A83232",
              color: "#FFF",
              fontSize: 12,
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {statCards.map((stat) => (
          <div className="col-6 col-xl-3" key={stat.title}>
            <div
              className="admin-user-stat h-100 p-3 p-md-4 rounded-4"
              style={{
                background: "#151515",
                border: "1px solid #292929",
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-secondary" style={{ fontSize: 12 }}>
                  {stat.title}
                </span>

                <div
                  className="p-2 rounded-3"
                  style={{
                    background: `${stat.color}18`,
                    color: stat.color,
                  }}
                >
                  {stat.icon}
                </div>
              </div>

              <h3 className="fw-bold mb-0">{loading ? "—" : stat.value}</h3>

              <small className="text-secondary">Registered accounts</small>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div
        className="admin-users-content rounded-4 p-3 p-md-4"
        style={{
          background: "#151515",
          border: "1px solid #292929",
        }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">Platform Users</h5>
            <p className="text-secondary mb-0" style={{ fontSize: 12 }}>
              Search and review accounts registered on CaRz.
            </p>
          </div>

          <span
            className="px-3 py-2 rounded-3"
            style={{
              background: "rgba(214,174,85,0.1)",
              color: gold,
              fontSize: 12,
            }}
          >
            {filteredUsers.length} results
          </span>
        </div>

        {/* Filters */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-lg-5">
            <div
              className="d-flex align-items-center gap-2 px-3 rounded-3"
              style={{
                background: "#0C0C0C",
                border: "1px solid #303030",
                minHeight: 44,
              }}
            >
              <Search size={17} color="#888" />

              <input
                type="text"
                className="form-control border-0 shadow-none text-white"
                placeholder="Search name, email or phone..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{
                  background: "transparent",
                  fontSize: 13,
                }}
              />

              {search && (
                <button
                  type="button"
                  className="btn p-0"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} color="#999" />
                </button>
              )}
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <div className="position-relative">
              <Filter
                size={14}
                color={gold}
                className="position-absolute"
                style={{
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}
              />

              <select
                className="form-select text-white shadow-none"
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                style={{
                  backgroundColor: "#0C0C0C",
                  border: "1px solid #303030",
                  paddingLeft: 34,
                  minHeight: 44,
                  fontSize: 13,
                }}
              >
                <option value="All">All User Types</option>
                <option value="Customer">Customers</option>
                <option value="Dealer">Dealers</option>
                <option value="Driver">Drivers</option>
              </select>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <select
              className="form-select text-white shadow-none"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              style={{
                backgroundColor: "#0C0C0C",
                border: "1px solid #303030",
                minHeight: 44,
                fontSize: 13,
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="col-12 col-lg-1">
            <button
              type="button"
              className="btn w-100 h-100"
              onClick={() => {
                setSearch("");
                setRoleFilter("All");
                setStatusFilter("All");
              }}
              style={{
                background: "#252525",
                color: "#DDD",
                border: "1px solid #333",
                minHeight: 44,
                fontSize: 12,
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid #333",
                  color: "#858585",
                  fontSize: 11,
                  letterSpacing: 0.7,
                }}
              >
                <th className="py-3 text-nowrap">USER</th>
                <th className="py-3 text-nowrap">CONTACT</th>
                <th className="py-3 text-nowrap">USER TYPE</th>
                <th className="py-3 text-nowrap">JOINED</th>
                <th className="py-3 text-nowrap">STATUS</th>
                <th className="py-3 text-end">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: "1px solid #252525",
                      color: "#EAEAEA",
                      fontSize: 12,
                    }}
                  >
                    <td className="py-3">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 38,
                            height: 38,
                            background: "rgba(214,174,85,0.13)",
                            color: gold,
                            fontWeight: 700,
                          }}
                        >
                          {user.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <div className="fw-semibold text-nowrap">
                            {user.name}
                          </div>
                          <small className="text-secondary">
                            {user.location}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td className="py-3">
                      <div className="text-nowrap">{user.email}</div>
                      <small className="text-secondary">{user.phone}</small>
                    </td>

                    <td className="py-3">
                      <span
                        className="d-inline-flex align-items-center gap-1"
                        style={{
                          color: roleStyles[user.role].color,
                          fontSize: 11,
                        }}
                      >
                        {roleStyles[user.role].icon}
                        {user.role}
                      </span>
                    </td>

                    <td className="py-3 text-nowrap text-secondary">
                      {formatDate(user.joined)}
                    </td>

                    <td className="py-3">
                      <span
                        className="px-2 py-1 rounded-pill"
                        style={{
                          ...statusStyles[user.status],
                          fontSize: 10,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="py-3">
                      <div className="d-flex justify-content-end">
                        <button
                          type="button"
                          className="btn p-2"
                          title="View user"
                          onClick={() => setSelectedUser(user)}
                          style={{
                            background: "#242424",
                            color: gold,
                            border: "1px solid #383838",
                          }}
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!loading && paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-5">
                    <Users size={30} color="#666" className="mb-2" />
                    <p className="text-secondary mb-0">
                      {fetchError
                        ? "Users could not be loaded."
                        : users.length === 0
                          ? "No registered users found."
                          : "No users match your search."}
                    </p>
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-secondary">
                    Loading accounts...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
          <small className="text-secondary">
            Showing{" "}
            {filteredUsers.length === 0
              ? 0
              : (currentPage - 1) * itemsPerPage + 1}
            {" – "}
            {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of{" "}
            {filteredUsers.length} users
          </small>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn p-2"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              style={{
                background: "#242424",
                color: currentPage === 1 ? "#555" : gold,
                border: "1px solid #383838",
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <span style={{ fontSize: 12, color: "#CCC" }}>
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              className="btn p-2"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              style={{
                background: "#242424",
                color: currentPage === totalPages ? "#555" : gold,
                border: "1px solid #383838",
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(6px)",
            zIndex: 2000,
          }}
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-100 rounded-4 p-4"
            style={{
              maxWidth: 460,
              background: "#171717",
              border: "1px solid #383838",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">User Details</h5>

              <button
                type="button"
                className="btn p-1"
                onClick={() => setSelectedUser(null)}
                style={{ color: "#AAA" }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="text-center mb-4">
              <div
                className="rounded-circle mx-auto d-flex align-items-center justify-content-center mb-3"
                style={{
                  width: 65,
                  height: 65,
                  background: "rgba(214,174,85,0.15)",
                  color: gold,
                  fontSize: 25,
                  fontWeight: 700,
                }}
              >
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>

              <h5 className="fw-bold mb-1">{selectedUser.name}</h5>

              <span style={{ color: roleStyles[selectedUser.role].color }}>
                {selectedUser.role}
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              <div className="d-flex align-items-center gap-3">
                <Mail size={17} color={gold} />
                <span style={{ fontSize: 13 }}>{selectedUser.email}</span>
              </div>

              <div className="d-flex align-items-center gap-3">
                <Phone size={17} color={gold} />
                <span style={{ fontSize: 13 }}>{selectedUser.phone}</span>
              </div>

              <div className="d-flex align-items-center gap-3">
                <CalendarDays size={17} color={gold} />
                <span style={{ fontSize: 13 }}>
                  Joined {formatDate(selectedUser.joined)}
                </span>
              </div>

              <div className="d-flex align-items-center gap-3">
                <ShieldCheck size={17} color={gold} />
                <span style={{ fontSize: 13 }}>
                  Account status: {selectedUser.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn w-100 mt-4"
              onClick={() => setSelectedUser(null)}
              style={{
                background: "#292929",
                color: "#DDD",
                fontSize: 12,
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
