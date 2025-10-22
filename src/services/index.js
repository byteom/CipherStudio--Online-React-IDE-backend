import User from '../models/User.js';
import Project from '../models/Project.js';
import File from '../models/File.js';

export class UserService {
  static async findUserByEmail(email) {
    return await User.findOne({ email });
  }

  static async findUserById(userId) {
    return await User.findById(userId).select('-password');
  }

  static async findUserByUsernameOrEmail(identifier) {
    return await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    });
  }

  static async createUser(userData) {
    const user = new User(userData);
    await user.save();
    return user;
  }

  static async updateUser(userId, updateData) {
    return await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
  }

  static async deactivateUser(userId) {
    return await User.findByIdAndUpdate(userId, { isActive: false });
  }

  static async searchUsers(query, currentUserId, limit = 10) {
    return await User.find({
      _id: { $ne: currentUserId },
      isActive: true,
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } }
      ]
    })
    .select('username email firstName lastName')
    .limit(limit);
  }
}

export class ProjectService {
  static async createProject(projectData) {
    // Check if project with same name already exists for this user
    const existingProject = await Project.findOne({
      name: projectData.name.trim(),
      owner: projectData.owner
    });

    if (existingProject) {
      throw new Error('A project with this name already exists. Please choose a different name.');
    }

    const project = new Project(projectData);
    await project.save();
    return project;
  }

  static async findProjectById(projectId) {
    return await Project.findById(projectId)
      .populate('owner', 'username email firstName lastName')
      .populate('collaborators.user', 'username email firstName lastName');
  }

