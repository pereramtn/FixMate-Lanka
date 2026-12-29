const redirectByRole = (role) => {
    const dashboardRoutes = {
        admin: "/admin/dashboard",
        provider: "/provider/dashboard",
        customer: "/customer/dashboard"
    };

    return dashboardRoutes[role] || "/";
};

export default redirectByRole;