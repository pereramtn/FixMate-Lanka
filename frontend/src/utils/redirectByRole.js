
const redirectByRole = (role, providerVerificationStatus) => {
    if (role === "admin") {
        return "/admin/dashboard";
    }

    if (role === "customer") {
        return "/customer/dashboard";
    }

    if (role === "provider") {

        if (providerVerificationStatus === "approved") {
            return "/provider/dashboard";
        }

        if (providerVerificationStatus === "pending") {
            return "/provider/application-pending";
        }

        if (providerVerificationStatus === "rejected") {
            return "/provider/application";
        }

        return "/provider/application";
    }

    return "/";
};

export default redirectByRole;
