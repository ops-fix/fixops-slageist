const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['ecommerce', 'social', 'enterprise', 'blog', 'portfolio', 'other'],
  },
  techStack: [
    {
      type: String,
      required: true,
    },
  ],
  components: [
    {
      type: String,
      required: true,
    },
  ],
  code: {
    type: String,
    required: true,
  },
  previewImage: {
    type: String,
  },
  tags: [
    {
      type: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// 更新时间戳
templateSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Template', templateSchema);
