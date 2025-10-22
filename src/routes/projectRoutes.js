import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  validateProjectCreation, 
  validateProjectUpdate, 
  validateObjectId, 
  validateUserId,
  validatePagination 
} from '../middleware/validation.js';
import { ProjectController } from '../controllers/projectController.js';

const router = express.Router();

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', authenticateToken, validateProjectCreation, ProjectController.createProject);

// @route   GET /api/projects/public
// @desc    Get public projects
// @access  Public
router.get('/public', validatePagination, ProjectController.getPublicProjects);

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private
router.get('/:id', authenticateToken, validateObjectId, ProjectController.getProjectById);

// @route   GET /api/projects/user/:userId
// @desc    Get all projects of a user
// @access  Private
router.get('/user/:userId', authenticateToken, validateUserId, validatePagination, ProjectController.getUserProjects);

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', authenticateToken, validateObjectId, validateProjectUpdate, ProjectController.updateProject);

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', authenticateToken, validateObjectId, ProjectController.deleteProject);

// @route   POST /api/projects/:id/collaborators
// @desc    Add collaborator to project
// @access  Private
router.post('/:id/collaborators', authenticateToken, validateObjectId, ProjectController.addCollaborator);

// @route   DELETE /api/projects/:id/collaborators/:collaboratorId
// @desc    Remove collaborator from project
// @access  Private
router.delete('/:id/collaborators/:collaboratorId', authenticateToken, validateObjectId, ProjectController.removeCollaborator);

// @route   GET /api/projects/public
// @desc    Get public projects
// @access  Public
router.get('/public', validatePagination, ProjectController.getPublicProjects);

export default router;
