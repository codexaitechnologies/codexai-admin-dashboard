import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  Plus, 
  BookOpen,
  Video,
  FileText,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Edit,
  Trash2,
  Clock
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
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const mockCurriculum = [
  {
    id: 1,
    courseName: "Full Stack Web Development",
    modules: [
      {
        id: 1,
        title: "Introduction to Web Development",
        duration: "4 hours",
        lessons: 8,
        completed: 8,
        expanded: false,
        content: [
          { id: 1, type: "video", title: "What is Web Development?", duration: "15 min", completed: true },
          { id: 2, type: "video", title: "Setting Up Development Environment", duration: "30 min", completed: true },
          { id: 3, type: "document", title: "HTML Basics Cheat Sheet", duration: "10 min", completed: true },
          { id: 4, type: "video", title: "Your First Web Page", duration: "45 min", completed: true },
        ],
      },
      {
        id: 2,
        title: "HTML & CSS Fundamentals",
        duration: "12 hours",
        lessons: 15,
        completed: 10,
        expanded: false,
        content: [
          { id: 1, type: "video", title: "HTML Elements and Structure", duration: "40 min", completed: true },
          { id: 2, type: "video", title: "CSS Styling Basics", duration: "50 min", completed: true },
          { id: 3, type: "video", title: "Flexbox Layout", duration: "35 min", completed: false },
          { id: 4, type: "video", title: "Grid Layout System", duration: "40 min", completed: false },
        ],
      },
      {
        id: 3,
        title: "JavaScript Programming",
        duration: "20 hours",
        lessons: 25,
        completed: 5,
        expanded: false,
        content: [
          { id: 1, type: "video", title: "JavaScript Basics", duration: "45 min", completed: true },
          { id: 2, type: "video", title: "Variables and Data Types", duration: "35 min", completed: false },
          { id: 3, type: "document", title: "JS ES6 Features Guide", duration: "15 min", completed: false },
        ],
      },
    ],
  },
  {
    id: 2,
    courseName: "Python for Data Science",
    modules: [
      {
        id: 1,
        title: "Python Fundamentals",
        duration: "10 hours",
        lessons: 12,
        completed: 12,
        expanded: false,
        content: [
          { id: 1, type: "video", title: "Python Installation and Setup", duration: "20 min", completed: true },
          { id: 2, type: "video", title: "Python Syntax and Variables", duration: "40 min", completed: true },
        ],
      },
      {
        id: 2,
        title: "Data Analysis with Pandas",
        duration: "15 hours",
        lessons: 18,
        completed: 8,
        expanded: false,
        content: [
          { id: 1, type: "video", title: "Introduction to Pandas", duration: "30 min", completed: true },
          { id: 2, type: "video", title: "DataFrames and Series", duration: "45 min", completed: false },
        ],
      },
    ],
  },
];

export function Curriculum() {
  const [curriculum, setCurriculum] = useState(mockCurriculum);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState("");

  const toggleModule = (courseId: number, moduleId: number) => {
    setCurriculum(curriculum.map(course =>
      course.id === courseId
        ? {
            ...course,
            modules: course.modules.map(module =>
              module.id === moduleId
                ? { ...module, expanded: !module.expanded }
                : module
            ),
          }
        : course
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Curriculum Management</h1>
          <p className="text-gray-400">Manage course modules and lessons</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Module
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Module</DialogTitle>
              <DialogDescription className="text-gray-400">
                Create a new learning module
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="course">Select Course</Label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger className="bg-gray-800 border-gray-700">
                    <SelectValue placeholder="Choose a course" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="course1">Full Stack Web Development</SelectItem>
                    <SelectItem value="course2">Python for Data Science</SelectItem>
                    <SelectItem value="course3">Machine Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="moduleTitle">Module Title</Label>
                <Input id="moduleTitle" placeholder="e.g., Introduction to React" className="bg-gray-800 border-gray-700" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="moduleDescription">Description</Label>
                <Textarea id="moduleDescription" placeholder="Module description..." className="bg-gray-800 border-gray-700" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input id="duration" placeholder="12 hours" className="bg-gray-800 border-gray-700" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lessons">Number of Lessons</Label>
                  <Input id="lessons" type="number" placeholder="15" className="bg-gray-800 border-gray-700" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)} className="bg-gray-800 border-gray-700">
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                Create Module
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Curriculum List */}
      <div className="space-y-6">
        {curriculum.map((course) => (
          <Card key={course.id} className="bg-gray-900 border-gray-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white text-xl flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                    {course.courseName}
                  </CardTitle>
                  <CardDescription className="text-gray-400 mt-1">
                    {course.modules.length} modules • {course.modules.reduce((acc, m) => acc + m.lessons, 0)} lessons
                  </CardDescription>
                </div>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Lesson
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {course.modules.map((module) => (
                <div key={module.id} className="border border-gray-800 rounded-lg overflow-hidden">
                  {/* Module Header */}
                  <div 
                    className="flex items-center justify-between p-4 bg-gray-800/50 cursor-pointer hover:bg-gray-800"
                    onClick={() => toggleModule(course.id, module.id)}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <button className="text-gray-400">
                        {module.expanded ? (
                          <ChevronDown className="w-5 h-5" />
                        ) : (
                          <ChevronRight className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1">
                        <h3 className="text-white font-medium">{module.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {module.duration}
                          </span>
                          <span>{module.lessons} lessons</span>
                          <Badge variant="outline" className="text-xs bg-green-500/10 text-green-500 border-green-500/20">
                            {module.completed}/{module.lessons} completed
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" className="text-gray-400 hover:text-green-400">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Module Content */}
                  {module.expanded && (
                    <div className="p-4 space-y-2 bg-gray-900/50">
                      {module.content.map((item) => (
                        <div 
                          key={item.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors"
                        >
                          <div className={`p-2 rounded ${
                            item.type === "video" 
                              ? "bg-purple-500/10 text-purple-500" 
                              : "bg-blue-500/10 text-blue-500"
                          }`}>
                            {item.type === "video" ? (
                              <Video className="w-4 h-4" />
                            ) : (
                              <FileText className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-white text-sm font-medium">{item.title}</p>
                            <p className="text-gray-400 text-xs">{item.duration}</p>
                          </div>
                          {item.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-600" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
