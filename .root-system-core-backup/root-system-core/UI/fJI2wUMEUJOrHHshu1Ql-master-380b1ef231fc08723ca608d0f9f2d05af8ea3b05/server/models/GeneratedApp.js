const mongoose = require('mongoose');

const generatedAppSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  idea: {
    type: String,
    required: true,
  },
  techStack: {
    type: String,
    required: true,
  },
  features: [
    {
      type: String,
    },
  ],
  components: [
    {
      type: String,
    },
  ],
  code: {
    type: String,
    required: true,
  },
  userId: {
    type: String, // 在实际应用中应该是 ObjectId
  },
  projectId: {
    type: String,
  },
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
generatedAppSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('GeneratedApp', generatedAppSchema);
