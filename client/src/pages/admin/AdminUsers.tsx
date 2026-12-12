import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  Building2,
  CarFront,
  Eye,
  Ban,
  CheckCircle2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  Filter,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";

type UserRole = "Customer" | "Dealer" | "Driver";
type UserStatus = "Active" | "Suspended" | "Pending";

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

const initialUsers: AdminUser[] = [
  {
    id: 1,
    name: "James Mwangi",
    email: "james@example.com",
    phone: "+254 712 345 678",
    role: "Customer",
    status: "Active",
    joined: "2026-11-12",
    location: "Nairobi",
  },
  {
    id: 2,
    name: "Grace Wanjiku",
    email: "grace@example.com",
    phone: "+254 723 456 789",
    role: "Dealer",
    status: "Active",
    joined: "2026-10-24",
    location: "Nakuru",
  },
  {
    id: 3,
    name: "Peter Kamau",
    email: "peter@example.com",
    phone: "+254 734 567 890",
    role: "Driver",
    status: "Pending",
    joined: "2026-12-01",
    location: "Thika",
  },
  {
    id: 4,
    name: "Mary Njeri",
    email: "mary@example.com",
    phone: "+254 745 678 901",
    role: "Customer",
    status: "Active",
    joined: "2026-09-15",
    location: "Kutus",
  },
  {
    id: 5,
    name: "AutoWorld Kenya",
    email: "sales@autoworld.co.ke",
    phone: "+254 756 789 012",
    role: "Dealer",
    status: "Suspended",
    joined: "2026-08-18",
    location: "Mombasa",
  },
  {
    id: 6,
    name: "David Otieno",
    email: "david@example.com",
    phone: "+254 767 890 123",
    role: "Driver",
    status: "Active",
    joined: "2026-11-29",
    location: "Eldoret",
  },
  {
    id: 7,
    name: "Sarah Achieng",
    email: "sarah@example.com",
    phone: "+254 778 901 234",
    role: "Customer",
    status: "Pending",
    joined: "2026-12-03",
    location: "Kisumu",
  },
  {
    id: 8,
    name: "Prime Motors",
    email: "info@primemotors.co.ke",
    phone: "+254 789 012 345",
    role: "Dealer",
    status: "Active",
    joined: "2026-07-20",
    location: "Nairobi",
  },
  {
    id: 9,
    name: "Brian Kiptoo",
    email: "brian@example.com",
    phone: "+254 790 123 456",
    role: "Driver",
    status: "Active",
    joined: "2026-10-09",
    location: "Kericho",
  },
  {
    id: 10,
    name: "Lucy Wambui",
    email: "lucy@example.com",
    phone: "+254 701 234 567",
    role: "Customer",
    status: "Suspended",
    joined: "2026-09-28",
    location: "Nyeri",
  },
  {
    id: 11,
    name: "Elite Cars Ltd",
    email: "hello@elitecars.co.ke",
    phone: "+254 702 345 678",
    role: "Dealer",
    status: "Pending",
    joined: "2026-12-05",
    location: "Nairobi",
  },
  {
    id: 12,
    name: "Samuel Maina",
    email: "samuel@example.com",
    phone: "+254 703 456 789",
    role: "Driver",
    status: "Active",
    joined: "2026-11-05",
    location: "Embu",
  },
];

const statusStyles: Record<UserStatus, React.CSSProperties> = {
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
  Pending: {
    color: "#E8C56C",
    background: "rgba(214, 174, 85, 0.12)",
    border: "1px solid rgba(214, 174, 85, 0.2)",
  },
};

