const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const cars = require('./data/cars');
require('dotenv').config({ path: './process.env' });

const app = express();
app.use(cors());
app.use(express.json());

// Email configuration (optional - will work without it)
let transporter = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // Verify email configuration
  transporter.verify(function(error, success) {
    if (error) {
      console.log('Email configuration error:', error);
    } else {
      console.log('Email server is ready to send messages');
    }
  });
} else {
  console.log('Email not configured. Set EMAIL_USER and EMAIL_PASSWORD in process.env to enable email features.');
}

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

app.get('/api/cars', (req, res) => {
  const { type, city } = req.query;
  let filteredCars = cars;

  if (type) {
    filteredCars = filteredCars.filter(car => car.type === type);
  }

  if (city && city !== 'all') {
    filteredCars = filteredCars.filter(car => 
      car.cities.includes(city)
    );
  }

  res.json(filteredCars);
});

app.get('/api/cars/:id', (req, res) => {
  const car = cars.find(c => c.id === parseInt(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  res.json(car);
});

// Send OTP via email
app.post('/api/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const otp = generateOTP();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your OTP for CarRental Signup',
      text: `Your OTP for CarRental signup is: ${otp}. Valid for 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">CarRental Verification</h2>
          <p>Your OTP for signup is:</p>
          <h1 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
          <p>If you didn't request this OTP, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      otp: otp
    });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send booking confirmation via email
app.post('/api/send-booking-confirmation', async (req, res) => {
  try {
    const { email, bookingDetails } = req.body;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your CarRental Booking Confirmation',
      text: `Your booking is confirmed!\nCar: ${bookingDetails.carName}\nPickup: ${bookingDetails.pickupDate}\nReturn: ${bookingDetails.returnDate}\nTotal: $${bookingDetails.totalAmount}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Booking Confirmation</h2>
          <p>Your booking has been confirmed!</p>
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px;">
            <p><strong>Car:</strong> ${bookingDetails.carName}</p>
            <p><strong>Pickup Date:</strong> ${bookingDetails.pickupDate}</p>
            <p><strong>Return Date:</strong> ${bookingDetails.returnDate}</p>
            <p><strong>Total Amount:</strong> $${bookingDetails.totalAmount}</p>
          </div>
          <p>Thank you for choosing CarRental!</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({
      success: true
    });
  } catch (error) {
    console.error('Error sending booking confirmation:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


