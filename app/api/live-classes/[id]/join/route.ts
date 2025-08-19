import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import LiveClass from "@/lib/models/LiveClass"
import Enrollment from "@/lib/models/Enrollment"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    // TODO: Get user from authentication middleware
    const { userId } = await request.json()

    const liveClass = await LiveClass.findById(params.id)
      .populate("course", "title")
      .populate("instructor", "firstName lastName")

    if (!liveClass) {
      return NextResponse.json({ error: "Live class not found" }, { status: 404 })
    }

    // Check if class is joinable
    const now = new Date()
    const classStart = new Date(liveClass.scheduledDate)
    const classEnd = new Date(classStart.getTime() + liveClass.duration * 60000)

    if (now < new Date(classStart.getTime() - 15 * 60000)) {
      // 15 minutes before
      return NextResponse.json(
        { error: "Class has not started yet. Please wait until 15 minutes before the scheduled time." },
        { status: 400 },
      )
    }

    if (now > classEnd) {
      return NextResponse.json({ error: "This class has already ended" }, { status: 400 })
    }

    // Check if user is enrolled in the course (unless they're the instructor)
    if (liveClass.instructor._id.toString() !== userId) {
      const enrollment = await Enrollment.findOne({
        student: userId,
        course: liveClass.course._id,
        status: "active",
      })

      if (!enrollment) {
        return NextResponse.json(
          { error: "You must be enrolled in this course to join the live class" },
          { status: 403 },
        )
      }
    }

    // Check if class is at capacity
    if (liveClass.currentParticipants >= liveClass.maxParticipants) {
      return NextResponse.json({ error: "This class is at full capacity" }, { status: 400 })
    }

    // Check if user is already in the class
    const existingParticipant = liveClass.participants.find(
      (p) => p.user.toString() === userId && p.status === "joined",
    )

    if (existingParticipant) {
      return NextResponse.json({
        message: "Already joined",
        meetingId: liveClass.meetingId,
        meetingPassword: liveClass.meetingPassword,
      })
    }

    // Add user to participants or update their status
    const participantIndex = liveClass.participants.findIndex((p) => p.user.toString() === userId)

    if (participantIndex >= 0) {
      liveClass.participants[participantIndex].status = "joined"
      liveClass.participants[participantIndex].joinedAt = new Date()
    } else {
      liveClass.participants.push({
        user: userId,
        joinedAt: new Date(),
        status: "joined",
      })
    }

    // Update current participants count
    liveClass.currentParticipants = liveClass.participants.filter((p) => p.status === "joined").length

    // Update class status to live if it's the first participant and it's time
    if (liveClass.status === "scheduled" && now >= new Date(classStart.getTime() - 5 * 60000)) {
      liveClass.status = "live"
    }

    await liveClass.save()

    return NextResponse.json({
      message: "Successfully joined the live class",
      meetingId: liveClass.meetingId,
      meetingPassword: liveClass.meetingPassword,
      classInfo: {
        title: liveClass.title,
        instructor: liveClass.instructor,
        course: liveClass.course,
        settings: liveClass.settings,
      },
    })
  } catch (error) {
    console.error("Join live class error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
