"use server"
import bcrypt from "bcryptjs"
import connectDB from "@/lib/mongodb"
import User from "@/lib/models/User"

export async function registerUser(formData: FormData) {
  try {
    await connectDB()

    const firstName = formData.get("firstName") as string
    const lastName = formData.get("lastName") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const role = formData.get("role") as string

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return {
        error: "All fields are required",
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return {
        error: "User already exists with this email",
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "student",
    })

    await user.save()

    return {
      success: true,
      message: "Account created successfully! Please sign in.",
    }
  } catch (error) {
    console.error("Registration error:", error)
    return {
      error: "Something went wrong. Please try again.",
    }
  }
}

export async function loginUser(formData: FormData) {
  try {
    await connectDB()

    const email = formData.get("email") as string
    const password = formData.get("password") as string

    if (!email || !password) {
      return {
        error: "Email and password are required",
      }
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase(),
      isActive: true,
    })

    if (!user) {
      return {
        error: "Invalid email or password",
      }
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return {
        error: "Invalid email or password",
      }
    }

    // Update last login
    user.lastLogin = new Date()
    await user.save()

    // TODO: Set session/cookie here

    return {
      success: true,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    }
  } catch (error) {
    console.error("Login error:", error)
    return {
      error: "Something went wrong. Please try again.",
    }
  }
}
