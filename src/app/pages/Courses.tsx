import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { 
  Search, 
  Plus, 
  Users, 
  DollarSign, 
  BookOpen,
  Eye,
  Edit,
  Trash2,
  Star
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";

const mockCourses = [
  {
    id: 1,
    title: "Full Stack Web Development",
    description: "Complete web development bootcamp covering HTML, CSS, JavaScript, React, Node.js, and MongoDB",
    price: "₹5,000",
    enrolled: 485,
    capacity: 500,
    rating: 4.8,
    reviews: 245,
    instructor: "Rajesh Kumar",
    duration: "12 weeks",
    status: "active",
    revenue: "₹2,42,500",
  },
  {
    id: 2,
    title: "Python for Data Science",
    description: "Learn Python programming with focus on data analysis, visualization, and machine learning basics",
    price: "₹5,000",
    enrolled: 325,
    capacity: 400,
    rating: 4.7,
    reviews: 180,
    instructor: "Priya Sharma",
    duration: "10 weeks",
    status: "active",
    revenue: "₹1,62,500",
  },
  {
    id: 3,
    title: "Machine Learning Fundamentals",
    description: "Comprehensive ML course covering algorithms, neural networks, and practical applications",
    price: "₹6,000",
    enrolled: 280,
    capacity: 300,
    rating: 4.9,
    reviews: 156,
    instructor: "Dr. Amit Verma",
    duration: "14 weeks",
    status: "active",
    revenue: "₹1,68,000",
  },
  {
    id: 4,
    title: "React Native Mobile Apps",
    description: "Build cross-platform mobile applications using React Native and modern development practices",
    price: "₹6,000",
    enrolled: 210,
    capacity: 250,
    rating: 4.6,
    reviews: 120,
    instructor: "Sneha Patel",
    duration: "8 weeks",
    status: "active",
    revenue: "₹1,26,000",
  },
  {
    id: 5,
    title: "AWS Cloud Practitioner",
    description: "Master Amazon Web Services fundamentals and prepare for AWS certification",
    price: "₹5,000",
    enrolled: 165,
    capacity: 200,
    rating: 4.7,
    reviews: 95,
    instructor: "Vikram Singh",
    duration: "6 weeks",
    status: "active",
    revenue: "₹82,500",
  },
  {
    id: 6,
    title: "Advanced JavaScript & TypeScript",
    description: "Deep dive into modern JavaScript and TypeScript for professional development",
    price: "₹4,500",
    enrolled: 145,
    capacity: 200,
    rating: 4.8,
    reviews: 78,
    instructor: "Anjali Gupta",
    duration: "8 weeks",
    status: "active",
    revenue: "₹65,250",
  },
];

export function Courses() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);

  const filteredCourses = mockCourses.filter(course =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Courses Management</h1>
          <p className="text-gray-400">Manage all courses and their content</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
              <DialogDescription className="text-gray-400">
                Create a new course for the platform
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Course Title</Label>
                <Input id="title" placeholder="e.g., Full Stack Development" className="bg-gray-800 border-gray-700" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Course description..." className="bg-gray-800 border-gray-700" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input id="price" type="number" placeholder="5000" className="bg-gray-800 border-gray-700" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input id="duration" placeholder="12 weeks" className="bg-gray-800 border-gray-700" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="instructor">Instructor</Label>
                  <Input id="instructor" placeholder="Instructor name" className="bg-gray-800 border-gray-700" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input id="capacity" type="number" placeholder="500" className="bg-gray-800 border-gray-700" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)} className="bg-gray-800 border-gray-700">
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                Create Course
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search courses by title or instructor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white"
            />
          </div>
        </CardContent>
      </Card>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="bg-gray-900 border-gray-800 hover:border-blue-500/50 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <CardTitle className="text-white text-xl mb-2">{course.title}</CardTitle>
                  <CardDescription className="text-gray-400 text-sm line-clamp-2">
                    {course.description}
                  </CardDescription>
                </div>
                <Badge 
                  className="bg-green-500/10 text-green-500 border-green-500/20"
                >
                  {course.status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-white font-medium">{course.rating}</span>
                  <span>({course.reviews})</span>
                </div>
                <span>•</span>
                <span>{course.duration}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Enrollment Progress</span>
                  <span className="text-white font-medium">{course.enrolled}/{course.capacity}</span>
                </div>
                <Progress 
                  value={(course.enrolled / course.capacity) * 100} 
                  className="h-2 bg-gray-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-gray-800">
                <div>
                  <div className="flex items-center gap-2 text-gray-400 mb-1">
                    <Users className="w-4 h-4" />
                    <span className="text-xs">Students</span>
                  </div>
                  <p className="text-lg font-semibold text-white">{course.enrolled}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-gray-400 mb-1">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-xs">Price</span>
                  </div>
                  <p className="text-lg font-semibold text-white">{course.price}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-gray-400 mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs">Revenue</span>
                  </div>
                  <p className="text-lg font-semibold text-green-500">{course.revenue}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <p className="text-gray-400">Instructor</p>
                  <p className="text-white font-medium">{course.instructor}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" className="text-gray-400 hover:text-blue-400">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-gray-400 hover:text-green-400">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
