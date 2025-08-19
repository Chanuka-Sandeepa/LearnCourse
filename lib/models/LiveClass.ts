import mongoose, { type Document, Schema } from "mongoose"

export interface ILiveClass extends Document {
  _id: string
  title: string
  description: string
  instructor: string
  course: string
  scheduledDate: Date
  duration: number // in minutes
  maxParticipants: number
  currentParticipants: number
  status: "scheduled" | "live" | "completed" | "cancelled"
  meetingId: string
  meetingPassword?: string
  isRecorded: boolean
  recordingUrl?: string
  requiresApproval: boolean
  participants: {
    user: string
    joinedAt?: Date
    leftAt?: Date
    status: "registered" | "joined" | "left" | "removed"
  }[]
  chatMessages: {
    user: string
    message: string
    timestamp: Date
    type: "text" | "system"
  }[]
  settings: {
    allowChat: boolean
    allowScreenShare: boolean
    allowRecording: boolean
    muteOnEntry: boolean
    waitingRoom: boolean
  }
  createdAt: Date
  updatedAt: Date
}

const LiveClassSchema = new Schema<ILiveClass>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
      min: 15,
      max: 480, // 8 hours max
    },
    maxParticipants: {
      type: Number,
      default: 50,
      min: 1,
      max: 500,
    },
    currentParticipants: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["scheduled", "live", "completed", "cancelled"],
      default: "scheduled",
    },
    meetingId: {
      type: String,
      required: true,
      unique: true,
    },
    meetingPassword: String,
    isRecorded: {
      type: Boolean,
      default: false,
    },
    recordingUrl: String,
    requiresApproval: {
      type: Boolean,
      default: false,
    },
    participants: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        joinedAt: Date,
        leftAt: Date,
        status: {
          type: String,
          enum: ["registered", "joined", "left", "removed"],
          default: "registered",
        },
      },
    ],
    chatMessages: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        message: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        type: {
          type: String,
          enum: ["text", "system"],
          default: "text",
        },
      },
    ],
    settings: {
      allowChat: {
        type: Boolean,
        default: true,
      },
      allowScreenShare: {
        type: Boolean,
        default: true,
      },
      allowRecording: {
        type: Boolean,
        default: true,
      },
      muteOnEntry: {
        type: Boolean,
        default: false,
      },
      waitingRoom: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  },
)

// Indexes
LiveClassSchema.index({ instructor: 1 })
LiveClassSchema.index({ course: 1 })
LiveClassSchema.index({ scheduledDate: 1 })
LiveClassSchema.index({ status: 1 })
LiveClassSchema.index({ meetingId: 1 })

export default mongoose.models.LiveClass || mongoose.model<ILiveClass>("LiveClass", LiveClassSchema)
