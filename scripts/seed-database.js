import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/learnhub"

// User Schema
const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    role: { type: String, enum: ["student", "instructor", "admin"], default: "student" },
    avatar: String,
    bio: String,
    title: String,
    expertise: [String],
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    createdCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    totalStudents: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true },
)

// Course Schema
const CourseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true },
    level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], required: true },
    price: { type: Number, required: true },
    originalPrice: Number,
    currency: { type: String, default: "USD" },
    thumbnail: { type: String, required: true },
    duration: String,
    totalLessons: { type: Number, default: 0 },
    hasLiveClasses: { type: Boolean, default: false },
    language: { type: String, default: "English" },
    requirements: [String],
    whatYouWillLearn: [String],
    targetAudience: [String],
    tags: [String],
    status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
    enrollmentCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    lessons: [
      {
        title: String,
        description: String,
        videoUrl: String,
        duration: Number,
        order: Number,
        isPreview: { type: Boolean, default: false },
      },
    ],
    liveClasses: [{ type: mongoose.Schema.Types.ObjectId, ref: "LiveClass" }],
  },
  { timestamps: true },
)

// LiveClass Schema
const LiveClassSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    scheduledDate: { type: Date, required: true },
    duration: { type: Number, required: true },
    maxParticipants: { type: Number, default: 50 },
    currentParticipants: { type: Number, default: 0 },
    status: { type: String, enum: ["scheduled", "live", "completed", "cancelled"], default: "scheduled" },
    meetingId: { type: String, required: true, unique: true },
    isRecorded: { type: Boolean, default: false },
    requiresApproval: { type: Boolean, default: false },
    participants: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        joinedAt: Date,
        leftAt: Date,
        status: { type: String, enum: ["registered", "joined", "left", "removed"], default: "registered" },
      },
    ],
    settings: {
      allowChat: { type: Boolean, default: true },
      allowScreenShare: { type: Boolean, default: true },
      allowRecording: { type: Boolean, default: true },
      muteOnEntry: { type: Boolean, default: false },
      waitingRoom: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
)

