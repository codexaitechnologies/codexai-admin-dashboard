import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  DollarSign,
  Target,
  CheckCircle2,
  Star,
  AlertCircle,
  Loader,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { getCourseById, updateCourse } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import type { Course } from "../../lib/api/types.courses";

export function EditCourse() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Store original values for change detection
  const [originalValues, setOriginalValues] = useState<any>(null);

  // Editable form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [projectCount, setProjectCount] = useState("");
  const [isFlagship, setIsFlagship] = useState(false);
  const [image, setImage] = useState("");
  const [color, setColor] = useState("");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState("");
  const [outcomes, setOutcomes] = useState<string[]>([]);
  const [newOutcome, setNewOutcome] = useState("");
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [openModules, setOpenModules] = useState<Set<number>>(new Set([0]));

  // Load course details
  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) {
        setError("Course ID not found");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        logger.info("Fetching course details for editing:", courseId);

        const fetchedCourse = await getCourseById(courseId);
        setCourse(fetchedCourse);

        // Store original values for change detection
        const original = {
          title: fetchedCourse.title,
          description: fetchedCourse.description,
          price: fetchedCourse.price?.toString() || "",
          duration: fetchedCourse.duration,
          projectCount: fetchedCourse.projectCount?.toString() || "",
          isFlagship: fetchedCourse.isFlagship || false,
          image: fetchedCourse.image || "",
          color: fetchedCourse.color || "#3B82F6",
          highlights: fetchedCourse.highlights || [],
          features: fetchedCourse.features || [],
          outcomes: fetchedCourse.outcomes || [],
          curriculum: fetchedCourse.curriculum || [],
        };
        setOriginalValues(original);

        // Populate form fields
        setTitle(fetchedCourse.title);
        setDescription(fetchedCourse.description);
        setPrice(fetchedCourse.price?.toString() || "");
        setDuration(fetchedCourse.duration);
        setProjectCount(fetchedCourse.projectCount?.toString() || "");
        setIsFlagship(fetchedCourse.isFlagship || false);
        setImage(fetchedCourse.image || "");
        setColor(fetchedCourse.color || "#3B82F6");
        setHighlights(fetchedCourse.highlights || []);
        setFeatures(fetchedCourse.features || []);
        setOutcomes(fetchedCourse.outcomes || []);
        setCurriculum(fetchedCourse.curriculum || []);

        logger.info("Course details loaded for editing:", { title: fetchedCourse.title });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch course";
        setError(errorMessage);
        logger.error("Failed to fetch course details:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const handleAddHighlight = () => {
    if (newHighlight.trim()) {
      setHighlights([...highlights, newHighlight]);
      setNewHighlight("");
    }
  };

  const handleRemoveHighlight = (idx: number) => {
    setHighlights(highlights.filter((_, i) => i !== idx));
  };

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setFeatures([...features, newFeature]);
      setNewFeature("");
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const handleAddOutcome = () => {
    if (newOutcome.trim()) {
      setOutcomes([...outcomes, newOutcome]);
      setNewOutcome("");
    }
  };

  const handleRemoveOutcome = (idx: number) => {
    setOutcomes(outcomes.filter((_, i) => i !== idx));
  };

  const handleUpdateCurriculumTopic = (moduleIdx: number, topicIdx: number, value: string) => {
    const newCurriculum = [...curriculum];
    newCurriculum[moduleIdx].topics[topicIdx] = value;
    setCurriculum(newCurriculum);
  };

  const handleAddCurriculumTopic = (moduleIdx: number) => {
    const newCurriculum = [...curriculum];
    newCurriculum[moduleIdx].topics.push("");
    setCurriculum(newCurriculum);
  };

  const handleRemoveCurriculumTopic = (moduleIdx: number, topicIdx: number) => {
    const newCurriculum = [...curriculum];
    newCurriculum[moduleIdx].topics = newCurriculum[moduleIdx].topics.filter(
      (_: string, i: number) => i !== topicIdx
    );
    setCurriculum(newCurriculum);
  };

  const handleUpdateModuleTitle = (moduleIdx: number, value: string) => {
    const newCurriculum = [...curriculum];
    newCurriculum[moduleIdx] = { ...newCurriculum[moduleIdx], title: value };
    setCurriculum(newCurriculum);
  };

  const handleUpdateModuleWeek = (moduleIdx: number, value: string) => {
    const newCurriculum = [...curriculum];
    newCurriculum[moduleIdx] = { ...newCurriculum[moduleIdx], week: value };
    setCurriculum(newCurriculum);
  };

  const handleAddModule = () => {
    const newIdx = curriculum.length;
    setCurriculum([...curriculum, { title: "", week: "", topics: [""] }]);
    setOpenModules(prev => new Set([...prev, newIdx]));
  };

  const handleRemoveModule = (moduleIdx: number) => {
    setCurriculum(curriculum.filter((_, i) => i !== moduleIdx));
    setOpenModules(prev => {
      const next = new Set<number>();
      prev.forEach(idx => {
        if (idx < moduleIdx) next.add(idx);
        else if (idx > moduleIdx) next.add(idx - 1);
      });
      return next;
    });
  };

  const handleSave = async () => {
    if (!courseId || !originalValues) return;

    try {
      setSaving(true);
      setError("");
      logger.info("Saving course updates:", courseId);

      // Build updateData with only changed fields
      const updateData: any = {};

      // Helper function to compare arrays
      const arraysEqual = (a: any[], b: any[]): boolean => {
        if (a.length !== b.length) return false;
        return a.every((val, idx) => {
          if (typeof val === "object" && typeof b[idx] === "object") {
            return JSON.stringify(val) === JSON.stringify(b[idx]);
          }
          return val === b[idx];
        });
      };

      // Check each field for changes
      if (title !== originalValues.title) {
        updateData.title = title;
      }
      if (description !== originalValues.description) {
        updateData.description = description;
      }
      if (price !== originalValues.price) {
        updateData.price = price;
      }
      if (duration !== originalValues.duration) {
        updateData.duration = duration;
      }
      if (projectCount !== originalValues.projectCount) {
        updateData.projectCount = parseInt(projectCount) || 0;
      }
      if (isFlagship !== originalValues.isFlagship) {
        updateData.isFlagship = isFlagship;
      }
      if (image !== originalValues.image) {
        updateData.image = image;
      }
      if (color !== originalValues.color) {
        updateData.color = color;
      }
      if (!arraysEqual(highlights, originalValues.highlights)) {
        updateData.highlights = highlights;
      }
      if (!arraysEqual(features, originalValues.features)) {
        updateData.features = features;
      }
      if (!arraysEqual(outcomes, originalValues.outcomes)) {
        updateData.outcomes = outcomes;
      }
      if (!arraysEqual(curriculum, originalValues.curriculum)) {
        updateData.curriculum = curriculum;
      }

      // Log the request body
      logger.info("Update course request body:", updateData);
      console.log("📤 UPDATE COURSE REQUEST BODY:", updateData);

      // Check if there are any changes
      if (Object.keys(updateData).length === 0) {
        logger.warn("No changes detected");
        alert("No changes were made to the course.");
        setSaving(false);
        return;
      }

      await updateCourse(courseId, updateData);

      logger.info("Course updated successfully", { courseId });
      // Navigate back to course detail view
      navigate(`/courses/${courseId}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save course";
      setError(errorMessage);
      logger.error("Failed to save course:", errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <div className="max-w-6xl mx-auto p-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/courses")}
            className="text-gray-400 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>

          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-12 flex flex-col items-center justify-center gap-4">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-gray-400">Loading course details...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-950">
        <div className="max-w-6xl mx-auto p-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/courses")}
            className="text-gray-400 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>

          <Card className="bg-gray-900 border-gray-800 border-red-500/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">Error loading course</p>
                  <p className="text-sm text-red-400/80">{error || "Course not found"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/courses")}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
          <h1 className="text-2xl font-bold text-white">Edit Course</h1>
          <div className="w-20" />
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="bg-gray-900 border-gray-800 border-red-500/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Basic Information</CardTitle>
                <CardDescription className="text-gray-400">
                  Edit course title, description, and pricing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-200 mb-2 block">Course Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-200 mb-2 block">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white min-h-24"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-200 mb-2 block">Price (₹)</Label>
                    <Input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-200 mb-2 block">Duration</Label>
                    <Input
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="e.g., 10 weeks"
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-200 mb-2 block">Project Count</Label>
                    <Input
                      type="number"
                      value={projectCount}
                      onChange={(e) => setProjectCount(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-200 mb-2 block">Course Image URL</Label>
                    <Input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="https://example.com/..."
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-200 mb-2 block">Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="bg-gray-800 border-gray-700 w-20 h-10 cursor-pointer"
                      />
                      <Input
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-white flex-1"
                      />
                    </div>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isFlagship}
                        onChange={(e) => setIsFlagship(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-200">Flagship Course</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Highlights */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Key Highlights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="Add a highlight..."
                    className="bg-gray-800 border-gray-700 text-white"
                    onKeyPress={(e) => e.key === "Enter" && handleAddHighlight()}
                  />
                  <Button
                    onClick={handleAddHighlight}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between"
                    >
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
              </CardContent>
            </Card>

            {/* Tabs for Features, Outcomes, and Curriculum */}
            <Tabs defaultValue="features" className="space-y-6">
              <TabsList className="bg-gray-800 border-b border-gray-700">
                <TabsTrigger value="features" className="data-[state=active]:bg-gray-900">
                  Features
                </TabsTrigger>
                <TabsTrigger value="outcomes" className="data-[state=active]:bg-gray-900">
                  Outcomes
                </TabsTrigger>
                <TabsTrigger value="curriculum" className="data-[state=active]:bg-gray-900">
                  Curriculum
                </TabsTrigger>
              </TabsList>

              {/* Features Tab */}
              <TabsContent value="features" className="space-y-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white">Course Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={newFeature}
                        onChange={(e) => setNewFeature(e.target.value)}
                        placeholder="Add a feature..."
                        className="bg-gray-800 border-gray-700 text-white"
                        onKeyPress={(e) => e.key === "Enter" && handleAddFeature()}
                      />
                      <Button
                        onClick={handleAddFeature}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between"
                        >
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
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Outcomes Tab */}
              <TabsContent value="outcomes" className="space-y-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Learning Outcomes
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={newOutcome}
                        onChange={(e) => setNewOutcome(e.target.value)}
                        placeholder="Add an outcome..."
                        className="bg-gray-800 border-gray-700 text-white"
                        onKeyPress={(e) => e.key === "Enter" && handleAddOutcome()}
                      />
                      <Button
                        onClick={handleAddOutcome}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {outcomes.map((outcome, idx) => (
                        <div
                          key={idx}
                          className="bg-gray-800/50 rounded-lg p-3 flex items-center justify-between"
                        >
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
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Curriculum Tab */}
              <TabsContent value="curriculum" className="space-y-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Course Curriculum
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {curriculum.map((module, moduleIdx) => (
                      <div key={moduleIdx} className="border border-gray-700 rounded-lg overflow-hidden">
                        {/* Module Header */}
                        <div className="bg-gray-800/60 p-4">
                          <div className="flex items-start gap-2">
                            <div className="flex-1 grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-gray-400 text-xs mb-1 block">Module Title</Label>
                                <Input
                                  value={module.title ?? ""}
                                  onChange={(e) => handleUpdateModuleTitle(moduleIdx, e.target.value)}
                                  placeholder="Module title..."
                                  className="bg-gray-800 border-gray-700 text-white"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-400 text-xs mb-1 block">Week / Label</Label>
                                <Input
                                  value={module.week ?? ""}
                                  onChange={(e) => handleUpdateModuleWeek(moduleIdx, e.target.value)}
                                  placeholder="e.g., Week 1"
                                  className="bg-gray-800 border-gray-700 text-white"
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-1 pt-5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setOpenModules(prev => {
                                    const next = new Set(prev);
                                    if (next.has(moduleIdx)) next.delete(moduleIdx);
                                    else next.add(moduleIdx);
                                    return next;
                                  })
                                }
                                className="text-gray-400 hover:text-white hover:bg-gray-700"
                              >
                                {openModules.has(moduleIdx) ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveModule(moduleIdx)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Topics */}
                        {openModules.has(moduleIdx) && (
                          <div className="p-4 space-y-3 border-t border-gray-700">
                            {module.topics.map((topic: string, topicIdx: number) => (
                              <div key={topicIdx} className="flex gap-2 items-start">
                                <Input
                                  value={topic}
                                  onChange={(e) =>
                                    handleUpdateCurriculumTopic(moduleIdx, topicIdx, e.target.value)
                                  }
                                  className="bg-gray-800 border-gray-700 text-white flex-1"
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveCurriculumTopic(moduleIdx, topicIdx)}
                                  className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddCurriculumTopic(moduleIdx)}
                              className="border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800"
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add Topic
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}

                    <Button
                      variant="outline"
                      onClick={handleAddModule}
                      className="w-full border-dashed border-gray-600 text-gray-400 hover:text-white hover:bg-gray-800 hover:border-gray-500"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Module
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Action Buttons */}
          <div className="space-y-4">
            <Card className="bg-gray-900 border-gray-800 sticky top-6">
              <CardHeader>
                <CardTitle className="text-white">Save Changes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {saving ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>

                <Button
                  onClick={() => navigate("/courses")}
                  variant="outline"
                  className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
              </CardContent>
            </Card>

            {/* Course Info Card */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white text-lg">Course Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Course ID</p>
                  <p className="text-sm text-gray-300 font-mono break-all">{course.courseId}</p>
                </div>
                <div className="border-t border-gray-800 pt-4">
                  <p className="text-xs text-gray-400 mb-1">Created</p>
                  <p className="text-sm text-gray-300">
                    {new Date(course.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="border-t border-gray-800 pt-4">
                  <p className="text-xs text-gray-400 mb-1">Last Updated</p>
                  <p className="text-sm text-gray-300">
                    {new Date(course.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
