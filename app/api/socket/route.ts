import { type NextRequest, NextResponse } from "next/server"
import { Server } from "socket.io"

let io: Server

export async function GET(request: NextRequest) {
  if (!io) {
    // Initialize Socket.IO server
    const httpServer = (global as any).httpServer
    io = new Server(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    })

    io.on("connection", (socket) => {
      console.log("User connected:", socket.id)

      // Join live class room
      socket.on("join-class", (classId) => {
        socket.join(`class-${classId}`)
        console.log(`User ${socket.id} joined class ${classId}`)
      })

      // Handle chat messages
      socket.on("send-message", async (data) => {
        const { classId, message, userId, userName } = data

        // Broadcast message to all users in the class
        io.to(`class-${classId}`).emit("new-message", {
          id: Date.now(),
          sender: userName,
          message,
          timestamp: new Date().toISOString(),
          userId,
        })

        // Save message to database
        try {
          const connectDB = (await import("@/lib/mongodb")).default
          const LiveClass = (await import("@/lib/models/LiveClass")).default

          await connectDB()

          await LiveClass.findByIdAndUpdate(classId, {
            $push: {
              chatMessages: {
                user: userId,
                message,
                timestamp: new Date(),
                type: "text",
              },
            },
          })
        } catch (error) {
          console.error("Failed to save message:", error)
        }
      })

      // Handle user leaving
      socket.on("leave-class", (classId) => {
        socket.leave(`class-${classId}`)
        console.log(`User ${socket.id} left class ${classId}`)
      })

      socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id)
      })
    })
  }

  return NextResponse.json({ message: "Socket.IO initialized" })
}
