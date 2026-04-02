import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  Search, 
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const mockPayments = [
  {
    id: "PAY-001",
    student: "Rahul Sharma",
    course: "Full Stack Web Development",
    amount: "₹5,000",
    date: "2024-04-01",
    status: "completed",
    method: "UPI",
    transactionId: "TXN123456789",
  },
  {
    id: "PAY-002",
    student: "Priya Patel",
    course: "Python for Data Science",
    amount: "₹5,000",
    date: "2024-04-01",
    status: "completed",
    method: "Credit Card",
    transactionId: "TXN123456790",
  },
  {
    id: "PAY-003",
    student: "Amit Kumar",
    course: "Machine Learning",
    amount: "₹6,000",
    date: "2024-04-02",
    status: "pending",
    method: "UPI",
    transactionId: "TXN123456791",
  },
  {
    id: "PAY-004",
    student: "Sneha Reddy",
    course: "AWS Cloud Practitioner",
    amount: "₹5,000",
    date: "2024-04-02",
    status: "completed",
    method: "Debit Card",
    transactionId: "TXN123456792",
  },
  {
    id: "PAY-005",
    student: "Vikram Singh",
    course: "React Native Mobile Apps",
    amount: "₹6,000",
    date: "2024-04-02",
    status: "failed",
    method: "UPI",
    transactionId: "TXN123456793",
  },
  {
    id: "PAY-006",
    student: "Anjali Gupta",
    course: "Full Stack Web Development",
    amount: "₹5,000",
    date: "2024-04-01",
    status: "completed",
    method: "Net Banking",
    transactionId: "TXN123456794",
  },
  {
    id: "PAY-007",
    student: "Rohan Mehta",
    course: "Python for Data Science",
    amount: "₹5,000",
    date: "2024-04-02",
    status: "pending",
    method: "UPI",
    transactionId: "TXN123456795",
  },
  {
    id: "PAY-008",
    student: "Kavita Nair",
    course: "Machine Learning",
    amount: "₹6,000",
    date: "2024-04-01",
    status: "completed",
    method: "Credit Card",
    transactionId: "TXN123456796",
  },
];

export function Payments() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredPayments = mockPayments.filter(payment => {
    const matchesSearch = payment.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return null;
    }
  };

  const totalAmount = mockPayments
    .filter(p => p.status === "completed")
    .reduce((acc, p) => acc + parseInt(p.amount.replace(/[₹,]/g, "")), 0);
  
  const pendingAmount = mockPayments
    .filter(p => p.status === "pending")
    .reduce((acc, p) => acc + parseInt(p.amount.replace(/[₹,]/g, "")), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Payments</h1>
          <p className="text-gray-400">Track and manage all payment transactions</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Received</p>
                <p className="text-3xl font-bold text-green-500">₹{totalAmount.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending Payments</p>
                <p className="text-3xl font-bold text-yellow-500">₹{pendingAmount.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-lg">
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Transactions</p>
                <p className="text-3xl font-bold text-white">{mockPayments.length}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Filter className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by student, payment ID, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px] bg-gray-800 border-gray-700 text-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Recent Transactions</CardTitle>
          <CardDescription className="text-gray-400">
            All payment transactions for your courses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Payment ID</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Student</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Course</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Method</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="py-4 px-4 text-white font-mono text-sm">{payment.id}</td>
                    <td className="py-4 px-4 text-white">{payment.student}</td>
                    <td className="py-4 px-4 text-gray-300">{payment.course}</td>
                    <td className="py-4 px-4 text-white font-semibold">{payment.amount}</td>
                    <td className="py-4 px-4 text-gray-400">{payment.date}</td>
                    <td className="py-4 px-4">
                      <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                        {payment.method}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">{getStatusBadge(payment.status)}</td>
                    <td className="py-4 px-4">
                      <Button size="sm" variant="ghost" className="text-gray-400 hover:text-blue-400">
                        <Eye className="w-4 h-4" />
                      </Button>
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
