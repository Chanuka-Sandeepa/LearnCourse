"use server"

import { revalidatePath } from "next/cache"
import connectDB from "@/lib/mongodb"
import LiveClass from "@/lib/models/LiveClass"
import Course from "@/lib/models/Course"
import { v4 as uuidv4 } from "uuid"

export async function scheduleLiveClass(formData: FormData) {
  try {
    await connectDB()

    // TODO: Get instructor ID from session
    const instructorId = formData.get("instructorId") as string

    const classData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      course: formData.get("course") as string,
      scheduledDate: new Date(formData.get("scheduledDate") as string),
      duration: Number.parseInt(formData.get("duration") as string),
      maxParticipants: Number.parseInt(formData.get("maxParticipants") as string),
      isRecorded: formData.get("isRecorded") === "true",
      requiresApproval: formData.get("requiresApproval") === "true",
      instructor: instructorId,
      meetingId: uuidv4(),
    }

    // Validate required fields
    if (
      !classData.title ||
      !classData.description ||
      !classData.course ||
      !classData.scheduledDate ||
      !classData.duration
    ) {
      return {
        error: "Please fill in all required fields",
      }
    }

    // Verify course exists and instructor owns it
    const course = await Course.findById(classData.course)
    if (!course) {
      return {
        error: "Course not found",
      }
    }

    if (course.instructor.toString() !== instructorId) {
      return {
        error: "You can only create classes for your own courses",
      }
    }

    // Check if scheduled date is in the future
    if (classData.scheduledDate <= new Date()) {
      return {
        error: "Scheduled date must be in the future",
      }
    }

    // Create live class
    const liveClass = new LiveClass(classData)
    await liveClass.save()

    // Update course to include this live class
    await Course.findByIdAndUpdate(classData.course, {
      $push: { liveClasses: liveClass._id },
      hasLiveClasses: true,
    })

    revalidatePath("/dashboard/instructor")
    revalidatePath("/live-classes")

    return {
      success: true,
      message: "Live class scheduled successfully!",
      classId: liveClass._id,
    }
  } catch (error) {
    console.error("Schedule live class error:", error)
    return {
      error: "Failed to schedule live class. Please try again.",
    }
  }
}

export async function sendChatMessage(classId: string, message: string, userId: string) {
  try {
    await connectDB()

    const liveClass = await LiveClass.findById(classId)
    if (!liveClass) {
      return {
        error: "Live class not found",
      }
    }

    // Check if user is a participant or instructor
    const isParticipant = liveClass.participants.some((p) => p.user.toString() === userId && p.status === "joined")
    const isInstructor = liveClass.instructor.toString() === userId

    if (!isParticipant && !isInstructor) {
      return {
        error: "You are not authorized to send messages in this class",
      }
    }

    // Add message to chat
    liveClass.chatMessages.push({
      user: userId,
      message: message.trim(),
      timestamp: new Date(),
      type: "text",
    })

    await liveClass.save()

    return {
      success: true,
      message: "Message sent successfully",
    }
  } catch (error) {
    console.error("Send chat message error:", error)
    return {
      error: "Failed to send message",
    }
  }
}
