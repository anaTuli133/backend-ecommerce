const bcrypt = require('bcrypt')
const User = require('../models/userModel');
const { sendEmail, resetPasswordEmail } = require('../utils/sendEmail');
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const jwt = require('jsonwebtoken');
const generateAccessToken = require('../utils/generateAccessToken');

const registerController = async (req, res) => {
    try {
        const { email, password, confirmPassword, terms, fullName } = req.body
        if (!email || !password || terms !== true) {
            return res.status(400).json({ success: false, message: 'Please fill in all required fields.' })
        }
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please provide a valid email address.' })
        }
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' })
        }
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ success: false, message: 'Password must contain at least one letter and one number.' })
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match.' })
        }

        const alreadyRegistered = await User.findOne({ email })
        if (alreadyRegistered) {
            return res.status(400).json({ success: false, message: 'An account already exists with this email.' })
        }

        const hashPassword = bcrypt.hashSync(password, 10)

        const user = new User({ email, terms, fullName, password: hashPassword })
        await user.save()

        const token = generateAccessToken(user)
        await sendEmail(email, token)

        return res.status(201).json({ success: true, message: 'Register success.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

const loginController = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please fill in all required fields.' })
        }
        const user = await User.findOne({ email }).select('+password')
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid Credential.' })
        }
        const passwordVerify = await bcrypt.compare(password, user.password)
        if (!passwordVerify) {
            return res.status(400).json({ success: false, message: 'Invalid Credential.' })
        }
        const token = generateAccessToken(user)
        return res.status(200).json({ success: true, message: 'Login success.', data: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role }, accessToken: token })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

const verifyAccountController = async (req, res) => {
    try {
        const { token } = req.params
        if (!token) {
            return res.status(400).json({ success: false, message: 'Please send token.' })
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decode._id)
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' })
        }
        if (user.isVerified) {
            return res.status(400).json({ success: false, message: 'Account already verified.' })
        }
        user.isVerified = true
        await user.save()
        return res.status(200).json({ success: true, message: 'Account verify success.', data: { _id: user._id, fullName: user.fullName, isVerified: user.isVerified, email: user.email } })
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Invalid token or token expired' })
    }
}

const forgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required.' })
        }
        const existingUser = await User.findOne({ email })
        if (!existingUser) {
            return res.status(404).json({ success: false, message: 'User not found.' })
        }

        const token = generateAccessToken(existingUser)
        await resetPasswordEmail(email, token)
        return res.status(200).json({ success: true, message: 'Password reset email send successfully, please check your email.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

const resetPasswordController = async (req, res) => {
    try {
        const { token } = req.params
        const { password, confirmPassword } = req.body
        if (!password || !confirmPassword) {
            return res.status(400).json({ success: false, message: 'All feild are requred.' })
        }
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and contain a letter and a number.' })
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Password not matched.' })
        }
        if (!token) {
            return res.status(404).json({ success: false, message: 'Token not found.' })
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        const existingUser = await User.findById(decode._id)
        if (!existingUser) {
            return res.status(404).json({ success: false, message: 'User not found.' })
        }
        const hashPassword = bcrypt.hashSync(password, 10)
        const updateUser = await User.findByIdAndUpdate(decode._id, { password: hashPassword }, { new: true }).select('-password')
        return res.status(200).json({ success: true, message: 'Password reset successfully', data: updateUser })
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Invalid token or token expired', })
    }
}

const resendVerificationController = async (req, res) => {
    try {
        const { email } = req.params
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please provide a valid email address.' })
        }
        const user = await User.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' })
        }
        if (user.isVerified) {
            return res.status(400).json({ success: false, message: 'Account already verified.' })
        }

        const token = generateAccessToken(user)
        await sendEmail(user.email, token)
        return res.status(200).json({ success: true, message: 'Verification email sent, please check your email.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal server error' })
    }
}

module.exports = {registerController,loginController,verifyAccountController,forgotPasswordController,resetPasswordController,resendVerificationController}