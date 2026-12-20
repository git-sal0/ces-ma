const mongoose = require('mongoose');

const roleConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    rolePerms: {
      owner: { type: [String], default: [] },
      admin: { type: [String], default: [] },
      editor: { type: [String], default: [] },
      moderator: { type: [String], default: [] },
    },
  },
  { collection: 'role_configs', versionKey: false, timestamps: true }
);

module.exports = mongoose.model('RoleConfig', roleConfigSchema);