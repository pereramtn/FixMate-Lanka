
import { useCallback, useEffect, useState } from "react";

import {
    FaUsers,
    FaUserTie,
    FaCalendarCheck,
    FaMoneyBillWave,
    FaStar,
    FaSyncAlt,
    FaChartBar,
    FaChartPie,
    FaFilter,
    FaCalendarAlt,
    FaRedo
} from "react-icons/fa";

import api from "../../services/api";
import "./Reports.css";

const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getDateRange = (type) => {
    const end = new Date();
    const start = new Date();

    if (type === "daily") {
        start.setDate(start.getDate() - 29);
    } else if (type === "monthly") {
        start.setDate(1);
        start.setMonth(start.getMonth() - 11);
    } else if (type === "yearly") {
        start.setMonth(0, 1);
        start.setFullYear(start.getFullYear() - 4);
    }

    const format = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    return {
        startDate: format(start),
        endDate: format(end)
    };
};

const Reports = () => {
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [period, setPeriod] = useState("monthly");
    const [groupBy, setGroupBy] = useState("monthly");

    const [startDate, setStartDate] = useState(
        getDateRange("monthly").startDate
    );

    const [endDate, setEndDate] = useState(
        getDateRange("monthly").endDate
    );

    const [appliedFilters, setAppliedFilters] = useState({
        ...getDateRange("monthly"),
        groupBy: "monthly"
    });

    const [filterError, setFilterError] = useState("");

    const fetchReports = useCallback(async (filters) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/reports", {
                params: {
                    startDate: filters.startDate,
                    endDate: filters.endDate,
                    groupBy: filters.groupBy
                }
            });

            setReports(response.data.reports);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load reports. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReports(appliedFilters);
    }, [fetchReports, appliedFilters]);

    // Change preset
    const handlePeriodChange = (value) => {
        setPeriod(value);
        setFilterError("");

        if (value !== "custom") {
            const range = getDateRange(value);

            setStartDate(range.startDate);
            setEndDate(range.endDate);
            setGroupBy(value);

            setAppliedFilters({
                ...range,
                groupBy: value
            });
        }
    };

    // Apply custom filters
    const handleApplyFilters = (event) => {
        event.preventDefault();
        setFilterError("");

        if (!startDate || !endDate) {
            setFilterError("Please select both start and end dates.");
            return;
        }

        if (startDate > endDate) {
            setFilterError("Start date cannot be after end date.");
            return;
        }

        if (endDate > getToday()) {
            setFilterError("End date cannot be in the future.");
            return;
        }

        const first = new Date(`${startDate}T00:00:00`);
        const last = new Date(`${endDate}T00:00:00`);

        const days = Math.ceil(
            (last - first) / (1000 * 60 * 60 * 24)
        ) + 1;

        if (groupBy === "daily" && days > 366) {
            setFilterError("Daily reports can cover up to 366 days.");
            return;
        }

        if (groupBy === "monthly" && days > 3660) {
            setFilterError("Monthly reports can cover up to 10 years.");
            return;
        }

        if (groupBy === "yearly" && days > 36525) {
            setFilterError("Yearly reports can cover up to 100 years.");
            return;
        }

        setPeriod("custom");

        setAppliedFilters({
            startDate,
            endDate,
            groupBy
        });
    };

    const handleResetFilters = () => {
        const range = getDateRange("monthly");

        setPeriod("monthly");
        setGroupBy("monthly");
        setStartDate(range.startDate);
        setEndDate(range.endDate);
        setFilterError("");

        setAppliedFilters({
            ...range,
            groupBy: "monthly"
        });
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            maximumFractionDigits: 0
        }).format(value || 0);
    };

    const formatPeriod = (value) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return new Date(`${value}T00:00:00`).toLocaleDateString(
                "en-GB",
                { day: "2-digit", month: "short" }
            );
        }

        if (/^\d{4}-\d{2}$/.test(value)) {
            const [year, month] = value.split("-");

            return new Date(
                Number(year),
                Number(month) - 1,
                1
            ).toLocaleDateString("en-US", {
                month: "short",
                year: "2-digit"
            });
        }

        return value;
    };

    const formatFullDate = (value) => {
        return new Date(`${value}T00:00:00`).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    const statusLabels = {
        pending: "Pending",
        accepted: "Accepted",
        rejected: "Rejected",
        in_progress: "In Progress",
        completed: "Completed",
        cancelled: "Cancelled"
    };

    const statusColors = {
        pending: "#F4A340",
        accepted: "#3498DB",
        rejected: "#DC3545",
        in_progress: "#8E44AD",
        completed: "#198754",
        cancelled: "#81746D"
    };

    const handleRefresh = () => {
        fetchReports(appliedFilters);
    };

    if (loading) {
        return (
            <div className="reports-loading">
                <div className="reports-spinner"></div>
                <p>Loading reports...</p>
            </div>
        );
    }

    if (error && !reports) {
        return (
            <div className="reports-error">
                <p>{error}</p>

                <button onClick={handleRefresh}>
                    <FaSyncAlt /> Try Again
                </button>
            </div>
        );
    }

    if (!reports) return null;

    const {
        users,
        bookings,
        revenue,
        reviews,
        monthlyData = []
    } = reports;

    const maxBookings = Math.max(
        ...monthlyData.map(item => item.bookings),
        1
    );

    const maxUsers = Math.max(
        ...monthlyData.map(item => item.newUsers),
        1
    );

    const totalStatusBookings = bookings.totalBookings || 1;

    return (
        <div className="admin-reports">

            {/* Header */}
            <div className="reports-header">
                <div>
                    <span className="reports-eyebrow">
                        ADMINISTRATION
                    </span>

                    <h2>Reports & Analytics</h2>

                    <p>
                        Monitor FixMate Lanka platform performance
                        and business activities.
                    </p>
                </div>

                <button
                    className="reports-refresh-btn"
                    onClick={handleRefresh}
                >
                    <FaSyncAlt />
                    Refresh Reports
                </button>
            </div>

            {/* Date Filters */}
            <div className="reports-filter-panel">

                <div className="reports-filter-heading">
                    <div>
                        <h3>
                            <FaFilter /> Report Filters
                        </h3>

                        <p>
                            Select a period or customize your date range.
                        </p>
                    </div>
                </div>

                <div className="reports-period-buttons">
                    {[
                        { value: "daily", label: "Daily" },
                        { value: "monthly", label: "Monthly" },
                        { value: "yearly", label: "Yearly" },
                        { value: "custom", label: "Custom Range" }
                    ].map(item => (
                        <button
                            key={item.value}
                            type="button"
                            className={
                                period === item.value ? "active" : ""
                            }
                            onClick={() => handlePeriodChange(item.value)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <form
                    className="reports-filter-form"
                    onSubmit={handleApplyFilters}
                >
                    <div className="reports-filter-field">
                        <label>
                            <FaCalendarAlt /> Start Date
                        </label>

                        <input
                            type="date"
                            value={startDate}
                            max={getToday()}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                setPeriod("custom");
                            }}
                            required
                        />
                    </div>

                    <div className="reports-filter-field">
                        <label>
                            <FaCalendarAlt /> End Date
                        </label>

                        <input
                            type="date"
                            value={endDate}
                            min={startDate}
                            max={getToday()}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setPeriod("custom");
                            }}
                            required
                        />
                    </div>

                    <div className="reports-filter-field">
                        <label>Chart Grouping</label>

                        <select
                            value={groupBy}
                            onChange={(e) => {
                                setGroupBy(e.target.value);
                                setPeriod("custom");
                            }}
                        >
                            <option value="daily">Daily</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                        </select>
                    </div>

                    <div className="reports-filter-actions">
                        <button
                            type="submit"
                            className="reports-apply-btn"
                        >
                            <FaFilter /> Apply Filters
                        </button>

                        <button
                            type="button"
                            className="reports-reset-btn"
                            onClick={handleResetFilters}
                        >
                            <FaRedo /> Reset
                        </button>
                    </div>
                </form>

                {filterError && (
                    <p className="reports-filter-error">
                        {filterError}
                    </p>
                )}

                {error && (
                    <p className="reports-filter-error">
                        {error}
                    </p>
                )}

                <div className="reports-selected-range">
                    <span>Showing report:</span>

                    <strong>
                        {formatFullDate(appliedFilters.startDate)}
                        {" - "}
                        {formatFullDate(appliedFilters.endDate)}
                    </strong>

                    <span className="reports-range-type">
                        {appliedFilters.groupBy.toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Overview */}
            <div className="reports-section-heading">
                <h3>Platform Overview</h3>
                <span>Based on selected date range</span>
            </div>

            <div className="reports-stats-grid">

                <div className="report-stat-card">
                    <div className="report-stat-icon brown">
                        <FaUsers />
                    </div>

                    <div>
                        <p>New Users</p>
                        <h3>{users.totalUsers}</h3>
                        <span>{users.activeUsers} active accounts</span>
                    </div>
                </div>

                <div className="report-stat-card">
                    <div className="report-stat-icon orange">
                        <FaUserTie />
                    </div>

                    <div>
                        <p>New Providers</p>
                        <h3>{users.providers}</h3>
                        <span>Provider registrations</span>
                    </div>
                </div>

                <div className="report-stat-card">
                    <div className="report-stat-icon green">
                        <FaCalendarCheck />
                    </div>

                    <div>
                        <p>Total Bookings</p>
                        <h3>{bookings.totalBookings}</h3>
                        <span>
                            {bookings.status.completed} completed
                        </span>
                    </div>
                </div>

                <div className="report-stat-card">
                    <div className="report-stat-icon purple">
                        <FaMoneyBillWave />
                    </div>

                    <div>
                        <p>Completed Service Value</p>
                        <h3 className="report-currency">
                            {formatCurrency(revenue.totalRevenue)}
                        </h3>
                        <span>
                            {revenue.bookingsWithPrice} priced bookings
                        </span>
                    </div>
                </div>

                <div className="report-stat-card">
                    <div className="report-stat-icon yellow">
                        <FaStar />
                    </div>

                    <div>
                        <p>Average Rating</p>
                        <h3>{reviews.averageRating} / 5</h3>
                        <span>{reviews.totalReviews} reviews</span>
                    </div>
                </div>

                <div className="report-stat-card">
                    <div className="report-stat-icon blue">
                        <FaUsers />
                    </div>

                    <div>
                        <p>New Customers</p>
                        <h3>{users.customers}</h3>
                        <span>Customer registrations</span>
                    </div>
                </div>

            </div>

            {/* Charts */}
            <div className="reports-charts-grid">

                {/* Booking Chart */}
                <div className="reports-panel">
                    <div className="reports-panel-header">
                        <div>
                            <h3>
                                <FaChartBar /> Booking Activity
                            </h3>

                            <p>
                                Bookings by selected {groupBy} period
                            </p>
                        </div>
                    </div>

                    <div className="monthly-chart">
                        {monthlyData.map(item => (
                            <div
                                className="monthly-chart-item"
                                key={item.month}
                                title={`${item.bookings} bookings`}
                            >
                                <span className="chart-value">
                                    {item.bookings}
                                </span>

                                <div className="chart-bar-area">
                                    <div
                                        className="chart-bar"
                                        style={{
                                            height: `${(item.bookings / maxBookings) * 100}%`
                                        }}
                                    />
                                </div>

                                <span className="chart-label">
                                    {formatPeriod(item.month)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="chart-legend">
                        <span className="legend-dot booking-dot"></span>
                        Total bookings
                    </div>
                </div>

                {/* Booking Status */}
                <div className="reports-panel">
                    <div className="reports-panel-header">
                        <div>
                            <h3>
                                <FaChartPie /> Booking Status
                            </h3>

                            <p>Selected period distribution</p>
                        </div>
                    </div>

                    <div className="booking-status-list">
                        {Object.entries(bookings.status).map(
                            ([status, count]) => (
                                <div
                                    className="booking-status-item"
                                    key={status}
                                >
                                    <div className="status-item-info">
                                        <span
                                            className="status-color-dot"
                                            style={{
                                                background: statusColors[status]
                                            }}
                                        />

                                        <span>
                                            {statusLabels[status]}
                                        </span>
                                    </div>

                                    <div className="status-item-progress">
                                        <div className="status-progress-track">
                                            <div
                                                className="status-progress-fill"
                                                style={{
                                                    width: `${(count / totalStatusBookings) * 100}%`,
                                                    background: statusColors[status]
                                                }}
                                            />
                                        </div>

                                        <strong>{count}</strong>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>

                {/* User Growth */}
                <div className="reports-panel">
                    <div className="reports-panel-header">
                        <div>
                            <h3>
                                <FaChartBar /> User Growth
                            </h3>

                            <p>
                                Registrations by selected {groupBy} period
                            </p>
                        </div>
                    </div>

                    <div className="monthly-chart">
                        {monthlyData.map(item => (
                            <div
                                className="monthly-chart-item"
                                key={item.month}
                                title={`${item.newUsers} new users`}
                            >
                                <span className="chart-value">
                                    {item.newUsers}
                                </span>

                                <div className="chart-bar-area">
                                    <div
                                        className="chart-bar user-growth-bar"
                                        style={{
                                            height: `${(item.newUsers / maxUsers) * 100}%`
                                        }}
                                    />
                                </div>

                                <span className="chart-label">
                                    {formatPeriod(item.month)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="chart-legend">
                        <span className="legend-dot user-dot"></span>
                        New registrations
                    </div>
                </div>

                {/* Ratings */}
                <div className="reports-panel">
                    <div className="reports-panel-header">
                        <div>
                            <h3>
                                <FaStar /> Customer Ratings
                            </h3>

                            <p>Review distribution</p>
                        </div>
                    </div>

                    <div className="rating-summary">
                        <strong>{reviews.averageRating}</strong>

                        <div>
                            <div className="rating-stars">★★★★★</div>

                            <span>
                                {reviews.totalReviews} total reviews
                            </span>
                        </div>
                    </div>

                    <div className="rating-distribution">
                        {reviews.ratingDistribution
                            .slice()
                            .reverse()
                            .map(item => (
                                <div
                                    className="rating-row"
                                    key={item.rating}
                                >
                                    <span>{item.rating} ★</span>

                                    <div className="rating-track">
                                        <div
                                            className="rating-fill"
                                            style={{
                                                width: `${
                                                    reviews.totalReviews
                                                        ? (item.count / reviews.totalReviews) * 100
                                                        : 0
                                                }%`
                                            }}
                                        />
                                    </div>

                                    <strong>{item.count}</strong>
                                </div>
                            ))}
                    </div>
                </div>

            </div>

            {/* Monthly / Daily / Yearly Table */}
            <div className="reports-panel monthly-table-panel">
                <div className="reports-panel-header">
                    <div>
                        <h3>Performance Details</h3>

                        <p>
                            Detailed {groupBy} report
                        </p>
                    </div>
                </div>

                <div className="reports-table-wrapper">
                    <table className="reports-table">
                        <thead>
                            <tr>
                                <th>Period</th>
                                <th>New Users</th>
                                <th>Total Bookings</th>
                                <th>Completed Bookings</th>
                            </tr>
                        </thead>

                        <tbody>
                            {monthlyData.length > 0 ? (
                                monthlyData.slice().reverse().map(item => (
                                    <tr key={item.month}>
                                        <td>
                                            {formatPeriod(item.month)}
                                        </td>

                                        <td>{item.newUsers}</td>

                                        <td>{item.bookings}</td>

                                        <td>{item.completedBookings}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4">
                                        No records found for this period.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <p className="reports-note">
                * Completed Service Value is calculated from agreed prices
                of completed bookings with a recorded price. It is not
                platform revenue or profit.
                <br />
                * User, booking and review statistics are based on their
                respective creation dates.
            </p>

        </div>
    );
};

export default Reports;
