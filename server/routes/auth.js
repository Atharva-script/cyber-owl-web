const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const path = require('path');

const router = express.Router();

// Generate token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation (Basic)
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate avatar (Removed per request)
        const avatar = '';

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            avatar
        });

        if (user) {
            // Generate OTP
            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
            user.otp = otpCode;
            user.otpExpire = Date.now() + 15 * 60 * 1000; // 15 Minutes
            await user.save();

            // Prepare Email Content
            const fs = require('fs');
            const path = require('path');
            const logoPath = path.join(__dirname, '../../public/applogo.svg');
            const logoCid = 'logo-cid-' + Date.now();

            const message = `
            <!DOCTYPE html>
            <html>
            <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #F8F9FA; padding: 20px;">
                <div style="max-width: 500px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); text-align: center;">
                    <img src="cid:${logoCid}" alt="Cyber Owl" width="100" style="margin-bottom: 20px;">
                    <h2 style="color: #333;">Verify Your Account</h2>
                    <p style="color: #555;">Use the code below to complete your registration.</p>
                    <div style="background: #F0F4FF; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <span style="display: block; font-size: 14px; color: #666; margin-bottom: 5px;">Verification Code</span>
                        <span style="font-size: 32px; font-weight: bold; color: #7A2FE8; letter-spacing: 5px;">${otpCode}</span>
                    </div>
                </div>
            </body>
            </html>
            `;

            try {
                await sendEmail({
                    email: user.email,
                    subject: 'Verify Your Cyber Owl Account',
                    message,
                    attachments: [{
                        filename: 'applogo.svg',
                        path: logoPath,
                        cid: logoCid,
                        contentType: 'image/svg+xml',
                        contentDisposition: 'inline'
                    }]
                });
            } catch (emailErr) {
                console.error('Signup Email Error:', emailErr);
            }

            // DO NOT send token yet. User must verify OTP first.
            res.status(201).json({
                message: 'Account created. Please check your email for the OTP.'
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP
// @access  Public
router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({
            email,
            otp,
            otpExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Clear OTP & Verify User
        user.otp = undefined;
        user.otpExpire = undefined;
        user.isVerified = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully',
            // Return token NOW after verification
            _id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            token: generateToken(user.id)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check for user email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check verification
        if (!user.isVerified) {
            return res.status(401).json({ message: 'Please verify your email address before logging in.' });
        }

        if (await bcrypt.compare(password, user.password)) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                token: generateToken(user.id),
            });

            // Send Login Alert Email (Async - don't wait for it)
            const fs = require('fs');
            const path = require('path');
            const logoPath = path.join(__dirname, '../../public/applogo.svg');
            const logoCid = 'logo-cid-' + Date.now();
            const loginTime = new Date().toLocaleString();

            const message = `
            <!DOCTYPE html>
            <html>
            <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #F8F9FA; padding: 20px;">
                <div style="max-width: 500px; margin: 0 auto; background: #fff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <img src="cid:${logoCid}" alt="Cyber Owl" width="80">
                    </div>
                    <h3 style="color: #333; margin-bottom: 10px;">New Login Detected</h3>
                    <p style="color: #555; line-height: 1.6;">
                        Hello <strong>${user.name}</strong>,<br>
                        We detected a new login to your Cyber Owl account.
                    </p>
                    <div style="background: #F5F5F5; padding: 15px; border-radius: 5px; font-size: 14px; color: #555; margin-bottom: 20px;">
                        <strong>Time:</strong> ${loginTime}<br>
                        <strong>Email:</strong> ${user.email}
                    </div>
                    <p style="font-size: 13px; color: #999;">If this was you, you can ignore this email. If not, please reset your password immediately.</p>
                </div>
            </body>
            </html>
            `;

            sendEmail({
                email: user.email,
                subject: 'New Login Alert - Cyber Owl',
                message,
                attachments: [{
                    filename: 'applogo.svg',
                    path: logoPath,
                    cid: logoCid,
                    contentType: 'image/svg+xml',
                    contentDisposition: 'inline'
                }]
            }).catch(err => console.error('Login Email Error:', err));
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/google
// @desc    Google login
// @access  Public
router.post('/google', async (req, res) => {
    try {
        const { credential } = req.body;

        // Verify token (Simple fetch since google-auth-library can be heavy or complex to setup without env)
        // Actually, let's use a simple fetch to Google's userinfo endpoint if we have an access token.
        // The frontend useGoogleLogin returns an access_token, NOT an ID token.

        const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo`, {
            headers: {
                Authorization: `Bearer ${credential}`,
            },
        });

        if (!response.ok) {
            return res.status(400).json({ message: 'Invalid Google Token' });
        }

        const data = await response.json();
        const { email, name, picture, sub } = data;

        // Check if user exists
        let user = await User.findOne({ email });

        if (!user) {
            // Create new user
            // Password is required in our schema, so we generate a random one
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(randomPassword, salt);

            user = await User.create({
                name,
                email,
                password: hashedPassword,
                avatar: picture
            });
        }

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            token: generateToken(user.id),
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during Google Login' });
    }
});

// @route   POST /api/auth/forgot-password
// @desc    Forgot Password
// @access  Public
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate Token
        const crypto = require('crypto');
        const resetTokenRaw = crypto.randomBytes(20).toString('hex');

        // Hash it to save in DB
        user.resetPasswordToken = crypto.createHash('sha256').update(resetTokenRaw).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 Minutes

        await user.save();

        const resetUrl = `http://localhost:5173/reset-password/${resetTokenRaw}`;
        // Read the local logo file
        const fs = require('fs');
        const path = require('path');
        const logoPath = path.join(__dirname, '../../public/applogo.svg');

        // We use CID (Content-ID) attachment to show the logo without hosting it.
        // This might show a small attachment icon in some clients, but it's the only way to use a local file.
        const logoCid = 'logo-cid-' + Date.now();



        const message = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Password</title>
    <!--[if mso]>
    <style type="text/css">
    body, table, td, a {font-family: Arial, Helvetica, sans-serif !important;}
    </style>
    <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    
    <!-- Preheader Text -->
    <div style="display: none; max-height: 0; overflow: hidden;">
        Securely reset your Cyber Owl account password. This link expires in 10 minutes.
    </div>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="min-height: 100vh;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                
                <!-- Main Container -->
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 500px; background-color: #ffffff; border-radius: 16px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08); overflow: hidden;">
                    
                    <!-- Header with Logo -->
                    <tr>
                        <td align="center" style="padding: 40px 40px 30px; background-color: #ffffff;">
                            <!-- Logo -->
                            <img src="cid:${logoCid}" alt="Cyber Owl Logo" width="200" height="200" style="display: block; width: 200px; height: 200px; border-radius: 14px;">
                            <h1 style="margin: 16px 0 0; color: #1C1C1C; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">Cyber Owl</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 0 40px 40px;">
                            <h2 style="margin: 0 0 16px; color: #333333; font-size: 18px; font-weight: 600; text-align: center;">Reset Your Password</h2>
                            
                            <p style="margin: 0 0 24px; color: #555555; font-size: 15px; line-height: 1.6; text-align: center;">
                                We received a request to access your account. To keep your information secure, please verify your identity by setting a new password below.
                            </p>

                            <!-- CTA Button -->
                            <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td align="center" style="padding: 10px 0 30px;">
                                        <a href="${resetUrl}" style="display: inline-block; padding: 16px 36px; background: linear-gradient(135deg, #7A2FE8 0%, #5B8CFF 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(122, 47, 232, 0.3);">
                                            Reset My Password
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; color: #888888; font-size: 13px; line-height: 1.5; text-align: center;">
                                If you're having trouble clicking the button, copy and paste this link into your browser:
                                <br>
                                <a href="${resetUrl}" style="color: #7A2FE8; text-decoration: none; word-break: break-all;">${resetUrl}</a>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px; background-color: #F8F9FA; border-top: 1px solid #EAEAEA; text-align: center;">
                            <p style="margin: 0 0 8px; color: #999999; font-size: 12px;">
                                This link will expire in 10 minutes. If you did not make this request, please ignore this email.
                            </p>
                            <p style="margin: 0; color: #AAAAAA; font-size: 12px;">
                                &copy; ${new Date().getFullYear()} Cyber Owl Security. All rights reserved.
                            </p>
                            <div style="margin-top: 12px;">
                                <a href="#" style="color: #AAAAAA; text-decoration: underline; font-size: 12px; margin: 0 8px;">Privacy Policy</a>
                                <a href="#" style="color: #AAAAAA; text-decoration: underline; font-size: 12px; margin: 0 8px;">Support</a>
                            </div>
                        </td>
                    </tr>
                </table>
                
                <!-- Trust Badge / Footer Branding -->
                <p style="margin: 20px 0 0; color: #BBBBBB; font-size: 12px; text-align: center;">
                    Secured by Cyber Owl Infrastructure
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        // Log link immediately for dev convenience (works even if email fails)
        console.log(`Reset Password Email Link (Dev): ${resetUrl}`);

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset - Cyber Owl',
                message,
                attachments: [{
                    filename: 'applogo.svg',
                    path: logoPath,
                    cid: logoCid,
                    contentType: 'image/svg+xml',
                    contentDisposition: 'inline'
                }]
            });

            console.log(`Reset Email Sent to: ${email}`);
            res.status(200).json({ success: true, data: 'Email sent' });
        } catch (err) {
            console.error(err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ message: 'Email error: ' + err.message });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/reset-password/:resetToken
// @desc    Reset Password
// @access  Public
router.post('/reset-password/:resetToken', async (req, res) => {
    const crypto = require('crypto');
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid token' });
        }

        // Set new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            token: generateToken(user._id),
            message: 'Password updated successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
