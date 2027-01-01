
const User = require("../models/User");
const Booking = require("../models/Booking");
const Review = require("../models/Review");

// Convert date to UTC start of day
const parseStartDate = (value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) ? null : date;
};

// Convert date to exclusive UTC end of day
const parseEndDate = (value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) return null;

    date.setUTCDate(date.getUTCDate() + 1);
    return date;
};

// Generate report bucket keys
const generateBuckets = (startDate, endDate, groupBy) => {
    const buckets = [];
    const current = new Date(startDate);

    while (current < endDate) {
        let key;

        if (groupBy === "daily") {
            key = current.toISOString().slice(0, 10);
            current.setUTCDate(current.getUTCDate() + 1);
        } else if (groupBy === "yearly") {
            key = String(current.getUTCFullYear());
            current.setUTCFullYear(current.getUTCFullYear() + 1, 0, 1);
        } else {
            key = current.toISOString().slice(0, 7);
            current.setUTCMonth(current.getUTCMonth() + 1, 1);
        }

        if (!buckets.includes(key)) {
            buckets.push(key);
        }
    }

    return buckets;
};

// Get Admin Reports
const getAdminReports = async (req, res) => {
    try {
        const { startDate, endDate, groupBy = "monthly" } = req.query;

        const allowedGroups = ["daily", "monthly", "yearly"];

        if (!allowedGroups.includes(groupBy)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report grouping."
            });
        }

        let start;
        let end;

        if (startDate && endDate) {
            start = parseStartDate(startDate);
            end = parseEndDate(endDate);

            if (!start || !end || start >= end) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid date range."
                });
            }
        } else if (!startDate && !endDate) {
            // Default: Last 12 months
            const now = new Date();

            start = new Date(Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() - 11,
                1
            ));

            end = new Date(Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() + 1,
                1
            ));
        } else {
            return res.status(400).json({
                success: false,
                message: "Both startDate and endDate are required."
            });
        }

        const dateMatch = {
            createdAt: {
                $gte: start,
                $lt: end
            }
        };

        let dateFormat = "%Y-%m";

        if (groupBy === "daily") dateFormat = "%Y-%m-%d";
        if (groupBy === "yearly") dateFormat = "%Y";

        const [
            userStats,
            bookingStats,
            revenueStats,
            reviewStats,
            monthlyBookings,
            monthlyUsers,
            ratingDistribution
        ] = await Promise.all([

            // User statistics within selected date range
            User.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: null,
                        totalUsers: { $sum: 1 },

                        customers: {
                            $sum: {
                                $cond: [{ $eq: ["$role", "customer"] }, 1, 0]
                            }
                        },

                        providers: {
                            $sum: {
                                $cond: [{ $eq: ["$role", "provider"] }, 1, 0]
                            }
                        },

                        admins: {
                            $sum: {
                                $cond: [{ $eq: ["$role", "admin"] }, 1, 0]
                            }
                        },

                        activeUsers: {
                            $sum: {
                                $cond: [{ $eq: ["$accountStatus", "active"] }, 1, 0]
                            }
                        },

                        suspendedUsers: {
                            $sum: {
                                $cond: [{ $eq: ["$accountStatus", "suspended"] }, 1, 0]
                            }
                        }
                    }
                }
            ]),

            // Booking statistics within selected date range
            Booking.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Completed service value within selected date range
            Booking.aggregate([
                {
                    $match: {
                        ...dateMatch,
                        status: "completed",
                        agreedPrice: {
                            $type: "number",
                            $gt: 0
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: "$agreedPrice" },
                        bookingsWithPrice: { $sum: 1 },
                        averageServiceValue: { $avg: "$agreedPrice" }
                    }
                }
            ]),

            // Review statistics within selected date range
            Review.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: null,
                        totalReviews: { $sum: 1 },
                        averageRating: { $avg: "$rating" }
                    }
                }
            ]),

            // Bookings grouped by selected period
            Booking.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: dateFormat,
                                date: "$createdAt",
                                timezone: "UTC"
                            }
                        },

                        total: { $sum: 1 },

                        completed: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "completed"] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Users grouped by selected period
            User.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: dateFormat,
                                date: "$createdAt",
                                timezone: "UTC"
                            }
                        },
                        total: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Review rating distribution
            Review.aggregate([
                { $match: dateMatch },
                {
                    $group: {
                        _id: "$rating",
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        // Generate complete timeline, including zero-value periods
        const buckets = generateBuckets(start, end, groupBy);

        const monthlyData = buckets.map(key => {
            const booking = monthlyBookings.find(
                item => item._id === key
            );

            const user = monthlyUsers.find(
                item => item._id === key
            );

            return {
                month: key,
                bookings: booking?.total || 0,
                completedBookings: booking?.completed || 0,
                newUsers: user?.total || 0
            };
        });

        // Booking status summary
        const bookingStatus = {
            pending: 0,
            accepted: 0,
            rejected: 0,
            in_progress: 0,
            completed: 0,
            cancelled: 0
        };

        bookingStats.forEach(item => {
            bookingStatus[item._id] = item.count;
        });

        const totalBookings = bookingStats.reduce(
            (total, item) => total + item.count,
            0
        );

        // Rating distribution
        const ratings = [1, 2, 3, 4, 5].map(rating => ({
            rating,
            count: ratingDistribution.find(
                item => item._id === rating
            )?.count || 0
        }));

        res.status(200).json({
            success: true,

            filters: {
                startDate: start.toISOString().slice(0, 10),
                endDate: new Date(
                    end.getTime() - 86400000
                ).toISOString().slice(0, 10),
                groupBy
            },

            reports: {
                users: userStats[0] || {
                    totalUsers: 0,
                    customers: 0,
                    providers: 0,
                    admins: 0,
                    activeUsers: 0,
                    suspendedUsers: 0
                },

                bookings: {
                    totalBookings,
                    status: bookingStatus
                },

                revenue: revenueStats[0] || {
                    totalRevenue: 0,
                    bookingsWithPrice: 0,
                    averageServiceValue: 0
                },

                reviews: {
                    totalReviews: reviewStats[0]?.totalReviews || 0,
                    averageRating: Number(
                        (reviewStats[0]?.averageRating || 0).toFixed(2)
                    ),
                    ratingDistribution: ratings
                },

                monthlyData
            }
        });

    } catch (error) {
        console.error("Admin Reports Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to generate admin reports."
        });
    }
};

module.exports = {
    getAdminReports
};
