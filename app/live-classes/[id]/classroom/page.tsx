"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  Hand,
  MessageSquare,
  Users,
  Settings,
  Send,
  Phone,
  BookOpen,
  Clock,
} from "lucide-react"
import Link from "next/link"
import { initializeSocket, getSocket } from "@/lib/socket"
import { useAuth } from "@/lib/auth-context"

export default function LiveClassroom({ params }: { params: { id: string } }) {
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [handRaised, setHandRaised] = useState(false)
  const [chatMessage, setChatMessage] = useState("")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [classTime, setClassTime] = useState(0) // seconds since class started
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const { user } = useAuth()

  // Mock class data
  const classData = {
    id: params.id,
    title: "React Advanced Patterns & Performance",
    instructor: "Sarah Johnson",
    course: "Full Stack Web Development",
    startTime: "2:00 PM",
    duration: "90 min",
    isRecording: true,
  }

  // Mock participants
  const participants = [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "instructor",
      videoEnabled: true,
      audioEnabled: true,
      isPresenting: true,
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 2,
      name: "John Doe",
      role: "student",
      videoEnabled: true,
      audioEnabled: false,
      handRaised: false,
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 3,
      name: "Jane Smith",
      role: "student",
      videoEnabled: false,
      audioEnabled: true,
      handRaised: true,
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 4,
      name: "Mike Johnson",
      role: "student",
      videoEnabled: true,
      audioEnabled: true,
      handRaised: false,
      avatar: "/placeholder.svg?height=40&width=40",
    },
  ]

  // Mock chat messages
  // const [chatMessages, setChatMessages] = useState([
  //   {
  //     id: 1,
  //     sender: "Sarah Johnson",
  //     message: "Welcome everyone! Let's start with a quick overview.",
  //     timestamp: "2:01 PM",
  //     role: "instructor",
  //   },
  //   {
  //     id: 2,
  //     sender: "John Doe",
  //     message: "Thanks for the session! Looking forward to learning.",
  //     timestamp: "2:02 PM",
  //     role: "student",
  //   },
  //   {
  //     id: 3,
  //     sender: "Jane Smith",
  //     message: "Can you share the slides?",
  //     timestamp: "2:03 PM",
  //     role: "student",
  //   },
  // ])

  // Timer for class duration
  useEffect(() => {
    const timer = setInterval(() => {
      setClassTime((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (user && params.id) {
      const socket = initializeSocket(user._id)

      // Join the class room
      socket.emit("join-class", params.id)

      // Listen for new messages
      socket.on("new-message", (message) => {
        setMessages((prev) => [...prev, message])
      })

      // Load existing messages
      fetchChatMessages()

      return () => {
        socket.emit("leave-class", params.id)
        socket.off("new-message")
      }
    }
  }, [user, params.id])

  const fetchChatMessages = async () => {
    try {
      const response = await fetch(`/api/live-classes/${params.id}/messages`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error)
    }
  }

  const formatClassTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return hours > 0
      ? `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
      : `${mins}:${secs.toString().padStart(2, "0")}`
  }

  // const sendMessage = () => {
  //   if (chatMessage.trim()) {
  //     const newMessage = {
  //       id: chatMessages.length + 1,
  //       sender: "You",
  //       message: chatMessage,
  //       timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  //       role: "student",
  //     }
  //     setChatMessages([...chatMessages, newMessage])
  //     setChatMessage("")
  //   }
  // }

  const sendMessage = () => {
    if (newMessage.trim() && user) {
      const socket = getSocket()
      if (socket) {
        socket.emit("send-message", {
          classId: params.id,
          message: newMessage.trim(),
          userId: user._id,
          userName: `${user.firstName} ${user.lastName}`,
        })
        setNewMessage("")
      }
    }
  }

  const ParticipantVideo = ({ participant }: { participant: any }) => (
    <div className="relative bg-gray-900 rounded-lg aspect-video overflow-hidden">
      {participant.videoEnabled ? (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
          <div className="text-white text-center">
            <Avatar className="h-16 w-16 mx-auto mb-2">
              <AvatarImage src={participant.avatar || "/placeholder.svg"} />
              <AvatarFallback>{participant.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <p className="text-sm">{participant.name}</p>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
          <div className="text-gray-400 text-center">
            <Avatar className="h-16 w-16 mx-auto mb-2">
              <AvatarImage src={participant.avatar || "/placeholder.svg"} />
              <AvatarFallback>{participant.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <p className="text-sm">{participant.name}</p>
          </div>
        </div>
      )}

      {/* Status indicators */}
      <div className="absolute bottom-2 left-2 flex space-x-1">
        {!participant.audioEnabled && (
          <div className="bg-red-500 p-1 rounded">
            <MicOff className="h-3 w-3 text-white" />
          </div>
        )}
        {participant.handRaised && (
          <div className="bg-yellow-500 p-1 rounded">
            <Hand className="h-3 w-3 text-white" />
          </div>
        )}
        {participant.role === "instructor" && <Badge className="text-xs">Instructor</Badge>}
      </div>

      {/* Presenting indicator */}
      {participant.isPresenting && (
        <div className="absolute top-2 left-2">
          <Badge className="bg-green-500">
            <Monitor className="w-3 h-3 mr-1" />
            Presenting
          </Badge>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center space-x-4">
              <Link href="/live-classes" className="flex items-center space-x-2">
                <BookOpen className="h-6 w-6 text-blue-400" />
                <span className="font-bold">LearnHub</span>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-sm font-medium">{classData.title}</h1>
                <p className="text-xs text-gray-400">with {classData.instructor}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {classData.isRecording && (
                <Badge className="bg-red-500 animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full mr-2" />
                  REC
                </Badge>
              )}
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Clock className="h-4 w-4" />
                {formatClassTime(classTime)}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Users className="h-4 w-4" />
                {participants.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-56px)]">
        {/* Main Video Area */}
        <div className="flex-1 p-4">
          <div className="h-full grid grid-cols-2 lg:grid-cols-3 gap-4">
            {participants.map((participant) => (
              <ParticipantVideo key={participant.id} participant={participant} />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-2 bg-gray-700">
              <TabsTrigger value="chat" className="text-white">
                <MessageSquare className="w-4 h-4 mr-2" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="participants" className="text-white">
                <Users className="w-4 h-4 mr-2" />
                People
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chat" className="flex-1 flex flex-col mt-0">
              <div className="p-4 border-b border-gray-700">
                <h3 className="font-medium">Class Chat</h3>
                <p className="text-xs text-gray-400">Be respectful and stay on topic</p>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((message, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-blue-400">{message.userName}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {/* {message.role === "instructor" && (
                          <Badge variant="secondary" className="text-xs">
                            Instructor
                          </Badge>
                        )} */}
                      </div>
                      <p className="text-sm text-gray-300">{message.message}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="p-4 border-t border-gray-700">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                  <Button size="sm" onClick={sendMessage}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="participants" className="flex-1 flex flex-col mt-0">
              <div className="p-4 border-b border-gray-700">
                <h3 className="font-medium">Participants ({participants.length})</h3>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {participants.map((participant) => (
                    <div key={participant.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                          <AvatarFallback>{participant.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{participant.name}</p>
                          {participant.role === "instructor" && (
                            <Badge variant="secondary" className="text-xs">
                              Instructor
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {participant.handRaised && <Hand className="h-4 w-4 text-yellow-400" />}
                        {!participant.audioEnabled && <MicOff className="h-4 w-4 text-red-400" />}
                        {!participant.videoEnabled && <VideoOff className="h-4 w-4 text-red-400" />}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4">
        <div className="flex justify-center space-x-4">
          <Button
            variant={audioEnabled ? "default" : "destructive"}
            size="lg"
            onClick={() => setAudioEnabled(!audioEnabled)}
          >
            {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          </Button>
          <Button
            variant={videoEnabled ? "default" : "destructive"}
            size="lg"
            onClick={() => setVideoEnabled(!videoEnabled)}
          >
            {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          </Button>
          <Button variant={handRaised ? "secondary" : "outline"} size="lg" onClick={() => setHandRaised(!handRaised)}>
            <Hand className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="lg">
            <Monitor className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="lg">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="destructive" size="lg">
            <Phone className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
