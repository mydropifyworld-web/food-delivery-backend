const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d',
  });
};

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, push_token } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        status: "0",
        message: "Invalid email or password"
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.json({
        status: "0",
        message: "Invalid email or password"
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      status: "1",
      message: "Login successful",
      payload: {
        user_id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        auth_token: token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Sign Up
router.post('/sign_up', async (req, res) => {
  try {
    const { name, email, mobile, address, password, push_token, device_type } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({
        status: "0",
        message: "User already exists with this email"
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      mobile,
      address,
      password
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      status: "1",
      message: "User created successfully",
      payload: {
        user_id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        auth_token: token
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Forgot Password Request
router.post('/forgot_password_request', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        status: "0",
        message: "No user found with this email"
      });
    }

    // Generate reset code
    const resetCode = user.generateResetCode();
    await user.save();

    // In a real app, you would send this code via email
    console.log(`Reset code for ${email}: ${resetCode}`);

    res.json({
      status: "1",
      message: "Reset code sent to your email",
      payload: {
        email: user.email
      }
    });

  } catch (error) {
    console.error('Forgot password request error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Forgot Password Verify
router.post('/forgot_password_verify', async (req, res) => {
  try {
    const { email, reset_code } = req.body;

    const user = await User.findOne({ 
      email, 
      resetCode: reset_code,
      resetCodeExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.json({
        status: "0",
        message: "Invalid or expired reset code"
      });
    }

    res.json({
      status: "1",
      message: "Reset code verified successfully",
      payload: {
        user_id: user._id,
        reset_code: reset_code
      }
    });

  } catch (error) {
    console.error('Forgot password verify error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Forgot Password Set New
router.post('/forgot_password_set_new', async (req, res) => {
  try {
    const { user_id, reset_code, new_password } = req.body;

    const user = await User.findOne({ 
      _id: user_id,
      resetCode: reset_code,
      resetCodeExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.json({
        status: "0",
        message: "Invalid or expired reset code"
      });
    }

    // Update password and clear reset code
    user.password = new_password;
    user.resetCode = null;
    user.resetCodeExpires = null;
    await user.save();

    res.json({
      status: "1",
      message: "Password updated successfully"
    });

  } catch (error) {
    console.error('Forgot password set new error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Get user profile (protected route)
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({
      status: "1",
      payload: {
        user_id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        address: req.user.address
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Update user profile (protected route)
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, mobile, address } = req.body;

    const user = await User.findById(req.user._id);
    
    if (name) user.name = name;
    if (mobile) user.mobile = mobile;
    if (address) user.address = address;

    await user.save();

    res.json({
      status: "1",
      message: "Profile updated successfully",
      payload: {
        user_id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Verify token (protected route)
router.get('/verify', auth, async (req, res) => {
  try {
    res.json({
      status: "1",
      message: "Token is valid",
      payload: {
        user_id: req.user._id,
        name: req.user.name,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Verify token error:', error);
    res.json({
      status: "0",
      message: "Token is not valid"
    });
  }
});

module.exports = router;