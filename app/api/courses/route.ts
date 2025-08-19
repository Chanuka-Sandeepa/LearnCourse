import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Course from "@/lib/models/Course"
import User from "@/lib/models/User"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const category = searchParams.get("category")
    const level = searchParams.get("level")
    const search = searchParams.get("search")
    const sortBy = searchParams.get("sortBy") || "createdAt"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build filter query
    const filter: any = { isPublished: true, status: "published" }

    if (category && category !== "all") {
      filter.category = category
    }

    if (level && level !== "all") {
      filter.level = level
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ]
    }

    // Build sort query
    const sort: any = {}
    sort[sortBy] = sortOrder === "desc" ? -1 : 1

    // Calculate pagination
    const skip = (page - 1) * limit

    // Get courses with instructor details
    const courses = await Course.find(filter)
      .populate("instructor", "firstName lastName avatar rating totalReviews")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()

    // Get total count for pagination
    const totalCourses = await Course.countDocuments(filter)
    const totalPages = Math.ceil(totalCourses / limit)

    return NextResponse.json({
      courses,
      pagination: {
        currentPage: page,
        totalPages,
        totalCourses,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    console.error("Get courses error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    // TODO: Add authentication middleware
    const courseData = await request.json()

    // Validate required fields
    const requiredFields = ["title", "description", "instructor", "category", "level", "price"]
    for (const field of requiredFields) {
      if (!courseData[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Verify instructor exists
    const instructor = await User.findById(courseData.instructor)
    if (!instructor || instructor.role !== "instructor") {
      return NextResponse.json({ error: "Invalid instructor" }, { status: 400 })
    }

    // Create course
    const course = new Course(courseData)
    await course.save()

    // Update instructor's created courses
    await User.findByIdAndUpdate(courseData.instructor, { $push: { createdCourses: course._id } })

    // Populate instructor details
    await course.populate("instructor", "firstName lastName avatar")

    return NextResponse.json(
      {
        message: "Course created successfully",
        course,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
