import mongoose, { type Document, Schema } from "mongoose"

export interface ICourse extends Document {
  _id: string
  title: string
  description: string
  shortDescription: string
  instructor: string
  category: string
  level: "Beginner" | "Intermediate" | "Advanced"
  price: number
  originalPrice?: number
  currency: string
  thumbnail: string
  previewVideo?: string
  duration: string
  totalLessons: number
  hasLiveClasses: boolean
  language: string
  subtitles: string[]
  requirements: string[]
  whatYouWillLearn: string[]
  targetAudience: string[]
  tags: string[]
  status: "draft" | "published" | "archived"
  isPublished: boolean
  publishedAt?: Date
  enrollmentCount: number
  rating: number
  totalReviews: number
  totalRevenue: number
  lessons: {
    _id: string
    title: string
    description: string
    videoUrl?: string
    duration: number
    order: number
    isPreview: boolean
    resources: {
      title: string
      url: string
      type: "pdf" | "video" | "link" | "file"
    }[]
  }[]
  liveClasses: string[]
  createdAt: Date
  updatedAt: Date
}

const CourseSchema = new Schema<ICourse>(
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
    shortDescription: {
      type: String,
      required: true,
      maxlength: 200,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: Number,
    currency: {
      type: String,
      default: "USD",
    },
    thumbnail: {
      type: String,
      required: true,
    },
    previewVideo: String,
    duration: String,
    totalLessons: {
      type: Number,
      default: 0,
    },
    hasLiveClasses: {
      type: Boolean,
      default: false,
    },
    language: {
      type: String,
      default: "English",
    },
    subtitles: [String],
    requirements: [String],
    whatYouWillLearn: [String],
    targetAudience: [String],
    tags: [String],
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: Date,
    enrollmentCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    totalRevenue: {
      type: Number,
      default: 0,
    },
    lessons: [
      {
        title: {
          type: String,
          required: true,
        },
        description: String,
        videoUrl: String,
        duration: {
          type: Number,
          required: true,
        },
        order: {
          type: Number,
          required: true,
        },
        isPreview: {
          type: Boolean,
          default: false,
        },
        resources: [
          {
            title: String,
            url: String,
            type: {
              type: String,
              enum: ["pdf", "video", "link", "file"],
            },
          },
        ],
      },
    ],
    liveClasses: [
      {
        type: Schema.Types.ObjectId,
        ref: "LiveClass",
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Indexes
CourseSchema.index({ instructor: 1 })
CourseSchema.index({ category: 1 })
CourseSchema.index({ level: 1 })
CourseSchema.index({ isPublished: 1 })
CourseSchema.index({ rating: -1 })
CourseSchema.index({ enrollmentCount: -1 })
CourseSchema.index({ createdAt: -1 })

export default mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema)
