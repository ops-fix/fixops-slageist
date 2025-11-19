const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['frontend', 'backend', 'database', 'cache', 'queue', 'gateway'],
  },
  x: {
    type: Number,
    required: true,
  },
  y: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});

const architectureSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  components: [componentSchema],
  connections: [
    {
      type: Object,
    },
  ],
  techStack: [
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
architectureSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Architecture', architectureSchema);
