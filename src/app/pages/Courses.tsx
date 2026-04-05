import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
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
  Star,
  AlertCircle,
  Loader,
  X,
  RefreshCw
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { getCourses, createCourse, deleteCourse } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import type { Course } from "../../lib/api/types.courses";
import { useAppState } from "../../lib/context/AppContext";

export function Courses() {
  const navigate = useNavigate();
  const { courses: appCourses, setCourses: setAppCourses } = useAppState();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [courses, setCourses] = useState<Course[]>(appCourses || []);
  const [loading, setLoading] = useState(appCourses ? false : true);
  const [error, setError] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form state for new course
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    duration: "",
    projectCount: "",
    image: "",
    color: "#3B82F6",
    isFlagship: false,
    highlights: [] as string[],
    features: [] as string[],
    outcomes: [] as string[],
    curriculum: [] as any[],
  });

  const [newHighlight, setNewHighlight] = useState("");
  const [newFeature, setNewFeature] = useState("");
  const [newOutcome, setNewOutcome] = useState("");
  const [newModule, setNewModule] = useState({ week: "", title: "", topics: [""] });

  // Fetch or load courses from app state
  useEffect(() => {
    const loadCourses = async () => {
      // If courses already in appState, use them
      if (appCourses) {
        logger.info("Loading courses from app state", { count: appCourses.length });
        setCourses(appCourses);
        setLoading(false);
        return;
      }

      // Otherwise fetch from API
      try {
        setLoading(true);
        setError("");
        logger.info("Fetching courses from API...");

        const response = await getCourses({ limit: 10 });
        setCourses(response.courses);
        setAppCourses(response.courses);
        
        logger.info("Courses loaded successfully from API", { count: response.count });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch courses";
        setError(errorMessage);
        logger.error("Failed to fetch courses:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [appCourses, setAppCourses]);

  // Refresh courses by fetching from API
  const handleRefreshCourses = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing courses from API...");

      const response = await getCourses({ limit: 10 });
      setCourses(response.courses);
      setAppCourses(response.courses);
      
      logger.info("Courses refreshed successfully", { count: response.count });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh courses";
      setError(errorMessage);
      logger.error("Failed to refresh courses:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHighlight = () => {
    if (newHighlight.trim()) {
      setFormData({
        ...formData,
        highlights: [...formData.highlights, newHighlight],
      });
      setNewHighlight("");
    }
  };

  const handleRemoveHighlight = (idx: number) => {
    setFormData({
      ...formData,
      highlights: formData.highlights.filter((_, i) => i !== idx),
    });
  };

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, newFeature],
      });
      setNewFeature("");
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_, i) => i !== idx),
    });
  };

  const handleAddOutcome = () => {
    if (newOutcome.trim()) {
      setFormData({
        ...formData,
        outcomes: [...formData.outcomes, newOutcome],
      });
      setNewOutcome("");
    }
  };

  const handleRemoveOutcome = (idx: number) => {
    setFormData({
      ...formData,
      outcomes: formData.outcomes.filter((_, i) => i !== idx),
    });
  };

  const handleAddModule = () => {
    if (newModule.week.trim() && newModule.title.trim() && newModule.topics.some(t => t.trim())) {
      setFormData({
        ...formData,
        curriculum: [...formData.curriculum, { ...newModule }],
      });
      setNewModule({ week: "", title: "", topics: [""] });
    }
  };

  const handleRemoveModule = (idx: number) => {
    setFormData({
      ...formData,
      curriculum: formData.curriculum.filter((_, i) => i !== idx),
    });
  };

  const handleUpdateModuleTopic = (topicIdx: number, value: string) => {
    const topics = [...newModule.topics];
    topics[topicIdx] = value;
    setNewModule({ ...newModule, topics });
  };

  const handleAddModuleTopic = () => {
    setNewModule({
      ...newModule,
      topics: [...newModule.topics, ""],
    });
  };

  const handleRemoveModuleTopic = (topicIdx: number) => {
    setNewModule({
      ...newModule,
      topics: newModule.topics.filter((_, i) => i !== topicIdx),
    });
  };

  // Helper function to generate URL-friendly link from title
  const generateLink = (title: string): string => {
    return `courses/${title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;
  };

  // Helper function to generate colorClass based on color value
  const generateColorClass = (color: string) => {
    const colorMap: { [key: string]: any } = {
      "#3B82F6": {
        from: "from-blue-500",
        to: "to-cyan-500",
        icon: "text-blue-600",
        badge: "bg-blue-100",
        border: "border-blue-200",
        hoverBorder: "hover:border-blue-400",
        hoverShadow: "hover:shadow-blue-500/20",
      },
      "#FF6B6B": {
        from: "from-red-500",
        to: "to-pink-500",
        icon: "text-red-600",
        badge: "bg-red-100",
        border: "border-red-200",
        hoverBorder: "hover:border-red-400",
        hoverShadow: "hover:shadow-red-500/20",
      },
      "#10B981": {
        from: "from-green-500",
        to: "to-emerald-500",
        icon: "text-green-600",
        badge: "bg-green-100",
        border: "border-green-200",
        hoverBorder: "hover:border-green-400",
        hoverShadow: "hover:shadow-green-500/20",
      },
      "#F59E0B": {
        from: "from-amber-500",
        to: "to-orange-500",
        icon: "text-amber-600",
        badge: "bg-amber-100",
        border: "border-amber-200",
        hoverBorder: "hover:border-amber-400",
        hoverShadow: "hover:shadow-amber-500/20",
      },
      "#8B5CF6": {
        from: "from-purple-500",
        to: "to-violet-500",
        icon: "text-purple-600",
        badge: "bg-purple-100",
        border: "border-purple-200",
        hoverBorder: "hover:border-purple-400",
        hoverShadow: "hover:shadow-purple-500/20",
      },
      "#FF6600": {
        from: "from-orange-500",
        to: "to-red-500",
        icon: "text-orange-600",
        badge: "bg-orange-100",
        border: "border-orange-200",
        hoverBorder: "hover:border-orange-400",
        hoverShadow: "hover:shadow-orange-500/20",
      },
    };

    // Return the color class for the selected color, or default to blue
    return colorMap[color] || colorMap["#3B82F6"];
  };

  const handleCreateCourse = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      alert("Please fill in required fields: Title and Description");
      return;
    }

    try {
      setCreating(true);
      logger.info("Creating new course:", formData);

      const courseData = {
        title: formData.title,
        description: formData.description,
        price: parseInt(formData.price) || 0,
        duration: formData.duration,
        projectCount: parseInt(formData.projectCount) || 0,
        image: formData.image,
        color: formData.color,
        isFlagship: formData.isFlagship,
        iconName: "Code",
        link: generateLink(formData.title),
        colorClass: generateColorClass(formData.color),
        highlights: formData.highlights,
        features: formData.features,
        outcomes: formData.outcomes,
        curriculum: formData.curriculum,
      };

      logger.info("New course request body:", courseData);
      console.log("📤 CREATE COURSE REQUEST BODY:", courseData);

      await createCourse(courseData);

      logger.info("Course created successfully");

      // Reset form
      setFormData({
        title: "",
        description: "",
        price: "",
        duration: "",
        projectCount: "",
        image: "",
        color: "#3B82F6",
        isFlagship: false,
        highlights: [],
        features: [],
        outcomes: [],
        curriculum: [],
      });
      setNewHighlight("");
      setNewFeature("");
      setNewOutcome("");
      setNewModule({ week: "", title: "", topics: [""] });
      setShowAddDialog(false);

      // Refresh courses list and update app state
      const response = await getCourses({ limit: 10 });
      setCourses(response.courses);
      setAppCourses(response.courses);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create course";
      logger.error("Failed to create course:", errorMessage);
      alert("Error creating course: " + errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      price: "",
      duration: "",
      projectCount: "",
      image: "",
      color: "#3B82F6",
      isFlagship: false,
      highlights: [],
      features: [],
      outcomes: [],
      curriculum: [],
    });
    setNewHighlight("");
    setNewFeature("");
    setNewOutcome("");
    setNewModule({ week: "", title: "", topics: [""] });
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;

    try {
      setDeleting(true);
      logger.info("Deleting course:", courseToDelete.courseId);

      await deleteCourse(courseToDelete.courseId);

      logger.info("Course deleted successfully", { courseId: courseToDelete.courseId });

      // Refresh the courses list and update app state
      const response = await getCourses({ limit: 10 });
      setCourses(response.courses);
      setAppCourses(response.courses);

      // Close the confirmation dialog
      setDeleteConfirmOpen(false);
      setCourseToDelete(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete course";
      logger.error("Failed to delete course:", errorMessage);
      alert("Error deleting course: " + errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Courses Management</h1>
          <p className="text-gray-400">Manage all courses and their content</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefreshCourses}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Course
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Course</DialogTitle>
              <DialogDescription className="text-gray-400">
                Add a comprehensive course with all required details
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="bg-gray-800 border-b border-gray-700">
                <TabsTrigger value="basic" className="data-[state=active]:bg-gray-900">
                  Basic Info
                </TabsTrigger>
                <TabsTrigger value="content" className="data-[state=active]:bg-gray-900">
                  Content
                </TabsTrigger>
                <TabsTrigger value="curriculum" className="data-[state=active]:bg-gray-900">
                  Curriculum
                </TabsTrigger>
              </TabsList>

              {/* Basic Information Tab */}
              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Course Title *</Label>
                  <Input
                    placeholder="e.g., Full Stack Development"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description *</Label>
                  <Textarea
                    placeholder="Course description..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white min-h-24"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      placeholder="5000"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Input
                      placeholder="e.g., 12 weeks"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Project Count</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 6"
                      value={formData.projectCount}
                      onChange={(e) => setFormData({ ...formData, projectCount: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Image URL</Label>
                    <Input
                      placeholder="https://example.com/image.jpg"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="bg-gray-800 border-gray-700 w-20 h-10 cursor-pointer"
                      />
                      <Input
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="bg-gray-800 border-gray-700 text-white flex-1"
                      />
                    </div>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isFlagship}
                        onChange={(e) => setFormData({ ...formData, isFlagship: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-200">Flagship Course</span>
                    </label>
                  </div>
                </div>
              </TabsContent>

              {/* Content Tab */}
              <TabsContent value="content" className="space-y-6 mt-4">
                {/* Highlights */}
                <div>
                  <Label className="mb-2 block">Key Highlights</Label>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="Add a highlight..."
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                      onKeyPress={(e) => e.key === "Enter" && handleAddHighlight()}
                    />
                    <Button onClick={handleAddHighlight} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.highlights.map((highlight, idx) => (
                      <div key={idx} className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between">
                        <span className="text-gray-300">{highlight}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveHighlight(idx)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Features */}
                <div>
                  <Label className="mb-2 block">Features</Label>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="Add a feature..."
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                      onKeyPress={(e) => e.key === "Enter" && handleAddFeature()}
                    />
                    <Button onClick={handleAddFeature} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.features.map((feature, idx) => (
                      <div key={idx} className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between">
                        <span className="text-gray-300">{feature}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFeature(idx)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Outcomes */}
                <div>
                  <Label className="mb-2 block">Learning Outcomes</Label>
                  <div className="flex gap-2 mb-3">
                    <Input
                      placeholder="Add an outcome..."
                      value={newOutcome}
                      onChange={(e) => setNewOutcome(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                      onKeyPress={(e) => e.key === "Enter" && handleAddOutcome()}
                    />
                    <Button onClick={handleAddOutcome} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.outcomes.map((outcome, idx) => (
                      <div key={idx} className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between">
                        <span className="text-gray-300">{outcome}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveOutcome(idx)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Curriculum Tab */}
              <TabsContent value="curriculum" className="space-y-4 mt-4">
                <div className="space-y-4 bg-gray-800/50 p-4 rounded-lg">
                  <Label className="font-semibold">Add Module</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Week (e.g., 1-2)</Label>
                      <Input
                        placeholder="e.g., 1-3"
                        value={newModule.week}
                        onChange={(e) => setNewModule({ ...newModule, week: e.target.value })}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Module Title</Label>
                      <Input
                        placeholder="e.g., HTML & CSS Mastery"
                        value={newModule.title}
                        onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Topics</Label>
                    {newModule.topics.map((topic, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          placeholder="e.g., Semantic HTML"
                          value={topic}
                          onChange={(e) => handleUpdateModuleTopic(idx, e.target.value)}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                        {newModule.topics.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveModuleTopic(idx)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddModuleTopic}
                      className="border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Topic
                    </Button>
                  </div>

                  <Button onClick={handleAddModule} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Module
                  </Button>
                </div>

                {/* Curriculum Preview */}
                {formData.curriculum.length > 0 && (
                  <div className="space-y-2">
                    <Label className="font-semibold">Modules Preview</Label>
                    {formData.curriculum.map((module, idx) => (
                      <div key={idx} className="bg-gray-800/50 rounded-lg p-3 flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-white">{module.title}</p>
                          <p className="text-sm text-gray-400">{module.week}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {module.topics.map((topic: string, topicIdx: number) => (
                              <Badge key={topicIdx} className="bg-blue-500/20 text-blue-400 border-blue-500/20 text-xs">
                                {topic}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveModule(idx)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <DialogFooter className="mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddDialog(false);
                  resetForm();
                }}
                className="bg-gray-800 border-gray-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateCourse}
                disabled={creating}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {creating ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Course
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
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
      {loading ? (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-12 flex flex-col items-center justify-center gap-4">
            <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-gray-400">Loading courses...</p>
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="bg-gray-900 border-gray-800 border-red-500/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-5 h-5" />
              <div>
                <p className="font-semibold">Error loading courses</p>
                <p className="text-sm text-red-400/80">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-12 flex flex-col items-center justify-center gap-2">
            <BookOpen className="w-8 h-8 text-gray-500" />
            <p className="text-gray-400">{searchQuery ? "No courses match your search" : "No courses found"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCourses.map((course) => (
            <Card 
              key={course.courseId} 
              className={`bg-gray-900 border-gray-800 hover:border-blue-500/50 transition-colors ${
                course.isFlagship ? "ring-2 ring-yellow-500/30" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-white text-lg">{course.title}</CardTitle>
                      {course.isFlagship && (
                        <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30 text-xs">
                          Flagship
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-gray-400 text-sm line-clamp-2">
                      {course.description}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
                  <span>₹{course.price}</span>
                  <span>•</span>
                  <span>{course.duration}</span>
                  <span>•</span>
                  <span>{course.projectCount}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Highlights */}
                <div className="flex flex-wrap gap-1">
                  {course.highlights.slice(0, 3).map((highlight, idx) => (
                    <Badge key={idx} className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                      {highlight}
                    </Badge>
                  ))}
                  {course.highlights.length > 3 && (
                    <Badge className="bg-gray-800 text-gray-400 text-xs">
                      +{course.highlights.length - 3} more
                    </Badge>
                  )}
                </div>

                {/* Features */}
                <div className="py-3 border-t border-b border-gray-800">
                  <p className="text-xs text-gray-400 mb-2">Key Features:</p>
                  <ul className="text-sm text-gray-300 space-y-1">
                    {course.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Curriculum Preview */}
                <div>
                  <p className="text-xs text-gray-400 mb-2">Curriculum ({course.curriculum.length} modules):</p>
                  <div className="space-y-1">
                    {course.curriculum.slice(0, 2).map((module, idx) => (
                      <p key={idx} className="text-sm text-gray-300">
                        <span className="font-medium">{module.week}:</span> {module.title}
                      </p>
                    ))}
                    {course.curriculum.length > 2 && (
                      <p className="text-xs text-gray-500">
                        +{course.curriculum.length - 2} more modules
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => navigate(`/courses/${course.courseId}`)}
                    className="flex-1 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => navigate(`/courses/${course.courseId}/edit`)}
                    className="flex-1 text-gray-400 hover:text-green-400 hover:bg-green-500/10"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => {
                      setCourseToDelete(course);
                      setDeleteConfirmOpen(true);
                    }}
                    className="flex-1 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Course</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete <span className="font-semibold text-white">"{courseToDelete?.title}"</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              disabled={deleting}
              className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-gray-200"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Course"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
