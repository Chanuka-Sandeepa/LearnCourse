import mongoose, { type Document, Schema } from "mongoose"

export interface IEnrollment extends Document {
  _id: string
  student: string
  course: string
  instructor: string
  enrolledAt: Date
  completedAt?: Date
  progress: {
    completedLessons: string[]
    currentLesson?: string
    progressPercentage: number
    timeSpent: number // in minutes
    lastAccessedAt: Date
  }
  status: "active" | "completed" | "dropped" | "refunded"
  paymentInfo: {
    amount: number
    currency: string
    paymentMethod: string
    transactionId: string
    paidAt: Date
  }
  certificate?: string
  review?: {
    rating: number
    comment: string
    reviewedAt: Date
  }
  createdAt: Date
  updatedAt: Date
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
    progress: {
      completedLessons: [
        {
          type: Schema.Types.ObjectId,
        },
      ],
      currentLesson: Schema.Types.ObjectId,
      progressPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      timeSpent: {
        type: Number,
        default: 0,
      },
      lastAccessedAt: {
        type: Date,
        default: Date.now,
      },
    },
    status: {
      type: String,
      enum: ["active", "completed", "dropped", "refunded"],
      default: "active",
    },
    paymentInfo: {
      amount: {
        type: Number,
        required: true,
      },
      currency: {
        type: String,
        default: "USD",
      },
      paymentMethod: String,
      transactionId: String,
      paidAt: {
        type: Date,
        default: Date.now,
      },
    },
    certificate: {
      type: Schema.Types.ObjectId,
      ref: "Certificate",
    },
    review: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      reviewedAt: Date,
    },
  },
  {
    timestamps: true,
  },
)

// Compound indexes
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true })
EnrollmentSchema.index({ instructor: 1 })
EnrollmentSchema.index({ status: 1 })
EnrollmentSchema.index({ enrolledAt: -1 })

export default mongoose.models.Enrollment || mongoose.model<IEnrollment>("Enrollment", EnrollmentSchema)