const roleStyles: Record<UserRole, { color: string; icon: React.ReactNode }> = {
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

  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const itemsPerPage = 8;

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

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase();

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

  const counts = {
    total: users.length,
    customers: users.filter((user) => user.role === "Customer").length,
    dealers: users.filter((user) => user.role === "Dealer").length,
    drivers: users.filter((user) => user.role === "Driver").length,
  };

  const toggleStatus = (id: number) => {
    setUsers((previous) =>
      previous.map((user) => {
        if (user.id !== id) return user;

        return {
          ...user,
          status: user.status === "Suspended" ? "Active" : "Suspended",
        };
      }),
    );

    setSelectedUser(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    setUsers((previous) =>
      previous.filter((user) => user.id !== deleteTarget.id),
    );

    setDeleteTarget(null);
    setSelectedUser(null);
  };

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
            style={{ color: gold, fontSize: 12, letterSpacing: 2 }}
          >
            <ShieldCheck size={15} />
            ADMINISTRATION / USERS
          </div>

          <h3 className="fw-bold mb-1">User Management</h3>

          <p className="mb-0 text-secondary" style={{ fontSize: 13 }}>
            Manage customer, dealer and driver accounts across CaRz.
          </p>
        </div>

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
      </div>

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

              <h3 className="fw-bold mb-0">{stat.value}</h3>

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
              Search, review and manage registered accounts.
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
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="col-12 col-lg-1">
            <button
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
              {paginatedUsers.map((user) => (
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
                    {new Date(user.joined).toLocaleDateString("en-KE", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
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
                    <div className="d-flex justify-content-end gap-2">
                      <button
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

                      <button
                        className="btn p-2"
                        title={
                          user.status === "Suspended"
                            ? "Reactivate user"
                            : "Suspend user"
                        }
                        onClick={() => toggleStatus(user.id)}
                        style={{
                          background: "#242424",
                          color:
                            user.status === "Suspended" ? "#65D6A0" : "#FF8585",
                          border: "1px solid #383838",
                        }}
                      >
                        {user.status === "Suspended" ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Ban size={15} />
                        )}
                      </button>

                      <button
                        className="btn p-2"
                        title="Delete user"
                        onClick={() => setDeleteTarget(user)}
                        style={{
                          background: "#242424",
                          color: "#FF8585",
                          border: "1px solid #383838",
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-5">
                    <Users size={30} color="#666" className="mb-2" />
                    <p className="text-secondary mb-0">
                      No users match your search.
                    </p>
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
                {selectedUser.name.charAt(0)}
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
                  Joined {selectedUser.joined}
                </span>
              </div>

              <div className="d-flex align-items-center gap-3">
                <ShieldCheck size={17} color={gold} />
                <span style={{ fontSize: 13 }}>
                  Account status: {selectedUser.status}
                </span>
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                className="btn flex-grow-1"
                onClick={() => toggleStatus(selectedUser.id)}
                style={{
                  background:
                    selectedUser.status === "Suspended" ? "#1C4934" : "#512727",
                  color: "#FFF",
                  fontSize: 12,
                }}
              >
                {selectedUser.status === "Suspended"
                  ? "Reactivate Account"
                  : "Suspend Account"}
              </button>

              <button
                className="btn"
                onClick={() => {
                  setDeleteTarget(selectedUser);
                }}
                style={{
                  background: "#292020",
                  color: "#FF8585",
                  fontSize: 12,
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(6px)",
            zIndex: 2100,
          }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="rounded-4 p-4 w-100"
            style={{
              maxWidth: 390,
              background: "#191919",
              border: "1px solid #383838",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{
                width: 50,
                height: 50,
                background: "rgba(231,76,60,0.13)",
                color: "#FF8585",
              }}
            >
              <Trash2 size={22} />
            </div>

            <h5 className="fw-bold text-center mb-2">Delete User?</h5>

            <p
              className="text-secondary text-center mb-4"
              style={{ fontSize: 13 }}
            >
              Are you sure you want to delete{" "}
              <strong className="text-white">{deleteTarget.name}</strong>? This
              action cannot be undone.
            </p>

            <div className="d-flex gap-2">
              <button
                className="btn flex-grow-1"
                onClick={() => setDeleteTarget(null)}
                style={{
                  background: "#292929",
                  color: "#DDD",
                }}
              >
                Cancel
              </button>

              <button
                className="btn flex-grow-1"
                onClick={confirmDelete}
                style={{
                  background: "#A83232",
                  color: "#FFF",
                }}
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
