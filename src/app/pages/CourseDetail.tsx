import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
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
} from "lucide-react";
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
import { getCourseById } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import type { Course } from "../../lib/api/types.courses";

export function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        logger.info("Fetching course details for:", courseId);

        const course = await getCourseById(courseId);
        setCourse(course);

        logger.info("Course details loaded successfully", { title: course.title });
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

  if (error || !course) {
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
        <Button
          variant="ghost"
          onClick={() => navigate("/courses")}
          className="text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Courses
        </Button>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title and Basic Info */}
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h1 className="text-4xl font-bold text-white">{course.title}</h1>
                      {course.isFlagship && (
                        <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                          ⭐ Flagship
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-400 text-lg">{course.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-xs">Price</span>
                    </div>
                    <p className="text-xl font-bold text-white">₹{course.price}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs">Duration</span>
                    </div>
                    <p className="text-xl font-bold text-white">{course.duration}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <BookOpen className="w-4 h-4" />
                      <span className="text-xs">Projects</span>
                    </div>
                    <p className="text-xl font-bold text-white">{course.projectCount}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <BookOpen className="w-4 h-4" />
                      <span className="text-xs">Modules</span>
                    </div>
                    <p className="text-xl font-bold text-white">{course.curriculum.length}</p>
                  </div>
                </div>

                {/* Highlights */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-200 mb-3">Key Highlights</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {course.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span className="text-sm text-gray-300">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs Section */}
            <Tabs defaultValue="curriculum" className="space-y-6">
              <TabsList className="bg-gray-800 border-b border-gray-700">
                <TabsTrigger value="curriculum" className="data-[state=active]:bg-gray-900">
                  Curriculum
                </TabsTrigger>
                <TabsTrigger value="features" className="data-[state=active]:bg-gray-900">
                  Features
                </TabsTrigger>
                <TabsTrigger value="outcomes" className="data-[state=active]:bg-gray-900">
                  Learning Outcomes
                </TabsTrigger>
              </TabsList>

              {/* Curriculum Tab */}
              <TabsContent value="curriculum" className="space-y-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Course Curriculum ({course.curriculum.length} modules)
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      Complete breakdown of all course modules and topics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="space-y-2">
                      {course.curriculum.map((module, idx) => (
                        <AccordionItem
                          key={idx}
                          value={`module-${idx}`}
                          className="border-gray-800 data-[state=open]:bg-gray-800/50 rounded-lg px-4"
                        >
                          <AccordionTrigger className="text-white hover:text-blue-400 py-4">
                            <div className="text-left">
                              <div className="font-semibold text-white">{module.title}</div>
                              <div className="text-xs text-gray-400 mt-1">{module.week}</div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pb-4">
                            <ul className="space-y-3 mt-2">
                              {module.topics.map((topic, topicIdx) => (
                                <li key={topicIdx} className="flex items-start gap-3">
                                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                                  <span className="text-gray-300">{topic}</span>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Features Tab */}
              <TabsContent value="features" className="space-y-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white">Course Features</CardTitle>
                    <CardDescription className="text-gray-400">
                      Key features and capabilities of this course
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {course.features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="bg-gray-800/50 rounded-lg p-4 flex items-start gap-3 border border-gray-700"
                        >
                          <Star className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                          <p className="text-gray-300">{feature}</p>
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
                    <CardDescription className="text-gray-400">
                      What you'll achieve by completing this course
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-4">
                      {course.outcomes.map((outcome, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300">{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Quick Info */}
          <div className="space-y-6">
            {/* Enrollment Card */}
            <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30 sticky top-6">
              <CardHeader>
                <CardTitle className="text-white">Enroll Now</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-white mb-1">₹{course.price}</div>
                  <p className="text-sm text-gray-400">One-time payment</p>
                </div>

                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Enroll in Course
                </Button>

                <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-400">Duration</p>
                      <p className="text-sm text-white font-medium">{course.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-400">Total Modules</p>
                      <p className="text-sm text-white font-medium">{course.curriculum.length} modules</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-400">Projects</p>
                      <p className="text-sm text-white font-medium">{course.projectCount}</p>
                    </div>
                  </div>
                </div>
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
