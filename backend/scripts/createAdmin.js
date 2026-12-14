
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        // Check required environment variables
        const {
            ADMIN_NAME,
            ADMIN_EMAIL,
            ADMIN_PHONE,
            ADMIN_PASSWORD,
            MONGO_URI
        } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE ||
            !ADMIN_PASSWORD || !MONGO_URI) {
            throw new Error("Missing required admin environment variables.");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must contain at least 12 characters.");
        }

        await mongoose.connect(MONGO_URI);

        const email = ADMIN_EMAIL.toLowerCase().trim();

        // Check whether this account already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role === "admin") {
                console.log("Admin account already exists.");
            } else {
                console.log("This email belongs to a non-admin account.");
            }

            return;
        }

        // Create admin account
        // Password is automatically hashed by the User model.
        const admin = await User.create({
            fullName: ADMIN_NAME,
            email,
            phone: ADMIN_PHONE,
            password: ADMIN_PASSWORD,
            role: "admin",
            accountStatus: "active",
            providerVerificationStatus: "not_applicable"
        });

        console.log("--------------------------------");
        console.log("ADMIN ACCOUNT CREATED");
        console.log("--------------------------------");
        console.log(`Name: ${admin.fullName}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Role: ${admin.role}`);
        console.log("--------------------------------");

    } catch (error) {
        console.error("Admin Creation Failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
