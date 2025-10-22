import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { 
  validateFileCreation, 
  validateFileUpdate, 
  validateObjectId,
  validateProjectId 
} from '../middleware/validation.js';
import { FileController } from '../controllers/fileController.js';

const router = express.Router();

// @route   POST /api/files
// @desc    Create a new file or folder
// @access  Private
router.post('/', authenticateToken, validateFileCreation, FileController.createFile);

// @route   GET /api/files/project/:projectId
// @desc    Get all files for a project
// @access  Private
router.get('/project/:projectId', authenticateToken, validateProjectId, FileController.getProjectFiles);

// @route   GET /api/files/:id
// @desc    Get file/folder by ID
// @access  Private
router.get('/:id', authenticateToken, validateObjectId, FileController.getFileById);

// @route   PUT /api/files/:id
// @desc    Update file content or rename file/folder
// @access  Private
router.put('/:id', authenticateToken, validateObjectId, validateFileUpdate, FileController.updateFile);

// @route   DELETE /api/files/:id
// @desc    Delete file/folder
// @access  Private
router.delete('/:id', authenticateToken, validateObjectId, FileController.deleteFile);

// @route   PUT /api/files/:id/move
// @desc    Move file/folder to different location
// @access  Private
router.put('/:id/move', authenticateToken, validateObjectId, FileController.moveFile);

// @route   POST /api/files/:id/duplicate
// @desc    Duplicate file/folder
// @access  Private
router.post('/:id/duplicate', authenticateToken, validateObjectId, FileController.duplicateFile);

export default router;
