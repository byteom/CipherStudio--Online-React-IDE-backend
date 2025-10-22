import { ProjectService, FileService } from '../services/index.js';

export class ProjectController {
  // Create a new project
  static async createProject(req, res) {
    try {
      const { name, description, isPublic, tags, settings } = req.body;
      const owner = req.user._id;

      // Create new project
      const project = await ProjectService.createProject({
        name,
        description,
        owner,
        isPublic,
        tags,
        settings
      });

      // Create default file structure
      const defaultFiles = await FileService.createDefaultFileStructure(project._id);

      // Update project stats
      project.stats.totalFolders = defaultFiles.length;
      await project.save();

      // Populate owner details
      await project.populate('owner', 'username email firstName lastName');

      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: {
          project,
          files: defaultFiles
        }
      });

    } catch (error) {
      console.error('Create project error:', error);
      
      // Handle duplicate name error
      if (error.message.includes('already exists')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Server error while creating project'
      });
    }
  }

  // Get all projects of a user
  static async getUserProjects(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 10, search, tags } = req.query;
      const currentUser = req.user._id;

      // Check if user is accessing their own projects
      if (userId !== currentUser.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const { projects, total } = await ProjectService.findUserProjects(userId, {
        page, limit, search, tags
      });

      res.json({
        success: true,
        data: {
          projects,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            total,
            limit: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get user projects error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching projects'
      });
    }
  }

  // Get project by ID
  static async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const project = await ProjectService.findProjectById(id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check access permissions
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Get project files
      const files = await FileService.findProjectFiles(id);

      res.json({
        success: true,
        data: {
          project,
          files
        }
      });

    } catch (error) {
      console.error('Get project error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching project'
      });
    }
  }

  // Update project
  static async updateProject(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      const updateData = req.body;

      const project = await ProjectService.findProjectById(id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check if user has permission to update
      const hasPermission = await ProjectService.checkProjectPermission(project, userId, ['admin']);
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Update project
      const updatedProject = await ProjectService.updateProject(id, updateData);

      res.json({
        success: true,
        message: 'Project updated successfully',
        data: {
          project: updatedProject
        }
      });

    } catch (error) {
      console.error('Update project error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while updating project'
      });
    }
  }

  // Delete project
  static async deleteProject(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const project = await ProjectService.findProjectById(id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check if user is owner
      if (project.owner._id.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Only project owner can delete the project'
        });
      }

      // Delete project
      await ProjectService.deleteProject(id);

      res.json({
        success: true,
        message: 'Project deleted successfully'
      });

    } catch (error) {
      console.error('Delete project error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while deleting project'
      });
    }
  }

  // Add collaborator to project
  static async addCollaborator(req, res) {
    try {
      const { id } = req.params;
      const { userId, role = 'editor' } = req.body;
      const currentUserId = req.user._id;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }

      const project = await ProjectService.findProjectById(id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check if current user has permission to add collaborators
      const hasPermission = await ProjectService.checkProjectPermission(project, currentUserId, ['admin']);
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Add collaborator
      const updatedProject = await ProjectService.addCollaborator(id, userId, role);

      res.json({
        success: true,
        message: 'Collaborator added successfully',
        data: {
          project: updatedProject
        }
      });

    } catch (error) {
      console.error('Add collaborator error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while adding collaborator'
      });
    }
  }

  // Remove collaborator from project
  static async removeCollaborator(req, res) {
    try {
      const { id, collaboratorId } = req.params;
      const currentUserId = req.user._id;

      const project = await ProjectService.findProjectById(id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check if current user has permission to remove collaborators
      const hasPermission = await ProjectService.checkProjectPermission(project, currentUserId, ['admin']);
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Remove collaborator
      const updatedProject = await ProjectService.removeCollaborator(id, collaboratorId);

      res.json({
        success: true,
        message: 'Collaborator removed successfully',
        data: {
          project: updatedProject
        }
      });

    } catch (error) {
      console.error('Remove collaborator error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while removing collaborator'
      });
    }
  }

  // Get public projects
  static async getPublicProjects(req, res) {
    try {
      const { page = 1, limit = 10, search, tags } = req.query;

      const { projects, total } = await ProjectService.findPublicProjects({
        page, limit, search, tags
      });

      res.json({
        success: true,
        data: {
          projects,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            total,
            limit: parseInt(limit)
          }
        }
      });

    } catch (error) {
      console.error('Get public projects error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching public projects'
      });
    }
  }
}