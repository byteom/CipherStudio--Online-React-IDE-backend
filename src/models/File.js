import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'File name is required'],
    trim: true,
    maxlength: [255, 'File name cannot exceed 255 characters']
  },
  path: {
    type: String,
    required: [true, 'File path is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['file', 'folder'],
    required: true
  },
  content: {
    type: String,
    default: ''
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    default: null
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  }],
  size: {
    type: Number,
    default: 0
  },
  language: {
    type: String,
    default: 'javascript'
  },
  isBinary: {
    type: Boolean,
    default: false
  },
  permissions: {
    read: {
      type: Boolean,
      default: true
    },
    write: {
      type: Boolean,
      default: true
    },
    delete: {
      type: Boolean,
      default: true
    }
  },
  metadata: {
    encoding: {
      type: String,
      default: 'utf8'
    },
    mimeType: {
      type: String,
      default: 'text/plain'
    },
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  version: {
    type: Number,
    default: 1
  },
  history: [{
    content: String,
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    changeType: {
      type: String,
      enum: ['create', 'update', 'rename', 'move', 'delete'],
      default: 'update'
    }
  }]
}, {
  timestamps: true
});

// Indexes for better performance
fileSchema.index({ project: 1, path: 1 }, { unique: true });
fileSchema.index({ project: 1, parent: 1 });
fileSchema.index({ project: 1, type: 1 });

// Virtual for full path
fileSchema.virtual('fullPath').get(function() {
  return this.path;
});

// Method to get file extension
fileSchema.methods.getExtension = function() {
  if (this.type === 'folder') return null;
  const parts = this.name.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : null;
};

// Method to determine language from extension
fileSchema.methods.getLanguage = function() {
  if (this.type === 'folder') return null;
  
  const extension = this.getExtension();
  const languageMap = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'php': 'php',
    'rb': 'ruby',
    'go': 'go',
    'rs': 'rust',
    'html': 'html',
    'css': 'css',
    'scss': 'scss',
    'sass': 'sass',
    'less': 'less',
    'json': 'json',
    'xml': 'xml',
    'yaml': 'yaml',
    'yml': 'yaml',
    'md': 'markdown',
    'sql': 'sql',
    'sh': 'bash',
    'bash': 'bash',
    'zsh': 'bash',
    'fish': 'fish'
  };
  
  return languageMap[extension] || 'text';
};

// Pre-save middleware to update language
fileSchema.pre('save', function(next) {
  if (this.type === 'file') {
    this.language = this.getLanguage();
  }
  next();
});

const File = mongoose.model('File', fileSchema);

export default File;
