import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import LiveClass from "@/lib/models/LiveClass"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const liveClass = await LiveClass.findById(params.id)
      .populate("chatMessages.user", "firstName lastName avatar")
      .select("chatMessages")
      .lean()

    if (!liveClass) {
      return NextResponse.json({ error: "Live class not found" }, { status: 404 })
    }

    const messages = liveClass.chatMessages.map((msg: any) => ({
      id: msg._id,
      sender: `${msg.user.firstName} ${msg.user.lastName}`,
      message: msg.message,
      timestamp: msg.timestamp,
      userId: msg.user._id,
      type: msg.type,
    }))

    return NextResponse.json({ messages })
  } catch (error) {
    console.error("Get messages error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
