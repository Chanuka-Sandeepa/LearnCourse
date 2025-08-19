"use server"

import { revalidatePath } from "next/cache"
import connectDB from "@/lib/mongodb"
import Enrollment from "@/lib/models/Enrollment"
import Course from "@/lib/models/Course"
import User from "@/lib/models/User"

export async function enrollInCourse(courseId: string, userId: string, paymentInfo: any) {
  try {
    await connectDB()

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
    })

    if (existingEnrollment) {
      return {
        error: "You are already enrolled in this course",
      }
    }

    // Get course details
    const course = await Course.findById(courseId).populate("instructor")
    if (!course) {
      return {
        error: "Course not found",
      }
    }

    // Create enrollment
    const enrollment = new Enrollment({
      student: userId,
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
      $inc: { enrollmentCount: 1, totalRevenue: course.price },
    })

    // Update user enrolled courses
    await User.findByIdAndUpdate(userId, {
      $push: { enrolledCourses: courseId },
    })

    // Update instructor stats
    await User.findByIdAndUpdate(course.instructor._id, {
      $inc: { totalStudents: 1, totalRevenue: course.price },
    })

    revalidatePath("/dashboard/student")
    revalidatePath("/courses")

    return {
      success: true,
      message: "Successfully enrolled in course!",
      enrollmentId: enrollment._id,
    }
  } catch (error) {
    console.error("Enrollment error:", error)
    return {
      error: "Failed to enroll in course. Please try again.",
    }
  }
}