  static async findUserProjects(userId, query = {}) {
    const { page = 1, limit = 10, search, tags } = query;
    
    const mongoQuery = {
      $or: [
        { owner: userId },
        { 'collaborators.user': userId }
      ]
    };

    if (search) {
      mongoQuery.$and = [
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      mongoQuery.tags = { $in: tagArray };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const projects = await Project.find(mongoQuery)
      .populate('owner', 'username email firstName lastName')
      .populate('collaborators.user', 'username email firstName lastName')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(mongoQuery);

    return { projects, total };
  }

  static async updateProject(projectId, updateData) {
    return await Project.findByIdAndUpdate(
      projectId,
      { ...updateData, 'stats.lastModified': new Date() },
      { new: true, runValidators: true }
    ).populate('owner', 'username email firstName lastName');
  }

  static async deleteProject(projectId) {
    // Delete all project files first
    await File.deleteMany({ project: projectId });
    // Then delete the project
    return await Project.findByIdAndDelete(projectId);
  }

  static async addCollaborator(projectId, userId, role = 'editor') {
    const project = await Project.findById(projectId);
    if (!project) return null;

    // Check if user is already a collaborator
    const existingCollaborator = project.collaborators.find(collab => 
      collab.user.toString() === userId
    );

    if (existingCollaborator) {
      throw new Error('User is already a collaborator');
    }

    project.collaborators.push({
      user: userId,
      role,
      addedAt: new Date()
    });

    await project.save();
    return project;
  }

  static async removeCollaborator(projectId, collaboratorId) {
    const project = await Project.findById(projectId);
    if (!project) return null;

    project.collaborators = project.collaborators.filter(collab => 
      collab.user.toString() !== collaboratorId
    );

    await project.save();
    return project;
  }

  static async findPublicProjects(query = {}) {
    const { page = 1, limit = 10, search, tags } = query;
    
    const mongoQuery = { isPublic: true };

    if (search) {
      mongoQuery.$and = [
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      mongoQuery.tags = { $in: tagArray };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const projects = await Project.find(mongoQuery)
      .populate('owner', 'username email firstName lastName')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(mongoQuery);

    return { projects, total };
  }

  static async checkProjectAccess(project, userId) {
    const isOwner = project.owner._id.toString() === userId.toString();
    const isCollaborator = project.collaborators.some(collab => 
      collab.user._id.toString() === userId.toString()
    );
    const isPublic = project.isPublic;

    return isOwner || isCollaborator || isPublic;
  }

  static async checkProjectPermission(project, userId, requiredRoles = []) {
    const isOwner = project.owner.toString() === userId.toString();
    
    if (isOwner) return true;

    const collaborator = project.collaborators.find(collab => 
      collab.user.toString() === userId.toString()
    );

    if (!collaborator) return false;

    return requiredRoles.length === 0 || requiredRoles.includes(collaborator.role);
  }
}

export class FileService {
  static async createFile(fileData) {
    const file = new File(fileData);
    await file.save();
    return file;
  }

  static async findFileById(fileId) {
    return await File.findById(fileId)
      .populate('project', 'name owner collaborators')
      .populate('metadata.lastModifiedBy', 'username email')
      .populate('history.modifiedBy', 'username email');
  }

  static async findProjectFiles(projectId) {
    return await File.find({ project: projectId })
      .populate('metadata.lastModifiedBy', 'username email')
      .sort({ path: 1 });
  }

  static async findFileByPath(projectId, path) {
    return await File.findOne({ project: projectId, path });
  }

  static async updateFile(fileId, updateData) {
    return await File.findByIdAndUpdate(fileId, updateData, {
      new: true,
      runValidators: true
    });
  }

  static async deleteFile(fileId) {
    return await File.findByIdAndDelete(fileId);
  }

  static async deleteFolderRecursively(folderId) {
    const folder = await File.findById(folderId);
    if (!folder) return;

    // Delete all children
    for (const childId of folder.children) {
      await this.deleteFolderRecursively(childId);
    }

    // Delete the folder itself
    await File.findByIdAndDelete(folderId);
  }

  static async updateParentChildren(parentId, childId, operation = 'add') {
    const updateOperation = operation === 'add' 
      ? { $push: { children: childId } }
      : { $pull: { children: childId } };

    return await File.findByIdAndUpdate(parentId, updateOperation);
  }

  static async updateProjectStats(projectId, fileType, increment) {
    const updateField = fileType === 'file' ? 'stats.totalFiles' : 'stats.totalFolders';
    return await Project.findByIdAndUpdate(projectId, {
      $inc: { [updateField]: increment }
    });
  }

  static async createDefaultFileStructure(projectId) {
    const defaultFiles = [
      // Folders
      {
        name: 'src',
        path: 'src',
        type: 'folder',
        project: projectId,
        content: '',
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/plain'
        }
      },
      {
        name: 'public',
        path: 'public',
        type: 'folder',
        project: projectId,
        content: '',
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/plain'
        }
      },
      // Source files
      {
        name: 'App.js',
        path: 'src/App.js',
        type: 'file',
        project: projectId,
        content: `import React from 'react';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to React!</h1>
        <p>Start editing to see some magic happen.</p>
      </header>
    </div>
  );
}

export default App;`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/javascript'
        }
      },
      {
        name: 'index.js',
        path: 'src/index.js',
        type: 'file',
        project: projectId,
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/javascript'
        }
      },
      {
        name: 'index.css',
        path: 'src/index.css',
        type: 'file',
        project: projectId,
        content: `body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.App {
  text-align: center;
}

.App-header {
  background-color: #282c34;
  padding: 20px;
  color: white;
}`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/css'
        }
      },
      // Public files
      {
        name: 'index.html',
        path: 'public/index.html',
        type: 'file',
        project: projectId,
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Web site created using create-react-app" />
    <title>React App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/html'
        }
      },
      // Root files
      {
        name: 'package.json',
        path: 'package.json',
        type: 'file',
        project: projectId,
        content: `{
  "name": "react-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'application/json'
        }
      },
      {
        name: 'README.md',
        path: 'README.md',
        type: 'file',
        project: projectId,
        content: `# React App

This project was created with React.

## Available Scripts

In the project directory, you can run:

### \`npm start\`

Runs the app in the development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### \`npm test\`

Launches the test runner in the interactive watch mode.

### \`npm run build\`

Builds the app for production to the \`build\` folder.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).`,
        metadata: {
          encoding: 'utf8',
          mimeType: 'text/markdown'
        }
      }
    ];

    return await File.insertMany(defaultFiles);
  }

  static async duplicateFile(originalFile, newName, newPath) {
    const duplicatedFile = new File({
      name: newName,
      path: newPath,
      type: originalFile.type,
      content: originalFile.content,
      project: originalFile.project,
      parent: originalFile.parent,
      metadata: {
        lastModifiedBy: originalFile.metadata.lastModifiedBy
      },
      history: [{
        content: originalFile.content,
        modifiedBy: originalFile.metadata.lastModifiedBy,
        changeType: 'duplicate'
      }]
    });

    await duplicatedFile.save();
    return duplicatedFile;
  }
}
