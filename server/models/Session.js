import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  transcript: String,
  meetingType: String,
  speakerLabels: Object,
  result: Object,
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model('Session', sessionSchema)