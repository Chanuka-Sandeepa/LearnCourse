"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Settings,
  Users,
  Clock,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Volume2,
  VolumeX,
} from "lucide-react"
import Link from "next/link"

export default function ClassLobby({ params }: { params: { id: string } }) {
  const [videoEnabled, setVideoEnabled] = useState(true)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [speakerEnabled, setSpeakerEnabled] = useState(true)
  const [timeUntilStart, setTimeUntilStart] = useState(300) // 5 minutes in seconds

  // Mock class data
  const classData = {
    id: params.id,
    title: "React Advanced Patterns & Performance",
    instructor: "Sarah Johnson",
    course: "Full Stack Web Development",
    startTime: "2:00 PM",
    duration: "90 min",
    description: "Deep dive into advanced React patterns, optimization techniques, and performance best practices.",
    attendees: 45,
    maxAttendees: 50,
  }

  const waitingParticipants = [
    { id: 1, name: "John Doe", avatar: "/placeholder.svg?height=40&width=40" },
    { id: 2, name: "Jane Smith", avatar: "/placeholder.svg?height=40&width=40" },
    { id: 3, name: "Mike Johnson", avatar: "/placeholder.svg?height=40&width=40" },
    { id: 4, name: "Sarah Wilson", avatar: "/placeholder.svg?height=40&width=40" },
    { id: 5, name: "David Brown", avatar: "/placeholder.svg?height=40&width=40" },
  ]

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeUntilStart((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const systemChecks = [
    { name: "Camera", status: videoEnabled ? "working" : "disabled", icon: videoEnabled ? Video : VideoOff },
    { name: "Microphone", status: audioEnabled ? "working" : "disabled", icon: audioEnabled ? Mic : MicOff },
    { name: "Speakers", status: speakerEnabled ? "working" : "disabled", icon: speakerEnabled ? Volume2 : VolumeX },
    { name: "Internet Connection", status: "good", icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/live-classes" className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold">LearnHub</span>
            </Link>
            <Badge className="bg-orange-500">
              <Clock className="w-3 h-3 mr-1" />
              Waiting Room
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Class Info */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{classData.title}</CardTitle>
                    <CardDescription className="text-lg">by {classData.instructor}</CardDescription>
                  </div>
                  <Badge variant="outline">{classData.course}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{classData.description}</p>
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {classData.startTime} ({classData.duration})
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {classData.attendees}/{classData.maxAttendees} participants
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Countdown */}
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">Class starts in</h3>
                  <div className="text-4xl font-bold text-blue-600 mb-4">{formatTime(timeUntilStart)}</div>
                  <p className="text-gray-600">Please wait while the instructor prepares the session</p>
                </div>
              </CardContent>
            </Card>

            {/* Video Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Camera Preview</CardTitle>
                <CardDescription>Check your camera and audio before joining</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative bg-gray-900 rounded-lg aspect-video mb-4 overflow-hidden">
                  {videoEnabled ? (
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Video className="h-12 w-12 mx-auto mb-2" />
                        <p>Camera Preview</p>
                        <p className="text-sm opacity-75">(Simulated)</p>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                      <div className="text-gray-400 text-center">
                        <VideoOff className="h-12 w-12 mx-auto mb-2" />
                        <p>Camera Off</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-center space-x-4">
                  <Button
                    variant={videoEnabled ? "default" : "destructive"}
                    size="lg"
                    onClick={() => setVideoEnabled(!videoEnabled)}
                  >
                    {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                  </Button>
                  <Button
                    variant={audioEnabled ? "default" : "destructive"}
                    size="lg"
                    onClick={() => setAudioEnabled(!audioEnabled)}
                  >
                    {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                  </Button>
                  <Button
                    variant={speakerEnabled ? "default" : "destructive"}
                    size="lg"
                    onClick={() => setSpeakerEnabled(!speakerEnabled)}
                  >
                    {speakerEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  </Button>
                  <Button variant="outline" size="lg">
                    <Settings className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* System Check */}
            <Card>
              <CardHeader>
                <CardTitle>System Check</CardTitle>
                <CardDescription>Ensure everything is working properly</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {systemChecks.map((check, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <check.icon
                          className={`h-4 w-4 ${
                            check.status === "working" || check.status === "good"
                              ? "text-green-500"
                              : check.status === "disabled"
                                ? "text-gray-400"
                                : "text-red-500"
                          }`}
                        />
                        <span className="text-sm">{check.name}</span>
                      </div>
                      <Badge
                        variant={
                          check.status === "working" || check.status === "good"
                            ? "default"
                            : check.status === "disabled"
                              ? "secondary"
                              : "destructive"
                        }
                        className="text-xs"
                      >
                        {check.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Waiting Participants */}
            <Card>
              <CardHeader>
                <CardTitle>Waiting Participants</CardTitle>
                <CardDescription>{waitingParticipants.length} people waiting</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {waitingParticipants.map((participant) => (
                    <div key={participant.id} className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{participant.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{participant.name}</span>
                    </div>
                  ))}
                  <div className="text-center pt-2">
                    <span className="text-xs text-gray-500">
                      +{classData.attendees - waitingParticipants.length} more
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Tips */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Test your audio and video before the class starts</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Find a quiet space with good lighting</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Have your course materials ready</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                    <span>You'll be automatically admitted when the class begins</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <Link href="/live-classes">
            <Button variant="outline">Leave Waiting Room</Button>
          </Link>
          {timeUntilStart === 0 && (
            <Link href={`/live-classes/${params.id}/classroom`}>
              <Button size="lg">
                <Video className="h-5 w-5 mr-2" />
                Join Class Now
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
