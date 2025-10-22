import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { validateUserRegistration, validateUserLogin } from '../middleware/validation.js';
import { UserController } from '../controllers/userController.js';

const router = express.Router();

// @route   POST /api/users
// @desc    Register a new user
// @access  Public
router.post('/', validateUserRegistration, UserController.register);

// @route   POST /api/users/login
// @desc    Authenticate user and return JWT token
// @access  Public
router.post('/login', validateUserLogin, UserController.login);

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', authenticateToken, UserController.getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authenticateToken, UserController.updateProfile);

// @route   PUT /api/users/password
// @desc    Update user password
// @access  Private
router.put('/password', authenticateToken, UserController.updatePassword);

// @route   DELETE /api/users/profile
// @desc    Deactivate user account
// @access  Private
router.delete('/profile', authenticateToken, UserController.deactivateAccount);

// @route   GET /api/users/:userId
// @desc    Get user by ID (for collaboration features)
// @access  Private
router.get('/:userId', authenticateToken, UserController.getUserById);

// @route   GET /api/users/search
// @desc    Search users (for adding collaborators)
// @access  Private
router.get('/search', authenticateToken, UserController.searchUsers);

export default router;
