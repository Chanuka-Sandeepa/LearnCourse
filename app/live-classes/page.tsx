"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Search, Video, Calendar, Clock, Users, Play, Zap, Filter, Bell } from "lucide-react"
import Link from "next/link"

export default function LiveClassesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [liveClasses, setLiveClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchLiveClasses()
  }, [selectedCategory])

  const fetchLiveClasses = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (selectedCategory !== "all") params.append("category", selectedCategory)

      const response = await fetch(`/api/live-classes?${params}`)

      if (response.ok) {
        const data = await response.json()
        setLiveClasses(data.liveClasses || [])
      } else {
        setError("Failed to load live classes")
      }
    } catch (error) {
      console.error("Failed to fetch live classes:", error)
      setError("Failed to load live classes")
    } finally {
      setLoading(false)
    }
  }

  // Filter classes by status
  const liveNow = liveClasses.filter((c) => c.status === "live")
  const upcomingClasses = liveClasses.filter((c) => c.status === "scheduled" && new Date(c.scheduledDate) >= new Date())
  const pastClasses = liveClasses.filter((c) => c.status === "completed")

  const categories = ["Web Development", "Data Science", "Design", "Backend Development", "Cloud Computing"]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "live":
        return (
          <Badge className="bg-red-500 animate-pulse">
            <Zap className="w-3 h-3 mr-1" />
            LIVE
          </Badge>
        )
      case "starting-soon":
        return (
          <Badge className="bg-orange-500">
            <Clock className="w-3 h-3 mr-1" />
            Starting Soon
          </Badge>
        )
      case "upcoming":
        return <Badge variant="outline">Upcoming</Badge>
      case "completed":
        return <Badge variant="secondary">Completed</Badge>
      default:
        return null
    }
  }

  const getActionButton = (classItem: any) => {
    switch (classItem.status) {
      case "live":
        return (
          <Link href={`/live-classes/${classItem.id}/classroom`}>
            <Button className="w-full bg-red-500 hover:bg-red-600">
              <Play className="w-4 h-4 mr-2" />
              Join Live
            </Button>
          </Link>
        )
      case "starting-soon":
        return (
          <Link href={`/live-classes/${classItem.id}/lobby`}>
            <Button className="w-full">
              <Video className="w-4 h-4 mr-2" />
              Enter Lobby
            </Button>
          </Link>
        )
      case "upcoming":
        return (
          <Button variant="outline" className="w-full">
            <Bell className="w-4 h-4 mr-2" />
            Set Reminder
          </Button>
        )
      case "completed":
        return classItem.recording ? (
          <Link href={`/live-classes/${classItem.id}/recording`}>
            <Button variant="outline" className="w-full">
              <Play className="w-4 h-4 mr-2" />
              Watch Recording
            </Button>
          </Link>
        ) : (
          <Button variant="outline" className="w-full" disabled>
            No Recording
          </Button>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">LearnHub</span>
            </Link>
            <nav className="hidden md:flex space-x-8">
              <Link href="/courses" className="text-gray-700 hover:text-blue-600">
                Courses
              </Link>
              <Link href="/live-classes" className="text-blue-600 font-medium">
                Live Classes
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/auth/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Live Classes</h1>
          <p className="text-gray-600">
            Join interactive live sessions with expert instructors and fellow students from around the world.
          </p>
        </div>

        {/* Live Now Alert */}
        {liveNow.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-red-500 p-2 rounded-full animate-pulse">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-900">Classes Live Now!</h3>
                  <p className="text-red-700">Don't miss out on these ongoing sessions</p>
                </div>
              </div>
              <Badge className="bg-red-500 text-white">{liveNow.length} Live</Badge>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search live classes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
        </div>

        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="live" className="relative">
              Live Now
              {liveNow.length > 0 && <Badge className="ml-2 bg-red-500 text-white text-xs">{liveNow.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past Classes</TabsTrigger>
          </TabsList>

          {/* Live Now Tab */}
          <TabsContent value="live" className="space-y-6">
            {liveNow.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveNow.map((classItem) => (
                  <Card key={classItem.id} className="overflow-hidden border-red-200 bg-red-50">
                    <div className="relative">
                      <img
                        src={classItem.thumbnail || "/placeholder.svg"}
                        alt={classItem.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-2 right-2">{getStatusBadge(classItem.status)}</div>
                      <Badge className="absolute top-2 left-2" variant="secondary">
                        {classItem.level}
                      </Badge>
                    </div>
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline">{classItem.category}</Badge>
                        <span className="text-sm text-gray-600">Started at {classItem.startedAt}</span>
                      </div>
                      <CardTitle className="text-lg leading-tight">{classItem.title}</CardTitle>
                      <CardDescription>by {classItem.instructor}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{classItem.description}</p>
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {classItem.attendees}/{classItem.maxAttendees}
                        </div>
                        <span className="text-green-600 font-medium">Live Now</span>
                      </div>
                      {getActionButton(classItem)}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Live Classes</h3>
                <p className="text-gray-600">There are no classes currently live. Check upcoming classes!</p>
              </div>
            )}
          </TabsContent>

          {/* Upcoming Tab */}
          <TabsContent value="upcoming" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingClasses.map((classItem) => (
                <Card key={classItem.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img
                      src={classItem.thumbnail || "/placeholder.svg"}
                      alt={classItem.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2">{getStatusBadge(classItem.status)}</div>
                    <Badge className="absolute top-2 left-2" variant="secondary">
                      {classItem.level}
                    </Badge>
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline">{classItem.category}</Badge>
                      <div className="text-right text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {classItem.date}
                        </div>
                        <div className="flex items-center mt-1">
                          <Clock className="w-4 h-4 mr-1" />
                          {classItem.time}
                        </div>
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">{classItem.title}</CardTitle>
                    <CardDescription>by {classItem.instructor}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{classItem.description}</p>
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {classItem.attendees}/{classItem.maxAttendees}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {classItem.duration}
                      </div>
                    </div>
                    {getActionButton(classItem)}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Past Classes Tab */}
          <TabsContent value="past" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastClasses.map((classItem) => (
                <Card key={classItem.id} className="overflow-hidden hover:shadow-lg transition-shadow opacity-90">
                  <div className="relative">
                    <img
                      src={classItem.thumbnail || "/placeholder.svg"}
                      alt={classItem.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2">{getStatusBadge(classItem.status)}</div>
                    <Badge className="absolute top-2 left-2" variant="secondary">
                      {classItem.level}
                    </Badge>
                    {classItem.recording && (
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <Play className="h-12 w-12 text-white" />
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline">{classItem.category}</Badge>
                      <div className="text-right text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {classItem.date}
                        </div>
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">{classItem.title}</CardTitle>
                    <CardDescription>by {classItem.instructor}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{classItem.description}</p>
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {classItem.attendees} attended
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {classItem.duration}
                      </div>
                    </div>
                    {getActionButton(classItem)}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
