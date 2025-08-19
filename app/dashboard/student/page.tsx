"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Play, Clock, Calendar, Award, TrendingUp, Video, Bell, User, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"

interface Enrollment {
  _id: string
  course: {
    _id: string
    title: string
    instructor: {
      firstName: string
      lastName: string
    }
    thumbnail: string
    totalLessons: number
  }
  progress: {
    completedLessons: string[]
    progressPercentage: number
    timeSpent: number
    lastAccessedAt: string
  }
  status: string
}

interface LiveClass {
  _id: string
  title: string
  instructor: {
    firstName: string
    lastName: string
  }
  course: {
    title: string
  }
  scheduledDate: string
  duration: number
  status: string
  currentParticipants: number
  maxParticipants: number
}

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [upcomingClasses, setUpcomingClasses] = useState<LiveClass[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch enrollments
      const enrollmentsResponse = await fetch(`/api/enrollments?student=${user?._id}`)
      if (enrollmentsResponse.ok) {
        const enrollmentsData = await enrollmentsResponse.json()
        setEnrollments(enrollmentsData.data || [])
      }

      // Fetch upcoming live classes
      const classesResponse = await fetch(`/api/live-classes?status=upcoming&student=${user?._id}`)
      if (classesResponse.ok) {
        const classesData = await classesResponse.json()
        setUpcomingClasses(classesData.liveClasses || [])
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
      setError("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow"
    } else {
      return date.toLocaleDateString()
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-blue-600" />
                <span className="text-xl font-bold">LearnHub</span>
              </Link>
              <Badge variant="secondary">Student</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <User className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.firstName}!</h1>
          <p className="text-gray-600">Continue your learning journey and achieve your goals.</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <BookOpen className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
                  <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Hours Learned</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(enrollments.reduce((total, e) => total + (e.progress.timeSpent || 0), 0) / 60)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Award className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {enrollments.filter((e) => e.status === "completed").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Progress</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {enrollments.length > 0
                      ? Math.round(
                          enrollments.reduce((total, e) => total + e.progress.progressPercentage, 0) /
                            enrollments.length,
                        )
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="live-classes">Live Classes</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-6">
            {enrollments.length > 0 ? (
              <div className="grid gap-6">
                {enrollments.map((enrollment) => (
                  <Card key={enrollment._id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        <img
                          src={enrollment.course.thumbnail || "/placeholder.svg"}
                          alt={enrollment.course.title}
                          className="w-full md:w-48 h-32 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-semibold mb-1">{enrollment.course.title}</h3>
                              <p className="text-gray-600">
                                by {enrollment.course.instructor.firstName} {enrollment.course.instructor.lastName}
                              </p>
                            </div>
                            <Badge variant="outline">{enrollment.progress.progressPercentage}% Complete</Badge>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Progress</span>
                                <span>
                                  {enrollment.progress.completedLessons.length}/{enrollment.course.totalLessons} lessons
                                </span>
                              </div>
                              <Progress value={enrollment.progress.progressPercentage} className="h-2" />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                              <Link href={`/courses/${enrollment.course._id}/learn`}>
                                <Button className="w-full sm:w-auto">
                                  <Play className="mr-2 h-4 w-4" />
                                  Continue Learning
                                </Button>
                              </Link>
                              <Link href={`/courses/${enrollment.course._id}`}>
                                <Button variant="outline" className="w-full sm:w-auto">
                                  View Course
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Courses Yet</h3>
                  <p className="text-gray-600 mb-4">Start your learning journey by enrolling in a course.</p>
                  <Link href="/courses">
                    <Button>Browse Courses</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="live-classes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Live Classes</CardTitle>
                <CardDescription>Join your scheduled live sessions</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingClasses.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingClasses.map((liveClass) => (
                      <div key={liveClass._id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <Video className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{liveClass.title}</h4>
                            <p className="text-sm text-gray-600">{liveClass.course.title}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                              <span className="flex items-center">
                                <Calendar className="w-4 h-4 mr-1" />
                                {formatDate(liveClass.scheduledDate)}
                              </span>
                              <span className="flex items-center">
                                <Clock className="w-4 h-4 mr-1" />
                                {formatTime(liveClass.scheduledDate)}
                              </span>
                              <span>{liveClass.duration} min</span>
                            </div>
                          </div>
                        </div>
                        <Link href={`/live-classes/${liveClass._id}/lobby`}>
                          <Button>Join Class</Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Upcoming Classes</h3>
                    <p className="text-gray-600">Check back later for scheduled live sessions.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
