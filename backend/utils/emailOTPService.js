
const crypto = require("crypto");
const EmailOTP = require("../models/EmailOTP");
const sendEmail = require("./emailService");

// Generate secure 6-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP
const hashOTP = (otp) => {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
};

// Send Registration OTP
const sendRegistrationOTP = async (email) => {
    const normalizedEmail = email.toLowerCase().trim();

    const existingOTP = await EmailOTP.findOne({
        email: normalizedEmail,
        purpose: "registration"
    });

    // 60-second resend cooldown
    if (existingOTP) {
        const elapsed =
            Date.now() - existingOTP.lastSentAt.getTime();

        if (elapsed < 60000) {
            const remaining = Math.ceil(
                (60000 - elapsed) / 1000
            );

            return {
                success: false,
                message: `Please wait ${remaining} seconds before requesting another OTP.`
            };
        }
    }

    const otp = generateOTP();
    const otpHash = hashOTP(otp);

    const expiresAt = new Date(
        Date.now() + 5 * 60 * 1000
    );

    // Send email before replacing the previous OTP
    const emailResult = await sendEmail({
        to: normalizedEmail,
        subject: "FixMate Lanka - Email Verification OTP",
        html: `
            <div style="
                max-width:550px;
                margin:auto;
                padding:30px;
                font-family:Arial,sans-serif;
                background:#F8F5F1;
                border-radius:12px;
            ">
                <div style="
                    background:#24140F;
                    padding:25px;
                    text-align:center;
                    border-radius:10px;
                ">
                    <h2 style="color:#FFFFFF;">
                        FixMate
                        <span style="color:#F4A340;">Lanka</span>
                    </h2>
                </div>

                <div style="padding:25px 10px;">
                    <h2 style="color:#24140F;">
                        Verify Your Email
                    </h2>

                    <p style="color:#5D5049;line-height:1.7;">
                        Thank you for registering with FixMate Lanka.
                        Use the verification code below.
                    </p>

                    <div style="
                        margin:25px 0;
                        padding:20px;
                        text-align:center;
                        background:#FFFFFF;
                        border:1px dashed #A65324;
                        border-radius:10px;
                    ">
                        <h1 style="
                            color:#A65324;
                            letter-spacing:10px;
                            font-size:32px;
                        ">
                            ${otp}
                        </h1>
                    </div>

                    <p style="color:#81746D;">
                        This OTP expires in 5 minutes.
                    </p>

                    <p style="color:#81746D;font-size:13px;">
                        If you did not request this code,
                        please ignore this email.
                    </p>
                </div>

                <div style="
                    border-top:1px solid #E9DED5;
                    padding-top:15px;
                    text-align:center;
                    color:#81746D;
                    font-size:12px;
                ">
                    © ${new Date().getFullYear()} FixMate Lanka.
                    All rights reserved.
                </div>
            </div>
        `
    });

    if (!emailResult.success) {
        return {
            success: false,
            message: "Unable to send verification email. Please try again."
        };
    }

    // Save the new hashed OTP after successful email delivery
    await EmailOTP.findOneAndUpdate(
        {
            email: normalizedEmail,
            purpose: "registration"
        },
        {
            $set: {
                otpHash,
                expiresAt,
                attempts: 0,
                lastSentAt: new Date()
            }
        },
        {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
        }
    );

    return {
        success: true,
        message: "Verification OTP sent successfully."
    };
};

module.exports = {
    generateOTP,
    hashOTP,
    sendRegistrationOTP
};
