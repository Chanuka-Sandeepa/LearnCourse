"use server"

import { revalidatePath } from "next/cache"
import connectDB from "@/lib/mongodb"
import Course from "@/lib/models/Course"
import User from "@/lib/models/User"
import Enrollment from "@/lib/models/Enrollment"

export async function createCourse(formData: FormData) {
  try {
    await connectDB()

    // TODO: Get instructor ID from session
    const instructorId = formData.get("instructorId") as string

    const courseData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      shortDescription: formData.get("shortDescription") as string,
      category: formData.get("category") as string,
      level: formData.get("level") as string,
      price: Number.parseFloat(formData.get("price") as string),
      originalPrice: formData.get("originalPrice")
        ? Number.parseFloat(formData.get("originalPrice") as string)
        : undefined,
      thumbnail: formData.get("thumbnail") as string,
      duration: formData.get("duration") as string,
      language: (formData.get("language") as string) || "English",
      requirements: JSON.parse((formData.get("requirements") as string) || "[]"),
      whatYouWillLearn: JSON.parse((formData.get("whatYouWillLearn") as string) || "[]"),
      targetAudience: JSON.parse((formData.get("targetAudience") as string) || "[]"),
      tags: JSON.parse((formData.get("tags") as string) || "[]"),
      instructor: instructorId,
    }

    // Validate required fields
    if (
      !courseData.title ||
      !courseData.description ||
      !courseData.category ||
      !courseData.level ||
      !courseData.price
    ) {
      return {
        error: "Please fill in all required fields",
      }
    }

    // Verify instructor exists
    const instructor = await User.findById(instructorId)
    if (!instructor || instructor.role !== "instructor") {
      return {
        error: "Invalid instructor",
      }
    }

    // Create course
    const course = new Course(courseData)
    await course.save()

    // Update instructor's created courses
    await User.findByIdAndUpdate(instructorId, { $push: { createdCourses: course._id } })

    revalidatePath("/dashboard/instructor")
    revalidatePath("/courses")

    return {
      success: true,
      message: "Course created successfully!",
      courseId: course._id,
    }
  } catch (error) {
    console.error("Create course error:", error)
    return {
      error: "Failed to create course. Please try again.",
    }
  }
}

export async function updateCourseProgress(courseId: string, lessonId: string, userId: string) {
  try {
    await connectDB()

    // Find enrollment
    const enrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
      status: "active",
    })

    if (!enrollment) {
      return {
        error: "Enrollment not found",
      }
    }

    // Add lesson to completed if not already there
    if (!enrollment.progress.completedLessons.includes(lessonId)) {
      enrollment.progress.completedLessons.push(lessonId)
    }

    // Update current lesson
    enrollment.progress.currentLesson = lessonId
    enrollment.progress.lastAccessedAt = new Date()

    // Calculate progress percentage
    const course = await Course.findById(courseId)
    if (course) {
      const progressPercentage = (enrollment.progress.completedLessons.length / course.totalLessons) * 100
      enrollment.progress.progressPercentage = Math.round(progressPercentage)

      // Mark as completed if 100%
      if (progressPercentage >= 100) {
        enrollment.status = "completed"
        enrollment.completedAt = new Date()

        // Update user's completed courses
        await User.findByIdAndUpdate(userId, { $addToSet: { completedCourses: courseId } })
      }
    }

    await enrollment.save()

    revalidatePath("/dashboard/student")

    return {
      success: true,
      progress: enrollment.progress,
    }
  } catch (error) {
    console.error("Update progress error:", error)
    return {
      error: "Failed to update progress",
    }
  }
}
