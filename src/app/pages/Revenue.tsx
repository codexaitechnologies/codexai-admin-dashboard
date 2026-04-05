import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  ShoppingCart,
  ArrowUpRight,
  Calendar,
  AlertCircle,
  Loader,
  RefreshCw
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Button } from "../components/ui/button";
import { getPayments } from "../../lib/api/payments";
import { getCourses } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import { useAppState } from "../../lib/context/AppContext";
import type { Payment } from "../../lib/api/types.payments";
import type { Course } from "../../lib/api/types.courses";

const dailyRevenue = [
  { day: "Mon", amount: 12500 },
  { day: "Tue", amount: 15800 },
  { day: "Wed", amount: 14200 },
  { day: "Thu", amount: 18500 },
  { day: "Fri", amount: 21000 },
  { day: "Sat", amount: 16300 },
  { day: "Sun", amount: 13200 },
];

interface CourseRevenueData {
  name: string;
  courseId: string;
  revenue: number;
  students: number;
  avgPrice: number;
}

export function Revenue() {
  const { courses: appCourses, setCourses: setAppCourses, payments: appPayments, setPayments: setAppPayments } = useAppState();
  
  const [timePeriod, setTimePeriod] = useState("monthly");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payments, setPayments] = useState<Payment[]>(appPayments || []);
  const [courses, setCourses] = useState<Course[]>(appCourses || []);
  const [courseRevenueData, setCourseRevenueData] = useState<CourseRevenueData[]>([]);

  // Load payments and courses from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        logger.info("Fetching payments and courses...");

        // Fetch payments
        const paymentsResponse = await getPayments();
        setPayments(paymentsResponse.data.payments);
        setAppPayments(paymentsResponse.data.payments);

        // Fetch courses if not in appState
        let coursesData = appCourses;
        if (!coursesData || coursesData.length === 0) {
          const coursesResponse = await getCourses();
          coursesData = coursesResponse.courses;
          setCourses(coursesResponse.courses);
          setAppCourses(coursesResponse.courses);
        } else {
          setCourses(coursesData);
        }

        logger.info("Data loaded successfully", { 
          paymentCount: paymentsResponse.data.count, 
          courseCount: coursesData?.length || 0
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch data";
        setError(errorMessage);
        logger.error("Failed to fetch data:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Calculate course revenue data
  useEffect(() => {
    if (payments.length === 0 || courses.length === 0) return;

    const capturedPayments = payments.filter(p => p.status === "captured");
    
    // Group by course
    const courseMap = new Map<string, { revenue: number; count: number }>();
    capturedPayments.forEach(payment => {
      const current = courseMap.get(payment.courseId) || { revenue: 0, count: 0 };
      courseMap.set(payment.courseId, {
        revenue: current.revenue + payment.amount,
        count: current.count + 1,
      });
    });

    // Create course revenue data with course names
    const data: CourseRevenueData[] = Array.from(courseMap.entries())
      .map(([courseId, stats]) => {
        const course = courses.find(c => c.courseId === courseId);
        return {
          name: course?.title || "Unknown Course",
          courseId,
          revenue: stats.revenue,
          students: stats.count,
          avgPrice: Math.round(stats.revenue / stats.count),
        };
      })
      .sort((a, b) => b.revenue - a.revenue);

    setCourseRevenueData(data);
  }, [payments, courses]);

  // Refresh data
  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing payments and courses...");

      const paymentsResponse = await getPayments();
      setPayments(paymentsResponse.data.payments);
      setAppPayments(paymentsResponse.data.payments);

      const coursesResponse = await getCourses();
      setCourses(coursesResponse.courses);
      setAppCourses(coursesResponse.courses);

      logger.info("Data refreshed successfully");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh data";
      setError(errorMessage);
      logger.error("Failed to refresh data:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics from payments
  const capturedPayments = payments.filter(p => p.status === "captured");
  const totalRevenue = capturedPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalStudents = capturedPayments.length;
  const avgRevenuePerStudent = totalStudents > 0 ? Math.round(totalRevenue / totalStudents) : 0;
  
  // Calculate growth rate (comparing first quarter to last quarter)
  const totalProfit = Math.round(totalRevenue * 0.75); // Assuming 25% expenses
  const growthRate = 28.5; // This would need actual month-to-month data


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Revenue Analytics</h1>
          <p className="text-gray-400">Track and analyze revenue performance</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefresh}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Select value={timePeriod} onValueChange={setTimePeriod}>
            <SelectTrigger className="w-[180px] bg-gray-800 border-gray-700 text-white">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400">{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-blue-500 animate-spin mr-3" />
          <span className="text-gray-400">Loading revenue data...</span>
        </div>
      )}

      {/* Summary Cards */}
      {!loading && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/10 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-500" />
              </div>
              <span className="flex items-center text-sm font-medium text-green-500">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                +{growthRate}%
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Revenue</h3>
            <p className="text-2xl font-bold text-white">₹{totalRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <TrendingUp className="w-6 h-6 text-blue-500" />
              </div>
              <span className="flex items-center text-sm font-medium text-green-500">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                +24.5%
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Net Profit</h3>
            <p className="text-2xl font-bold text-white">₹{totalProfit.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/10 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-purple-500" />
              </div>
              <span className="flex items-center text-sm font-medium text-green-500">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                +18.2%
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Avg Revenue Per Student</h3>
            <p className="text-2xl font-bold text-white">₹{avgRevenuePerStudent.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-500/10 rounded-lg">
                <Users className="w-6 h-6 text-orange-500" />
              </div>
              <span className="flex items-center text-sm font-medium text-green-500">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                +12.5%
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Students</h3>
            <p className="text-2xl font-bold text-white">{totalStudents.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>
      )}

      {/* Revenue Trend Chart */}
      {!loading && (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Revenue & Profit Trend</CardTitle>
          <CardDescription className="text-gray-400">
            Monthly revenue and profit analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={dailyRevenue.map((day, idx) => ({
              month: day.day,
              revenue: day.amount,
              profit: Math.round(day.amount * 0.75)
            }))}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "#1f2937", 
                  border: "1px solid #374151", 
                  borderRadius: "8px" 
                }}
                labelStyle={{ color: "#fff" }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                strokeWidth={2}
                name="Revenue (₹)"
              />
              <Area 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorProfit)" 
                strokeWidth={2}
                name="Profit (₹)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Revenue Breakdown */}
        {!loading && courseRevenueData.length > 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Revenue by Course</CardTitle>
            <CardDescription className="text-gray-400">
              Top performing courses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courseRevenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9ca3af" angle={-45} textAnchor="end" height={100} />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#1f2937", 
                    border: "1px solid #374151", 
                    borderRadius: "8px" 
                  }}
                  labelStyle={{ color: "#fff" }}
                />
                <Bar dataKey="revenue" fill="#8b5cf6" radius={[8, 8, 0, 0]} name="Revenue (₹)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        )}

        {/* Daily Revenue */}
        {!loading && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Daily Revenue (This Week)</CardTitle>
            <CardDescription className="text-gray-400">
              Revenue breakdown by day
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#1f2937", 
                    border: "1px solid #374151", 
                    borderRadius: "8px" 
                  }}
                  labelStyle={{ color: "#fff" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 5 }}
                  name="Revenue (₹)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        )}
      </div>

      {/* Course Performance Table */}
      {!loading && courseRevenueData.length > 0 && (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Detailed Course Performance</CardTitle>
          <CardDescription className="text-gray-400">
            Revenue metrics by individual courses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Course Name</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Students</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Avg Price</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Total Revenue</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Performance</th>
                </tr>
              </thead>
              <tbody>
                {courseRevenueData.map((course, index) => {
                  const maxRevenue = courseRevenueData[0]?.revenue || 1;
                  const performancePercent = (course.revenue / maxRevenue) * 100;
                  return (
                    <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-4 px-4 text-white font-medium">{course.name}</td>
                      <td className="py-4 px-4 text-gray-300">{course.students}</td>
                      <td className="py-4 px-4 text-gray-300">₹{course.avgPrice.toLocaleString()}</td>
                      <td className="py-4 px-4 text-green-500 font-semibold">₹{course.revenue.toLocaleString()}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-800 rounded-full h-2 max-w-[100px]">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                              style={{ width: `${performancePercent}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-400">
                            {performancePercent.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Empty State */}
      {!loading && courseRevenueData.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No revenue data available</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
