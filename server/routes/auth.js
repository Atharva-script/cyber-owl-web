const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const https = require('https');

const router = express.Router();

// Helper: Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    });
};

// Helper: Get Logo Data URI
const getLogoDataUri = () => {
    try {
        const logoPath = path.resolve(__dirname, '../../public/assets/logo.png');
        console.log('Resolving logo path:', logoPath);
        if (fs.existsSync(logoPath)) {
            const bitmap = fs.readFileSync(logoPath);
            const base64 = Buffer.from(bitmap).toString('base64');
            console.log('Logo read successfully. Base64 length:', base64.length);
            return `data:image/png;base64,${base64}`;
        }
        return '';
    } catch (e) {
        console.error('Error reading logo:', e);
        return '';
    }
};

// @route   POST /api/auth/signup
// @desc    Register new user
// @access  Public
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                token: generateToken(user.id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/login
// @desc    Auth user & get token
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                token: generateToken(user.id),
            });

            // Send Login Alert (Async)
            const logoData = 'https://i.postimg.cc/jRY1n8Sw/Untitled-design.png'; // Cyber Owl logo (PNG)
            const loginTime = new Date().toLocaleString();
            const message = `
            <!DOCTYPE html>
            <html>
            <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                <div style="max-width: 500px; margin: 0 auto; background: #fff; padding: 20px; border-radius: 8px;">
                     <div style="text-align: center;">
                        <img src="${logoData}" alt="Cyber Owl" width="80">
                    </div>
                    <h3>New Login Detected</h3>
                    <p>New login for ${user.email} at ${loginTime}.</p>
                </div>
            </body>
            </html>
            `;

            sendEmail({
                email: user.email,
                subject: 'New Login Alert - Cyber Owl',
                message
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
// @desc    Google OAuth login
// @access  Public
router.post('/google', async (req, res) => {
    try {
        const { credential } = req.body;

        // Helper function to make HTTPS request
        const getGoogleUserInfo = (accessToken) => {
            return new Promise((resolve, reject) => {
                const options = {
                    hostname: 'www.googleapis.com',
                    path: '/oauth2/v3/userinfo',
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                };

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => data += chunk);
                    res.on('end', () => {
                        if (res.statusCode === 200) {
                            resolve(JSON.parse(data));
                        } else {
                            reject(new Error('Invalid token'));
                        }
                    });
                });

                req.on('error', reject);
                req.end();
            });
        };

        const googleUser = await getGoogleUserInfo(credential);

        // Check if user exists
        let user = await User.findOne({ email: googleUser.email });

        if (!user) {
            // Create new user
            user = await User.create({
                name: googleUser.name,
                email: googleUser.email,
                avatar: googleUser.picture,
                password: await bcrypt.hash(Math.random().toString(36), 10), // Random password for OAuth users
            });
        }

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || googleUser.picture,
            token: generateToken(user.id),
        });

    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({ message: 'Google login failed' });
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

        // Rate Limiting Logic
        const TEST_EMAIL = 'naikmuhammadsaqlain@gmail.com';
        const REQUEST_LIMIT = 3;
        const TIME_WINDOW = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

        if (user.email !== TEST_EMAIL) {
            const now = Date.now();

            // Filter out old requests
            user.forgotPasswordRequests = (user.forgotPasswordRequests || []).filter(
                timestamp => now - new Date(timestamp).getTime() < TIME_WINDOW
            );

            if (user.forgotPasswordRequests.length >= REQUEST_LIMIT) {
                return res.status(429).json({
                    message: 'Too many password reset requests. Please try again after 24 hours.'
                });
            }

            // Add new request
            user.forgotPasswordRequests.push(now);
        }

        const resetTokenRaw = crypto.randomBytes(20).toString('hex');

        user.resetPasswordToken = crypto.createHash('sha256').update(resetTokenRaw).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 Minutes

        await user.save();

        const resetUrl = `http://localhost:5173/reset-password/${resetTokenRaw}`;

        const logoData = 'https://i.postimg.cc/jRY1n8Sw/Untitled-design.png'; // Cyber Owl logo (PNG)

        const message = `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
            <div style="max-width: 500px; margin: 0 auto; background: #fff; padding: 20px; border-radius: 8px;">
                <div style="text-align: center;">
                    <img src="${logoData}" alt="Cyber Owl" width="80">
                </div>
                <h3>Reset Your Password</h3>
                <p>Click the button below to reset your password:</p>
                <div style="text-align: center; margin: 20px;">
                    <a href="${resetUrl}" style="background-color: #7A2FE8; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
                </div>
                <p>Or copy this link: <a href="${resetUrl}">${resetUrl}</a></p>
                <p>This link expires in 10 minutes.</p>
            </div>
        </body>
        </html>
        `;

        console.log(`Reset Password Email Link (Dev): ${resetUrl}`);

        await sendEmail({
            email: user.email,
            subject: 'Password Reset - Cyber Owl',
            message
        });

        res.status(200).json({ success: true, data: 'Email sent' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/auth/reset-password/:resetToken
// @desc    Reset Password
// @access  Public
router.post('/reset-password/:resetToken', async (req, res) => {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resetToken).digest('hex');

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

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
