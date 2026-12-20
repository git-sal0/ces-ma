const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    values: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { collection: 'site_settings', versionKey: false, timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);