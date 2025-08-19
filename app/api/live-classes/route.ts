import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import LiveClass from "@/lib/models/LiveClass"
import Course from "@/lib/models/Course"
import { v4 as uuidv4 } from "uuid"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const instructor = searchParams.get("instructor")
    const course = searchParams.get("course")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    // Build filter query
    const filter: any = {}

    if (status) {
      if (status === "live") {
        filter.status = "live"
      } else if (status === "upcoming") {
        filter.status = "scheduled"
        filter.scheduledDate = { $gte: new Date() }
      } else if (status === "past") {
        filter.status = { $in: ["completed", "cancelled"] }
      }
    }

    if (instructor) {
      filter.instructor = instructor
    }

    if (course) {
      filter.course = course
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Get live classes with populated data
    const liveClasses = await LiveClass.find(filter)
      .populate("instructor", "firstName lastName avatar")
      .populate("course", "title category level thumbnail")
      .sort({ scheduledDate: status === "past" ? -1 : 1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Get total count
    const totalClasses = await LiveClass.countDocuments(filter)
    const totalPages = Math.ceil(totalClasses / limit)

    return NextResponse.json({
      liveClasses,
      pagination: {
        currentPage: page,
        totalPages,
        totalClasses,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    console.error("Get live classes error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    // TODO: Add authentication middleware
    const classData = await request.json()

    // Validate required fields
    const requiredFields = ["title", "description", "instructor", "course", "scheduledDate", "duration"]
    for (const field of requiredFields) {
      if (!classData[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Verify course exists and instructor owns it
    const course = await Course.findById(classData.course)
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    if (course.instructor.toString() !== classData.instructor) {
      return NextResponse.json(
        { error: "Unauthorized: You can only create classes for your own courses" },
        { status: 403 },
      )
    }

    // Generate unique meeting ID
    const meetingId = uuidv4()

    // Create live class
    const liveClass = new LiveClass({
      ...classData,
      meetingId,
      scheduledDate: new Date(classData.scheduledDate),
    })

    await liveClass.save()

    // Update course to include this live class
    await Course.findByIdAndUpdate(classData.course, {
      $push: { liveClasses: liveClass._id },
      hasLiveClasses: true,
    })

    // Populate data for response
    await liveClass.populate([
      { path: "instructor", select: "firstName lastName avatar" },
      { path: "course", select: "title category level" },
    ])

    return NextResponse.json(
      {
        message: "Live class scheduled successfully",
        liveClass,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create live class error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
