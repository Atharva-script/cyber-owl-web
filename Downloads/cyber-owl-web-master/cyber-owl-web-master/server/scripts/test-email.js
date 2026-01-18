require('dotenv').config();
const nodemailer = require('nodemailer');

const sendTestEmail = async () => {
    console.log('Testing email configuration...');
    console.log(`User: ${process.env.EMAIL_USERNAME}`);
    console.log(`Pass length: ${process.env.EMAIL_PASSWORD ? process.env.EMAIL_PASSWORD.length : 0}`);

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const mailOptions = {
        from: process.env.EMAIL_USERNAME,
        to: process.env.EMAIL_USERNAME, // Send to self
        subject: 'Test Email from Cyber Owl',
        text: 'If you receive this, the email configuration is working!'
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('Error sending email:');
        console.error(error);
    }
};

sendTestEmail();
