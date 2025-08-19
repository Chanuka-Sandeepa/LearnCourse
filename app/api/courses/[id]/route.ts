import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Course from "@/lib/models/Course"
import Enrollment from "@/lib/models/Enrollment"
import User from "@/lib/models/User"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const course = await Course.findById(params.id)
      .populate("instructor", "firstName lastName avatar bio title rating totalReviews socialLinks")
      .populate("liveClasses")
      .lean()

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    // Get recent reviews
    const recentReviews = await Enrollment.find({
      course: params.id,
      "review.rating": { $exists: true },
    })
      .populate("student", "firstName lastName avatar")
      .select("review student")
      .sort({ "review.reviewedAt": -1 })
      .limit(5)
      .lean()

    return NextResponse.json({
      course,
      recentReviews,
    })
  } catch (error) {
    console.error("Get course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    // TODO: Add authentication and authorization
    const updateData = await request.json()

    const course = await Course.findByIdAndUpdate(params.id, updateData, { new: true, runValidators: true }).populate(
      "instructor",
      "firstName lastName avatar",
    )

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Course updated successfully",
      course,
    })
  } catch (error) {
    console.error("Update course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    // TODO: Add authentication and authorization
    const course = await Course.findByIdAndDelete(params.id)

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    // Remove from instructor's created courses
    await User.findByIdAndUpdate(course.instructor, { $pull: { createdCourses: course._id } })

    return NextResponse.json({
      message: "Course deleted successfully",
    })
  } catch (error) {
    console.error("Delete course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
