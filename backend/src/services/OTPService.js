const nodemailer = require('nodemailer');
const twilio = require('twilio');
const crypto = require('crypto');

class OTPService {
  constructor() {
    this.emailTransporter = nodemailer.createTransport({
      // Configure your email service
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    this.twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }

  generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
  }

  async sendEmailOTP(email, otp) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verification Code for Finance Chat',
      html: `
        <h1>Finance Chat Verification</h1>
        <p>Your verification code is: <strong>${otp}</strong></p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
      `
    };

    try {
      await this.emailTransporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Email OTP Error:', error);
      return false;
    }
  }

  async sendSMSOTP(phoneNumber, otp) {
    try {
      await this.twilioClient.messages.create({
        body: `Your Finance Chat verification code is: ${otp}. Valid for 10 minutes.`,
        to: phoneNumber,
        from: process.env.TWILIO_PHONE_NUMBER
      });
      return true;
    } catch (error) {
      console.error('SMS OTP Error:', error);
      return false;
    }
  }

  verifyOTP(storedOTP, providedOTP, expiryTime) {
    if (!storedOTP || !expiryTime) {
      return false;
    }

    const now = new Date();
    if (now > expiryTime) {
      return false;
    }

    return storedOTP === providedOTP;
  }
}

module.exports = new OTPService();