// Models
const User = mongoose.models.User || mongoose.model("User", UserSchema)
const Course = mongoose.models.Course || mongoose.model("Course", CourseSchema)
const LiveClass = mongoose.models.LiveClass || mongoose.model("LiveClass", LiveClassSchema)

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log("Connected to MongoDB")

    // Clear existing data
    await User.deleteMany({})
    await Course.deleteMany({})
    await LiveClass.deleteMany({})
    console.log("Cleared existing data")

    // Create instructors
    const instructors = [
      {
        email: "sarah.johnson@example.com",
        password: await bcrypt.hash("password123", 12),
        firstName: "Sarah",
        lastName: "Johnson",
        role: "instructor",
        bio: "Full-stack developer with 8+ years of experience in React, Node.js, and modern web technologies.",
        title: "Senior Full-Stack Developer",
        expertise: ["React", "Node.js", "JavaScript", "TypeScript", "MongoDB"],
        isVerified: true,
        rating: 4.8,
        totalReviews: 156,
      },
      {
        email: "michael.chen@example.com",
        password: await bcrypt.hash("password123", 12),
        firstName: "Michael",
        lastName: "Chen",
        role: "instructor",
        bio: "Data scientist and machine learning expert with PhD in Computer Science.",
        title: "Data Science Lead",
        expertise: ["Python", "Machine Learning", "Data Analysis", "TensorFlow", "Pandas"],
        isVerified: true,
        rating: 4.9,
        totalReviews: 89,
      },
      {
        email: "emma.rodriguez@example.com",
        password: await bcrypt.hash("password123", 12),
        firstName: "Emma",
        lastName: "Rodriguez",
        role: "instructor",
        bio: "UX/UI designer with a passion for creating beautiful and functional user experiences.",
        title: "Senior UX Designer",
        expertise: ["UI/UX Design", "Figma", "Adobe Creative Suite", "Design Systems"],
        isVerified: true,
        rating: 4.7,
        totalReviews: 203,
      },
    ]

    const createdInstructors = await User.insertMany(instructors)
    console.log("Created instructors")

    // Create students
    const students = [
      {
        email: "john.doe@example.com",
        password: await bcrypt.hash("password123", 12),
        firstName: "John",
        lastName: "Doe",
        role: "student",
        isVerified: true,
      },
      {
        email: "jane.smith@example.com",
        password: await bcrypt.hash("password123", 12),
        firstName: "Jane",
        lastName: "Smith",
        role: "student",
        isVerified: true,
      },
    ]

    const createdStudents = await User.insertMany(students)
    console.log("Created students")

    // Create courses
    const courses = [
      {
        title: "Full Stack Web Development",
        description:
          "Learn to build modern web applications from scratch using React, Node.js, and MongoDB. This comprehensive course covers everything from frontend development to backend APIs and database design.",
        shortDescription: "Master full-stack development with React, Node.js, and MongoDB",
        instructor: createdInstructors[0]._id,
        category: "Web Development",
        level: "Beginner",
        price: 99,
        originalPrice: 149,
        thumbnail: "/placeholder.svg?height=200&width=300",
        duration: "12 weeks",
        totalLessons: 48,
        hasLiveClasses: true,
        requirements: ["Basic HTML/CSS knowledge", "Computer with internet connection"],
        whatYouWillLearn: [
          "Build full-stack web applications",
          "Master React and modern JavaScript",
          "Create RESTful APIs with Node.js",
          "Work with MongoDB databases",
          "Deploy applications to production",
        ],
        targetAudience: ["Beginner developers", "Career changers", "Students"],
        tags: ["React", "Node.js", "MongoDB", "JavaScript", "Full-Stack"],
        enrollmentCount: 1234,
        rating: 4.8,
        totalReviews: 156,
        lessons: [
          {
            title: "Introduction to Web Development",
            description: "Overview of modern web development",
            duration: 15,
            order: 1,
            isPreview: true,
          },
          {
            title: "Setting Up Development Environment",
            description: "Install and configure development tools",
            duration: 20,
            order: 2,
            isPreview: true,
          },
          {
            title: "HTML & CSS Fundamentals",
            description: "Learn the basics of HTML and CSS",
            duration: 45,
            order: 3,
            isPreview: false,
          },
        ],
      },
      {
        title: "Data Science with Python",
        description:
          "Master data analysis, machine learning, and visualization with Python and popular libraries like Pandas, NumPy, and Scikit-learn.",
        shortDescription: "Learn data science and machine learning with Python",
        instructor: createdInstructors[1]._id,
        category: "Data Science",
        level: "Intermediate",
        price: 149,
        originalPrice: 199,
        thumbnail: "/placeholder.svg?height=200&width=300",
        duration: "16 weeks",
        totalLessons: 56,
        hasLiveClasses: true,
        requirements: ["Basic Python knowledge", "High school mathematics"],
        whatYouWillLearn: [
          "Data analysis with Pandas",
          "Machine learning algorithms",
          "Data visualization",
          "Statistical analysis",
          "Real-world project experience",
        ],
        targetAudience: ["Data analysts", "Python developers", "Business analysts"],
        tags: ["Python", "Data Science", "Machine Learning", "Pandas", "NumPy"],
        enrollmentCount: 856,
        rating: 4.9,
        totalReviews: 89,
        lessons: [
          {
            title: "Introduction to Data Science",
            description: "What is data science and why it matters",
            duration: 20,
            order: 1,
            isPreview: true,
          },
          {
            title: "Python for Data Science",
            description: "Essential Python libraries for data science",
            duration: 30,
            order: 2,
            isPreview: false,
          },
        ],
      },
      {
        title: "UI/UX Design Masterclass",
        description:
          "Create beautiful and user-friendly interfaces with modern design principles and tools. Learn the complete design process from research to prototyping.",
        shortDescription: "Master UI/UX design with modern tools and principles",
        instructor: createdInstructors[2]._id,
        category: "Design",
        level: "Beginner",
        price: 79,
        originalPrice: 129,
        thumbnail: "/placeholder.svg?height=200&width=300",
        duration: "8 weeks",
        totalLessons: 32,
        hasLiveClasses: false,
        requirements: ["No prior design experience needed", "Access to design software (Figma recommended)"],
        whatYouWillLearn: [
          "User research and personas",
          "Wireframing and prototyping",
          "Visual design principles",
          "Design systems creation",
          "Usability testing",
        ],
        targetAudience: ["Aspiring designers", "Developers", "Product managers"],
        tags: ["UI Design", "UX Design", "Figma", "Prototyping", "Design Systems"],
        enrollmentCount: 2341,
        rating: 4.7,
        totalReviews: 203,
        lessons: [
          {
            title: "Introduction to UI/UX Design",
            description: "Understanding the difference between UI and UX",
            duration: 25,
            order: 1,
            isPreview: true,
          },
          {
            title: "Design Thinking Process",
            description: "Learn the 5-stage design thinking methodology",
            duration: 35,
            order: 2,
            isPreview: false,
          },
        ],
      },
    ]

    const createdCourses = await Course.insertMany(courses)
    console.log("Created courses")

    // Create live classes
    const liveClasses = [
      {
        title: "React Advanced Patterns & Performance",
        description: "Deep dive into advanced React patterns, optimization techniques, and performance best practices.",
        instructor: createdInstructors[0]._id,
        course: createdCourses[0]._id,
        scheduledDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        duration: 90,
        maxParticipants: 50,
        currentParticipants: 45,
        status: "scheduled",
        meetingId: uuidv4(),
        isRecorded: true,
        requiresApproval: false,
        participants: [
          {
            user: createdStudents[0]._id,
            status: "registered",
          },
          {
            user: createdStudents[1]._id,
            status: "registered",
          },
        ],
      },
      {
        title: "Machine Learning Model Deployment",
        description: "Learn how to deploy ML models to production using Docker, AWS, and monitoring tools.",
        instructor: createdInstructors[1]._id,
        course: createdCourses[1]._id,
        scheduledDate: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
        duration: 120,
        maxParticipants: 40,
        currentParticipants: 32,
        status: "scheduled",
        meetingId: uuidv4(),
        isRecorded: true,
        requiresApproval: false,
        participants: [
          {
            user: createdStudents[0]._id,
            status: "registered",
          },
        ],
      },
      {
        title: "JavaScript ES2024 Features",
        description: "Explore the latest JavaScript features and how to use them in modern applications.",
        instructor: createdInstructors[0]._id,
        course: createdCourses[0]._id,
        scheduledDate: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago (currently live)
        duration: 90,
        maxParticipants: 75,
        currentParticipants: 67,
        status: "live",
        meetingId: uuidv4(),
        isRecorded: true,
        requiresApproval: false,
        participants: [
          {
            user: createdStudents[0]._id,
            status: "joined",
            joinedAt: new Date(Date.now() - 25 * 60 * 1000),
          },
          {
            user: createdStudents[1]._id,
            status: "joined",
            joinedAt: new Date(Date.now() - 20 * 60 * 1000),
          },
        ],
      },
    ]

    const createdLiveClasses = await LiveClass.insertMany(liveClasses)
    console.log("Created live classes")

    // Update courses with live class references
    await Course.findByIdAndUpdate(createdCourses[0]._id, {
      $push: { liveClasses: { $each: [createdLiveClasses[0]._id, createdLiveClasses[2]._id] } },
      hasLiveClasses: true,
    })

    await Course.findByIdAndUpdate(createdCourses[1]._id, {
      $push: { liveClasses: createdLiveClasses[1]._id },
      hasLiveClasses: true,
    })

    // Update instructors with course references
    await User.findByIdAndUpdate(createdInstructors[0]._id, {
      $push: { createdCourses: createdCourses[0]._id },
      totalStudents: 1234,
      totalRevenue: 123400,
    })

    await User.findByIdAndUpdate(createdInstructors[1]._id, {
      $push: { createdCourses: createdCourses[1]._id },
      totalStudents: 856,
      totalRevenue: 127544,
    })

    await User.findByIdAndUpdate(createdInstructors[2]._id, {
      $push: { createdCourses: createdCourses[2]._id },
      totalStudents: 2341,
      totalRevenue: 185039,
    })

    console.log("Database seeded successfully!")
    console.log("\nCreated:")
    console.log(`- ${instructors.length} instructors`)
    console.log(`- ${students.length} students`)
    console.log(`- ${courses.length} courses`)
    console.log(`- ${liveClasses.length} live classes`)

    console.log("\nTest accounts:")
    console.log("Instructors:")
    console.log("- sarah.johnson@example.com / password123")
    console.log("- michael.chen@example.com / password123")
    console.log("- emma.rodriguez@example.com / password123")
    console.log("\nStudents:")
    console.log("- john.doe@example.com / password123")
    console.log("- jane.smith@example.com / password123")
  } catch (error) {
    console.error("Error seeding database:", error)
  } finally {
    await mongoose.disconnect()
    console.log("Disconnected from MongoDB")
  }
}

// Run the seed function
seedDatabase()
