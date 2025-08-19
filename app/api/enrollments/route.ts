import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Enrollment from "@/lib/models/Enrollment"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const student = searchParams.get("student")
    const instructor = searchParams.get("instructor")
    const course = searchParams.get("course")
    const status = searchParams.get("status")

    // Build filter
    const filter: any = {}
    if (student) filter.student = student
    if (instructor) filter.instructor = instructor
    if (course) filter.course = course
    if (status) filter.status = status

    const enrollments = await Enrollment.find(filter)
      .populate("course", "title thumbnail totalLessons instructor")
      .populate("student", "firstName lastName avatar")
      .populate("instructor", "firstName lastName")
      .populate({
        path: "course",
        populate: {
          path: "instructor",
          select: "firstName lastName",
        },
      })
      .sort({ enrolledAt: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      data: enrollments,
    })
  } catch (error) {
    console.error("Get enrollments error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const { studentId, courseId, paymentInfo } = await request.json()

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    })

    if (existingEnrollment) {
      return NextResponse.json({ error: "Already enrolled in this course" }, { status: 409 })
    }

    // Get course details
    const Course = (await import("@/lib/models/Course")).default
    const course = await Course.findById(courseId).populate("instructor")

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    // Create enrollment
    const enrollment = new Enrollment({
      student: studentId,
      course: courseId,
      instructor: course.instructor._id,
      paymentInfo,
      progress: {
        completedLessons: [],
        progressPercentage: 0,
        timeSpent: 0,
        lastAccessedAt: new Date(),
      },
    })

    await enrollment.save()

    // Update course enrollment count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: 1 },
    })

    // Update user enrolled courses
    const User = (await import("@/lib/models/User")).default
    await User.findByIdAndUpdate(studentId, {
      $push: { enrolledCourses: courseId },
    })

    return NextResponse.json(
      {
        success: true,
        message: "Successfully enrolled in course",
        enrollment,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create enrollment error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
