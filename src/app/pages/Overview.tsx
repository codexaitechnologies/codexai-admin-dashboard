import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Users, BookOpen, CreditCard, TrendingUp, ArrowUpRight, ArrowDownRight, AlertCircle, Loader } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getUsers } from "../../lib/api/users";
import { getPayments } from "../../lib/api/payments";
import { getCourses } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import { useAppState } from "../../lib/context/AppContext";
import type { Payment } from "../../lib/api/types.payments";
import type { Course } from "../../lib/api/types.courses";

type StatCard = {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ComponentType<{ className?: string }>;
  color: string;
};

type TopCourse = {
  name: string;
  enrolled: number;
  revenue: string;
};

type CourseEnrollment = {
  name: string;
  value: number;
  color: string;
};

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#ef4444", "#06b6d4", "#14b8a6"];

const revenueData = [
  { month: "Jan", revenue: 45000, students: 180 },
  { month: "Feb", revenue: 52000, students: 220 },
  { month: "Mar", revenue: 48000, students: 195 },
  { month: "Apr", revenue: 61000, students: 260 },
  { month: "May", revenue: 75000, students: 310 },
  { month: "Jun", revenue: 84523, students: 340 },
];

export function Overview() {
  const { users: appUsers, setUsers: setAppUsers, courses: appCourses, setCourses: setAppCourses, payments: appPayments, setPayments: setAppPayments } = useAppState();
  
  const [statsCards, setStatsCards] = useState<StatCard[]>([
    {
      title: "Total Enquiries",
      value: "0",
      change: "0",
      trend: "up",
      icon: Users,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Registered Users",
      value: "0",
      change: "0",
      trend: "up",
      icon: Users,
      color: "from-cyan-500 to-cyan-600",
    },
    {
      title: "Active Courses",
      value: "0",
      change: "0",
      trend: "up",
      icon: BookOpen,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "Total Revenue",
      value: "₹0",
      change: "0",
      trend: "up",
      icon: TrendingUp,
      color: "from-green-500 to-green-600",
    },
    {
      title: "Pending Payments",
      value: "₹0",
      change: "0",
      trend: "down",
      icon: CreditCard,
      color: "from-orange-500 to-orange-600",
    },
  ]);
  
  const [topCourses, setTopCourses] = useState<TopCourse[]>([]);
  const [courseEnrollmentData, setCourseEnrollmentData] = useState<CourseEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch and calculate dashboard data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        logger.info("Fetching dashboard data...");

        // Fetch users
        const usersResponse = await getUsers();
        const users = usersResponse.users || [];
        setAppUsers(users);

        // Fetch payments
        const paymentsResponse = await getPayments();
        const payments = paymentsResponse.data.payments || [];
        setAppPayments(payments);

        // Fetch courses
        const coursesResponse = await getCourses();
        const courses = coursesResponse.courses || [];
        setAppCourses(courses);

        // Calculate metrics
        const totalEnquiries = users.filter(u => u.courseId && u.courseId.trim() !== "").length;
        const registeredUsers = users.filter(u => !u.courseId || u.courseId.trim() === "").length;
        const activeCourses = courses.length;
        
        // Calculate revenue from captured payments
        const capturedPayments = payments.filter(p => p.status === "captured");
        const totalRevenue = capturedPayments.reduce((sum, p) => sum + p.amount, 0);
        
        // Calculate pending payments (not captured)
        const pendingPayments = payments
          .filter(p => p.status !== "captured")
          .reduce((sum, p) => sum + p.amount, 0);

        // Calculate top courses by revenue
        const courseRevenueMap = new Map<string, { name: string; revenue: number; students: number }>();
        capturedPayments.forEach(payment => {
          const existing = courseRevenueMap.get(payment.courseId) || { name: "", revenue: 0, students: 0 };
          const course = courses.find(c => c.courseId === payment.courseId);
          courseRevenueMap.set(payment.courseId, {
            name: course?.title || "Unknown Course",
            revenue: existing.revenue + payment.amount,
            students: existing.students + 1,
          });
        });

        const topCoursesData = Array.from(courseRevenueMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 5)
          .map(course => ({
            name: course.name,
            enrolled: course.students,
            revenue: `₹${course.revenue.toLocaleString()}`,
          }));
        
        setTopCourses(topCoursesData);

        // Calculate course enrollment distribution
        const enrollmentMap = new Map<string, { name: string; count: number }>();
        payments.forEach(payment => {
          const existing = enrollmentMap.get(payment.courseId) || { name: "", count: 0 };
          const course = courses.find(c => c.courseId === payment.courseId);
          enrollmentMap.set(payment.courseId, {
            name: course?.title || "Unknown Course",
            count: existing.count + 1,
          });
        });

        const enrollmentData = Array.from(enrollmentMap.values())
          .map((entry, index) => ({
            name: entry.name,
            value: entry.count,
            color: COLORS[index % COLORS.length],
          }))
          .sort((a, b) => b.value - a.value);
        
        setCourseEnrollmentData(enrollmentData);

        // Update stats cards
        setStatsCards(prev => [
          {
            ...prev[0],
            value: totalEnquiries.toLocaleString(),
            change: `${totalEnquiries} enquiries`,
          },
          {
            ...prev[1],
            value: registeredUsers.toLocaleString(),
            change: `${registeredUsers} registered`,
          },
          {
            ...prev[2],
            value: activeCourses.toLocaleString(),
            change: `${activeCourses} active`,
          },
          {
            ...prev[3],
            value: `₹${(totalRevenue / 100000).toFixed(1)}L`,
            change: `₹${totalRevenue.toLocaleString()}`,
          },
          {
            ...prev[4],
            value: `₹${(pendingPayments / 1000).toFixed(1)}K`,
            change: `₹${pendingPayments.toLocaleString()}`,
          },
        ]);

        logger.info("Dashboard data loaded successfully", {
          enquiries: totalEnquiries,
          registeredUsers: registeredUsers,
          courses: activeCourses,
          revenue: totalRevenue,
          pending: pendingPayments,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load dashboard data";
        setError(errorMessage);
        logger.error("Failed to load dashboard data:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with CodeXAI today.</p>
      </div>

      {/* Error State */}
      {error && (
        <Card className="bg-red-900/20 border-red-800">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-400">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <Loader className="w-8 h-8 text-gray-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-400">Loading dashboard data...</p>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {!loading && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === "up" ? ArrowUpRight : ArrowDownRight;
          
          return (
            <Card key={stat.title} className="bg-gray-900 border-gray-800 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`bg-gradient-to-br ${stat.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className={`flex items-center text-sm font-medium ${
                    stat.trend === "up" ? "text-green-500" : "text-red-500"
                  }`}>
                    <TrendIcon className="w-4 h-4 mr-1" />
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-gray-400 text-sm mb-1">{stat.title}</h3>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      )}

      {/* Charts Row */}
      {!loading && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Revenue Overview</CardTitle>
            <CardDescription className="text-gray-400">Monthly revenue and student growth</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }}
                  labelStyle={{ color: "#fff" }}
                />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue (₹)" />
                <Line type="monotone" dataKey="students" stroke="#8b5cf6" strokeWidth={2} name="Students" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Course Distribution */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Course Enrollment Distribution</CardTitle>
            <CardDescription className="text-gray-400">Students by course category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={courseEnrollmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {courseEnrollmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      )}

      {/* Top Courses Table */}
      {!loading && topCourses.length > 0 && (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Top Performing Courses</CardTitle>
          <CardDescription className="text-gray-400">Best selling courses this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Course Name</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Enrolled</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Revenue</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {topCourses.map((course, index) => (
                  <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="py-4 px-4 text-white">{course.name}</td>
                    <td className="py-4 px-4 text-gray-300">{course.enrolled} students</td>
                    <td className="py-4 px-4 text-green-500 font-medium">{course.revenue}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-500">
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Empty State */}
      {!loading && topCourses.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No course revenue data available</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
