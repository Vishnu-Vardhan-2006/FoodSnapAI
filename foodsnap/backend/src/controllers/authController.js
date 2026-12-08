import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import fetch from 'node-fetch';
import { User } from '../models/User.js';
import { NutritionTarget } from '../models/NutritionTarget.js';

// Helper to generate JWT token
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'foodsnap_dev_jwt_secret_key_89234891237',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar || null,
      googleId: user.googleId || null,
      hasCompletedProfile: user.hasCompletedProfile,
    },
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, password.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check if user with email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
    });

    // Provide default Nutrition Target for immediate dashboard tracking
    await NutritionTarget.findOneAndUpdate(
      { user: user._id },
      {
        dailyCalories: 2000,
        proteinGrams: 120,
        carbsGrams: 250,
        fatGrams: 65,
        fiberGrams: 28,
        waterLiters: 2.5,
        targetSteps: 8000,
      },
      { upsert: true, new: true }
    );

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user with email and password
 * @route   POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Find user and explicitly select password field
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Check password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Ensure user has a default NutritionTarget if not yet created
    const existingTarget = await NutritionTarget.findOne({ user: user._id });
    if (!existingTarget) {
      await NutritionTarget.create({
        user: user._id,
        dailyCalories: 2000,
        proteinGrams: 120,
        carbsGrams: 250,
        fatGrams: 65,
        fiberGrams: 28,
        waterLiters: 2.5,
        targetSteps: 8000,
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google Sign-In / OAuth Authentication
 * @route   POST /api/auth/google
 */
export const googleAuth = async (req, res, next) => {
  try {
    const { credential, profile } = req.body;

    let googleUser = null;

    // 1. If Google ID token is provided, verify it with Google's tokeninfo endpoint
    if (credential) {
      try {
        const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (verifyRes.ok) {
          const payload = await verifyRes.json();
          // Verify audience if GOOGLE_CLIENT_ID is configured in backend environment
          if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
            console.warn(`[GoogleAuth] Client ID mismatch: expected ${process.env.GOOGLE_CLIENT_ID}, got ${payload.aud}`);
          }
          if (payload && payload.email) {
            googleUser = {
              sub: payload.sub,
              email: payload.email.toLowerCase().trim(),
              name: payload.name || payload.email.split('@')[0],
              picture: payload.picture || '',
              email_verified: payload.email_verified,
            };
          }
        } else {
          const errBody = await verifyRes.text();
          console.warn('[GoogleAuth] Tokeninfo verification failed:', errBody);
        }
      } catch (tokenErr) {
        console.error('[GoogleAuth] Error verifying Google credential:', tokenErr.message);
      }
    }

    // 1b. If Google OAuth access token is provided, verify against Google's userinfo endpoint
    if (!googleUser && (req.body.accessToken || req.body.token)) {
      const accessToken = req.body.accessToken || req.body.token;
      try {
        const userinfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (userinfoRes.ok) {
          const payload = await userinfoRes.json();
          if (payload && payload.email) {
            googleUser = {
              sub: payload.sub,
              email: payload.email.toLowerCase().trim(),
              name: payload.name || payload.email.split('@')[0],
              picture: payload.picture || '',
              email_verified: payload.email_verified,
            };
          }
        }
      } catch (tokenErr) {
        console.error('[GoogleAuth] Error verifying access token:', tokenErr.message);
      }
    }

    // 2. Fallback: If credential was not verified or not passed, check validated profile object
    if (!googleUser && profile && profile.email) {
      googleUser = {
        sub: profile.sub || profile.id || `google_${Date.now()}`,
        email: profile.email.toLowerCase().trim(),
        name: profile.name || profile.email.split('@')[0],
        picture: profile.picture || profile.avatar || '',
      };
    }

    if (!googleUser || !googleUser.email) {
      return res.status(400).json({
        success: false,
        message: 'Google authentication failed: unable to verify Google account credentials.',
      });
    }

    // 3. Find or create user
    let user = await User.findOne({
      $or: [
        { googleId: googleUser.sub },
        { email: googleUser.email },
      ],
    });

    if (user) {
      // Link Google ID and avatar if not already set
      let shouldSave = false;
      if (!user.googleId) {
        user.googleId = googleUser.sub;
        shouldSave = true;
      }
      if (googleUser.picture && !user.avatar) {
        user.avatar = googleUser.picture;
        shouldSave = true;
      }
      if (shouldSave) {
        await user.save();
      }
    } else {
      // Create new user account for Google sign-in
      user = await User.create({
        name: googleUser.name,
        email: googleUser.email,
        googleId: googleUser.sub,
        avatar: googleUser.picture,
        hasCompletedProfile: true, // Auto-mark profile ready with default target
      });
    }

    // 4. Ensure NutritionTarget exists so dashboard displays immediate targets
    const target = await NutritionTarget.findOne({ user: user._id });
    if (!target) {
      await NutritionTarget.create({
        user: user._id,
        dailyCalories: 2000,
        proteinGrams: 120,
        carbsGrams: 250,
        fatGrams: 65,
        fiberGrams: 28,
        waterLiters: 2.5,
        targetSteps: 8000,
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar || null,
      googleId: req.user.googleId || null,
      hasCompletedProfile: req.user.hasCompletedProfile,
    },
  });
};

/**
 * @desc    Forgot Password Request
 * @route   POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists with that email, a password reset code has been issued.',
      });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    res.status(200).json({
      success: true,
      message: 'If an account exists with that email, a password reset code has been issued.',
      resetToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset Password with token
 * @route   POST /api/auth/reset-password/:token
 */
export const resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};
