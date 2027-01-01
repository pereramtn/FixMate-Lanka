
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaUsers,
    FaUser,
    FaUserTie,
    FaSyncAlt,
    FaEye,
    FaBan,
    FaCheckCircle,
    FaChevronLeft,
    FaChevronRight
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ManageUsers.css";

function ManageUsers() {

    const { token } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);

    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = async () => {

        try {

            setLoading(true);

            const response = await api.get("/admin/users", {
                params: {
                    role,
                    status,
                    page,
                    limit: 10
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setUsers(response.data.users || []);
            setTotalPages(response.data.totalPages || 1);
            setTotalUsers(response.data.totalUsers || 0);

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Unable to Load Users",
                text: error.response?.data?.message || "Something went wrong."
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {

        if (token) {
            fetchUsers();
        }

    }, [token, role, status, page]);

    const handleStatusChange = async (user) => {

        const newStatus =
            user.accountStatus === "active" ? "suspended" : "active";

        const result = await Swal.fire({
            title: `${newStatus === "suspended" ? "Suspend" : "Activate"} Account?`,
            text: `Are you sure you want to ${newStatus} ${user.fullName}'s account?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Continue",
            cancelButtonText: "Cancel",
            confirmButtonColor: newStatus === "suspended" ? "#DC3545" : "#198754"
        });

        if (!result.isConfirmed) return;

        try {

            await api.patch(
                `/admin/users/${user._id}/status`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            Swal.fire({
                icon: "success",
                title: "Success",
                text: `User account ${newStatus} successfully.`,
                timer: 1800,
                showConfirmButton: false
            });

            setSelectedUser(null);
            fetchUsers();

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: error.response?.data?.message || "Unable to update account."
            });

        }
    };

    const filteredUsers = users.filter((user) => {

        const keyword = search.toLowerCase();

        return (
            user.fullName?.toLowerCase().includes(keyword) ||
            user.email?.toLowerCase().includes(keyword) ||
            user.phone?.toLowerCase().includes(keyword)
        );

    });

    const formatDate = (date) => {

        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (

        <div className="admin-users-page">

            <div className="admin-users-header">

                <div>
                    <h2>Manage Users</h2>
                    <p>Manage customer and service provider accounts.</p>
                </div>

                <button
                    className="users-refresh-btn"
                    onClick={fetchUsers}
                >
                    <FaSyncAlt />
                    Refresh
                </button>

            </div>


            {/* STATISTICS */}

            <div className="users-summary">

                <div className="users-summary-card">
                    <div className="users-summary-icon">
                        <FaUsers />
                    </div>

                    <div>
                        <h3>{totalUsers}</h3>
                        <p>Total Users</p>
                    </div>
                </div>

                <div className="users-summary-card">
                    <div className="users-summary-icon customer-icon">
                        <FaUser />
                    </div>

                    <div>
                        <h3>
                            {users.filter(user => user.role === "customer").length}
                        </h3>
                        <p>Customers on Page</p>
                    </div>
                </div>

                <div className="users-summary-card">
                    <div className="users-summary-icon provider-icon">
                        <FaUserTie />
                    </div>

                    <div>
                        <h3>
                            {users.filter(user => user.role === "provider").length}
                        </h3>
                        <p>Providers on Page</p>
                    </div>
                </div>

            </div>


            {/* FILTERS */}

            <div className="users-toolbar">

                <div className="users-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search name, email or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={role}
                    onChange={(e) => {
                        setRole(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Roles</option>
                    <option value="customer">Customers</option>
                    <option value="provider">Providers</option>
                </select>

                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>

            </div>


            {/* TABLE */}

            <div className="users-table-container">

                <div className="users-table-heading">
                    <h3>All Users</h3>
                    <span>{totalUsers} users found</span>
                </div>

                {loading ? (

                    <div className="users-loading">
                        <div className="users-spinner"></div>
                        <p>Loading users...</p>
                    </div>

                ) : filteredUsers.length === 0 ? (

                    <div className="users-empty">
                        <FaUsers />
                        <h3>No Users Found</h3>
                        <p>Try changing your search or filters.</p>
                    </div>

                ) : (

                    <div className="users-table-scroll">

                        <table className="users-table">

                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Contact</th>
                                    <th>Role</th>
                                    <th>Joined Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredUsers.map((user) => (

                                    <tr key={user._id}>

                                        <td>
                                            <div className="users-user-info">

                                                <div className="users-avatar">
                                                    {user.fullName?.charAt(0).toUpperCase()}
                                                </div>

                                                <div>
                                                    <strong>{user.fullName}</strong>
                                                    <small>{user.email}</small>
                                                </div>

                                            </div>
                                        </td>

                                        <td>{user.phone || "N/A"}</td>

                                        <td>
                                            <span className={`users-role ${user.role}`}>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td>{formatDate(user.createdAt)}</td>

                                        <td>
                                            <span className={`users-status ${user.accountStatus}`}>
                                                {user.accountStatus}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="users-actions">

                                                <button
                                                    className="users-view-btn"
                                                    title="View Details"
                                                    onClick={() => setSelectedUser(user)}
                                                >
                                                    <FaEye />
                                                </button>

                                                <button
                                                    className={
                                                        user.accountStatus === "active"
                                                            ? "users-suspend-btn"
                                                            : "users-activate-btn"
                                                    }
                                                    title={
                                                        user.accountStatus === "active"
                                                            ? "Suspend User"
                                                            : "Activate User"
                                                    }
                                                    onClick={() => handleStatusChange(user)}
                                                >
                                                    {user.accountStatus === "active"
                                                        ? <FaBan />
                                                        : <FaCheckCircle />}
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* PAGINATION */}

                {!loading && totalUsers > 0 && (

                    <div className="users-pagination">

                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <div>

                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(prev => prev - 1)}
                            >
                                <FaChevronLeft />
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(prev => prev + 1)}
                            >
                                <FaChevronRight />
                            </button>

                        </div>

                    </div>

                )}

            </div>


            {/* USER DETAILS MODAL */}

            {selectedUser && (

                <div
                    className="users-modal-overlay"
                    onClick={() => setSelectedUser(null)}
                >

                    <div
                        className="users-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="users-modal-header">
                            <h3>User Details</h3>

                            <button onClick={() => setSelectedUser(null)}>
                                &times;
                            </button>
                        </div>

                        <div className="users-modal-body">

                            <div className="users-modal-avatar">
                                {selectedUser.fullName?.charAt(0).toUpperCase()}
                            </div>

                            <h3>{selectedUser.fullName}</h3>
                            <p>{selectedUser.email}</p>

                            <div className="users-detail-grid">

                                <div>
                                    <label>Phone</label>
                                    <strong>{selectedUser.phone || "N/A"}</strong>
                                </div>

                                <div>
                                    <label>Role</label>
                                    <strong>{selectedUser.role}</strong>
                                </div>

                                <div>
                                    <label>Account Status</label>
                                    <strong>{selectedUser.accountStatus}</strong>
                                </div>

                                <div>
                                    <label>Joined Date</label>
                                    <strong>{formatDate(selectedUser.createdAt)}</strong>
                                </div>

                                {selectedUser.role === "provider" && (
                                    <div>
                                        <label>Provider Verification</label>
                                        <strong>
                                            {selectedUser.providerVerificationStatus || "N/A"}
                                        </strong>
                                    </div>
                                )}

                            </div>

                        </div>

                        <div className="users-modal-footer">

                            <button
                                className="users-close-btn"
                                onClick={() => setSelectedUser(null)}
                            >
                                Close
                            </button>

                            <button
                                className={
                                    selectedUser.accountStatus === "active"
                                        ? "users-suspend-btn"
                                        : "users-activate-btn"
                                }
                                onClick={() => handleStatusChange(selectedUser)}
                            >
                                {selectedUser.accountStatus === "active"
                                    ? "Suspend Account"
                                    : "Activate Account"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ManageUsers;
