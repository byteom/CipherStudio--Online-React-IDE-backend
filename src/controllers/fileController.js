import { FileService, ProjectService } from '../services/index.js';

export class FileController {
  // Create a new file or folder
  static async createFile(req, res) {
    try {
      const { name, path, type, content = '', parent, project } = req.body;
      const userId = req.user._id;

      // Verify project access
      const projectDoc = await ProjectService.findProjectById(project);
      if (!projectDoc) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      // Check access permissions
      const hasAccess = await ProjectService.checkProjectAccess(projectDoc, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Check if file/folder already exists at this path
      const existingFile = await FileService.findFileByPath(project, path);
      if (existingFile) {
        return res.status(400).json({
          success: false,
          message: 'File or folder already exists at this path'
        });
      }

      // Create new file/folder
      const file = await FileService.createFile({
        name,
        path,
        type,
        content,
        project,
        parent: parent || null,
        metadata: {
          lastModifiedBy: userId
        },
        history: [{
          content,
          modifiedBy: userId,
          changeType: 'create'
        }]
      });

      // Update parent folder's children if applicable
      if (parent) {
        await FileService.updateParentChildren(parent, file._id, 'add');
      }

      // Update project stats
      await FileService.updateProjectStats(project, type, 1);

      res.status(201).json({
        success: true,
        message: `${type === 'file' ? 'File' : 'Folder'} created successfully`,
        data: {
          file
        }
      });

    } catch (error) {
      console.error('Create file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while creating file/folder'
      });
    }
  }

  // Get file/folder by ID
  static async getFileById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const file = await FileService.findFileById(id);

      if (!file) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check project access
      const project = file.project;
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.json({
        success: true,
        data: {
          file
        }
      });

    } catch (error) {
      console.error('Get file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching file'
      });
    }
  }

  // Update file content or rename file/folder
  static async updateFile(req, res) {
    try {
      const { id } = req.params;
      const { name, content, path } = req.body;
      const userId = req.user._id;

      const file = await FileService.findFileById(id);

      if (!file) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check project access
      const project = file.project;
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Prepare update data
      const updateData = {
        metadata: {
          ...file.metadata,
          lastModifiedBy: userId
        }
      };

      // Handle rename
      if (name && name !== file.name) {
        updateData.name = name;
        
        // Update path if it's a rename
        const pathParts = file.path.split('/');
        pathParts[pathParts.length - 1] = name;
        updateData.path = pathParts.join('/');
      }

      // Handle content update
      if (content !== undefined && file.type === 'file') {
        updateData.content = content;
        updateData.size = content.length;
      }

      // Add to history
      const historyEntry = {
        content: content || file.content,
        modifiedBy: userId,
        changeType: name ? 'rename' : 'update'
      };

      updateData.$push = { history: historyEntry };
      updateData.version = file.version + 1;

      const updatedFile = await FileService.updateFile(id, updateData);

      res.json({
        success: true,
        message: 'File updated successfully',
        data: {
          file: updatedFile
        }
      });

    } catch (error) {
      console.error('Update file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while updating file'
      });
    }
  }

  // Delete file/folder
  static async deleteFile(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const file = await FileService.findFileById(id);

      if (!file) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check project access
      const project = file.project;
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // If it's a folder, delete all children recursively
      if (file.type === 'folder') {
        await FileService.deleteFolderRecursively(id);
      }

      // Remove from parent's children array
      if (file.parent) {
        await FileService.updateParentChildren(file.parent, id, 'remove');
      }

      // Delete the file/folder
      await FileService.deleteFile(id);

      // Update project stats
      await FileService.updateProjectStats(file.project._id, file.type, -1);

      res.json({
        success: true,
        message: `${file.type === 'file' ? 'File' : 'Folder'} deleted successfully`
      });

    } catch (error) {
      console.error('Delete file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while deleting file/folder'
      });
    }
  }

  // Get all files for a project
  static async getProjectFiles(req, res) {
    try {
      const { projectId } = req.params;
      const userId = req.user._id;

      // Verify project access
      const project = await ProjectService.findProjectById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found'
        });
      }

      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Get all files for the project
      const files = await FileService.findProjectFiles(projectId);

      res.json({
        success: true,
        data: {
          files
        }
      });

    } catch (error) {
      console.error('Get project files error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching project files'
      });
    }
  }

  // Move file/folder to different location
  static async moveFile(req, res) {
    try {
      const { id } = req.params;
      const { newParent, newPath } = req.body;
      const userId = req.user._id;

      const file = await FileService.findFileById(id);

      if (!file) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check project access
      const project = file.project;
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Check if new path already exists
      const existingFile = await FileService.findFileByPath(file.project._id, newPath);
      
      if (existingFile) {
        return res.status(400).json({
          success: false,
          message: 'File or folder already exists at the new location'
        });
      }

      // Update file location
      const updateData = {
        path: newPath,
        parent: newParent || null,
        metadata: {
          ...file.metadata,
          lastModifiedBy: userId
        }
      };

      // Add to history
      updateData.$push = { 
        history: {
          content: file.content,
          modifiedBy: userId,
          changeType: 'move'
        }
      };

      const updatedFile = await FileService.updateFile(id, updateData);

      // Update parent references
      if (file.parent) {
        await FileService.updateParentChildren(file.parent, id, 'remove');
      }

      if (newParent) {
        await FileService.updateParentChildren(newParent, id, 'add');
      }

      res.json({
        success: true,
        message: 'File moved successfully',
        data: {
          file: updatedFile
        }
      });

    } catch (error) {
      console.error('Move file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while moving file'
      });
    }
  }

  // Duplicate file/folder
  static async duplicateFile(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const originalFile = await FileService.findFileById(id);

      if (!originalFile) {
        return res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }

      // Check project access
      const project = originalFile.project;
      const hasAccess = await ProjectService.checkProjectAccess(project, userId);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Generate new name
      const nameParts = originalFile.name.split('.');
      const extension = nameParts.length > 1 ? '.' + nameParts.pop() : '';
      const baseName = nameParts.join('.');
      const newName = `${baseName} (copy)${extension}`;

      // Generate new path
      const pathParts = originalFile.path.split('/');
      pathParts[pathParts.length - 1] = newName;
      const newPath = pathParts.join('/');

      // Create duplicate
      const duplicatedFile = await FileService.duplicateFile(originalFile, newName, newPath);

      // Update parent folder's children if applicable
      if (originalFile.parent) {
        await FileService.updateParentChildren(originalFile.parent, duplicatedFile._id, 'add');
      }

      // Update project stats
      await FileService.updateProjectStats(originalFile.project._id, originalFile.type, 1);

      res.json({
        success: true,
        message: 'File duplicated successfully',
        data: {
          file: duplicatedFile
        }
      });

    } catch (error) {
      console.error('Duplicate file error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while duplicating file'
      });
    }
  }
}