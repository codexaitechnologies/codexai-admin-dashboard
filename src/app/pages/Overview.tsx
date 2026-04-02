import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Users, BookOpen, CreditCard, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const statsCards = [
  {
    title: "Total Students",
    value: "2,847",
    change: "+12.5%",
    trend: "up",
    icon: Users,
    color: "from-blue-500 to-blue-600",
  },
  {
    title: "Active Courses",
    value: "24",
    change: "+3",
    trend: "up",
    icon: BookOpen,
    color: "from-purple-500 to-purple-600",
  },
  {
    title: "Total Revenue",
    value: "₹8,45,230",
    change: "+18.2%",
    trend: "up",
    icon: TrendingUp,
    color: "from-green-500 to-green-600",
  },
  {
    title: "Pending Payments",
    value: "₹45,890",
    change: "-8.1%",
    trend: "down",
    icon: CreditCard,
    color: "from-orange-500 to-orange-600",
  },
];

const revenueData = [
  { month: "Jan", revenue: 45000, students: 180 },
  { month: "Feb", revenue: 52000, students: 220 },
  { month: "Mar", revenue: 48000, students: 195 },
  { month: "Apr", revenue: 61000, students: 260 },
  { month: "May", revenue: 75000, students: 310 },
  { month: "Jun", revenue: 84523, students: 340 },
];

const courseEnrollmentData = [
  { name: "Web Development", value: 485, color: "#3b82f6" },
  { name: "Data Science", value: 325, color: "#8b5cf6" },
  { name: "AI/ML", value: 280, color: "#10b981" },
  { name: "Mobile Development", value: 210, color: "#f59e0b" },
  { name: "Cloud Computing", value: 165, color: "#ec4899" },
];

const topCourses = [
  { name: "Full Stack Web Development", enrolled: 485, revenue: "₹2,42,500" },
  { name: "Python for Data Science", enrolled: 325, revenue: "₹1,62,500" },
  { name: "Machine Learning Fundamentals", enrolled: 280, revenue: "₹1,68,000" },
  { name: "React Native Mobile Apps", enrolled: 210, revenue: "₹1,26,000" },
  { name: "AWS Cloud Practitioner", enrolled: 165, revenue: "₹82,500" },
];

export function Overview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with CodeXAI today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {/* Charts Row */}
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

      {/* Top Courses Table */}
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
    </div>
  );
}
