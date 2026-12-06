const express = require('express')
const { registerController, loginController, verifyAccountController, forgotPasswordController, resetPasswordController, resendVerificationController } = require('../controllers/authControllers')
const router = express.Router()


/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Create a new account
 *     description: Saves the user and sends a verification link to the given email.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, confirmPassword, terms]
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Anamika Saha
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 description: Minimum 8 characters, at least one letter and one number
 *                 example: abc12345
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: abc12345
 *               terms:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Account created
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error (duplicate email also lands here)
 */
router.post('/register', registerController)

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Sign in and receive a JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: abc12345
 *     responses:
 *       200:
 *         description: Signed in
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login success.
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     fullName:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       example: user
 *                 accessToken:
 *                   type: string
 *       400:
 *         description: Missing field or wrong credentials
 *       500:
 *         description: Server error
 */
router.post('/login', loginController)

/**
 * @swagger
 * /api/v1/auth/verify/{token}:
 *   get:
 *     tags: [Auth]
 *     summary: Confirm an email address
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token that was mailed to the user
 *     responses:
 *       200:
 *         description: Account is now verified
 *       400:
 *         description: Token invalid, expired or account already verified
 *       404:
 *         description: User not found
 */
router.get('/verify/:token', verifyAccountController)

/**
 * @swagger
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Mail a password reset link
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *     responses:
 *       200:
 *         description: Reset mail sent
 *       400:
 *         description: Email missing
 *       404:
 *         description: No user with this email
 *       500:
 *         description: Server error
 */
router.post('/forgot-password', forgotPasswordController)

/**
 * @swagger
 * /api/v1/auth/reset-password/{token}:
 *   post:
 *     tags: [Auth]
 *     summary: Set a new password using the mailed token
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Reset token from the email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [password, confirmPassword]
 *             properties:
 *               password:
 *                 type: string
 *                 format: password
 *                 example: newpass123
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *                 example: newpass123
 *     responses:
 *       200:
 *         description: Password changed
 *       400:
 *         description: Fields missing, passwords differ, or token invalid / expired
 *       404:
 *         description: Token or user not found
 */
router.post('/reset-password/:token', resetPasswordController)

/**
 * @swagger
 * /api/v1/auth/resend/verify/{email}:
 *   post:
 *     tags: [Auth]
 *     summary: Send the verification email again
 *     description: Use it when the first verification mail did not arrive. A new link is mailed to the account.
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         description: Email address the account was registered with
 *         example: test@example.com
 *     responses:
 *       200:
 *         description: Verification email sent
 *       400:
 *         description: Invalid email address or account already verified
 *       404:
 *         description: No user with this email
 *       500:
 *         description: Server error
 */
router.post('/resend/verify/:email', resendVerificationController)


module.exports = router


/*
=========== SWAGGER TEST: AUTH (no token needed) ===========

1) POST /api/v1/auth/register   (3 accounts, all become "user" first)

{
  "fullName": "Anamika",
  "email": "test@example.com",
  "password": "abc12345",
  "confirmPassword": "abc12345",
  "terms": true
}

{
  "fullName": "Vendor Test",
  "email": "vendor@example.com",
  "password": "abc12345",
  "confirmPassword": "abc12345",
  "terms": true
}

{
  "fullName": "Admin Anamika",
  "email": "admin@example.com",
  "password": "admin123",
  "confirmPassword": "admin123",
  "terms": true
}

2) POST /api/v1/auth/login   -> copy "accessToken" and "data._id" from the response

{ "email": "test@example.com",   "password": "abc12345" }     // user
{ "email": "vendor@example.com", "password": "abc12345" }     // vendor
{ "email": "admin@example.com",  "password": "admin123" }     // admin

3) Authorize button (top right of Swagger): paste ONLY the token (no "Bearer").
   Change role = Authorize -> Logout -> paste the other token.

4) Make vendor / admin (register always gives "user"):
   - Atlas -> users collection -> admin@example.com -> role = "admin", login again.
   - Admin token: POST /api/v1/admin/update/{vendor user id}   body: { "role": "vendor" }
   - After any role change, LOGIN AGAIN to get a new token.

5) GET /api/v1/auth/verify/{token}
   token = token from the email (or the accessToken from login also works)

6) POST /api/v1/auth/forgot-password

{ "email": "test@example.com" }

7) POST /api/v1/auth/reset-password/{token}   (token from the email)

{ "password": "newpass123", "confirmPassword": "newpass123" }

8) POST /api/v1/auth/resend/verify/{email}
   email = test@example.com   (path parameter, no body)
*/