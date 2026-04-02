import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  ShoppingCart,
  ArrowUpRight,
  Calendar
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
import { useState } from "react";

const monthlyRevenue = [
  { month: "Jan", revenue: 45000, expenses: 12000, profit: 33000, students: 180 },
  { month: "Feb", revenue: 52000, expenses: 13500, profit: 38500, students: 220 },
  { month: "Mar", revenue: 48000, expenses: 12800, profit: 35200, students: 195 },
  { month: "Apr", revenue: 61000, expenses: 14200, profit: 46800, students: 260 },
  { month: "May", revenue: 75000, expenses: 15500, profit: 59500, students: 310 },
  { month: "Jun", revenue: 84523, expenses: 16800, profit: 67723, students: 340 },
];

const courseRevenue = [
  { name: "Full Stack Development", revenue: 242500, students: 485, avgPrice: 5000 },
  { name: "Data Science", revenue: 162500, students: 325, avgPrice: 5000 },
  { name: "Machine Learning", revenue: 168000, students: 280, avgPrice: 6000 },
  { name: "React Native", revenue: 126000, students: 210, avgPrice: 6000 },
  { name: "AWS Cloud", revenue: 82500, students: 165, avgPrice: 5000 },
];

const dailyRevenue = [
  { day: "Mon", amount: 12500 },
  { day: "Tue", amount: 15800 },
  { day: "Wed", amount: 14200 },
  { day: "Thu", amount: 18500 },
  { day: "Fri", amount: 21000 },
  { day: "Sat", amount: 16300 },
  { day: "Sun", amount: 13200 },
];

export function Revenue() {
  const [timePeriod, setTimePeriod] = useState("monthly");

  const totalRevenue = monthlyRevenue.reduce((acc, curr) => acc + curr.revenue, 0);
  const totalProfit = monthlyRevenue.reduce((acc, curr) => acc + curr.profit, 0);
  const avgMonthlyRevenue = totalRevenue / monthlyRevenue.length;
  const growthRate = ((monthlyRevenue[5].revenue - monthlyRevenue[0].revenue) / monthlyRevenue[0].revenue * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Revenue Analytics</h1>
          <p className="text-gray-400">Track and analyze revenue performance</p>
        </div>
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

      {/* Summary Cards */}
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
            <h3 className="text-gray-400 text-sm mb-1">Avg Monthly Revenue</h3>
            <p className="text-2xl font-bold text-white">₹{avgMonthlyRevenue.toLocaleString()}</p>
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
            <h3 className="text-gray-400 text-sm mb-1">Revenue Per Student</h3>
            <p className="text-2xl font-bold text-white">₹5,450</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Revenue & Profit Trend</CardTitle>
          <CardDescription className="text-gray-400">
            Monthly revenue and profit analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={monthlyRevenue}>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Revenue Breakdown */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Revenue by Course</CardTitle>
            <CardDescription className="text-gray-400">
              Top performing courses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courseRevenue}>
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

        {/* Daily Revenue */}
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
      </div>

      {/* Course Performance Table */}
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
                {courseRevenue.map((course, index) => (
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
                            style={{ width: `${(course.revenue / 242500) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-400">
                          {((course.revenue / 242500) * 100).toFixed(0)}%
                        </span>
                      </div>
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
