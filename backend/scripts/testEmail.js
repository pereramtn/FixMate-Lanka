
require("dotenv").config();

const sendEmail = require("../utils/emailService");

const testEmail = async () => {
    console.log("Testing FixMate Lanka Email Service...");

    const result = await sendEmail({
        to: process.env.EMAIL_USER,
        subject: "FixMate Lanka - Email Test",
        html: `
            <h2>Welcome to FixMate Lanka!</h2>
            <p>Your email notification system is working successfully.</p>
            <p>Thank you for testing our email service.</p>
            <br>
            <strong>FixMate Lanka Team</strong>
        `
    });

    if (result.success) {
        console.log("Email Test Successful!");
    } else {
        console.log("Email Test Failed:", result.message);
    }
};

testEmail();
