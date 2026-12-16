
const nodemailer = require("nodemailer");

// Configure Gmail SMTP transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Reusable email sending function
const sendEmail = async ({ to, subject, html }) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to,
            subject,
            html
        });

        console.log("Email sent successfully:", info.messageId);

        return {
            success: true,
            messageId: info.messageId
        };

    
    } catch (error) {
        console.error("Email Sending Failed!");
        console.error("Error Code:", error.code);
        console.error("Error Command:", error.command);
        console.error("Error Response:", error.response);
        console.error("Error Message:", error.message);
        console.error("Full Error:", error);

        return {
            success: false,
            message: error.message || error.code || "Unknown email error"
        };
    }
}

module.exports = sendEmail;
