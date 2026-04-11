import { useState, useEffect } from "react";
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
  Eye,
  RefreshCw,
  AlertCircle,
  Loader,
  CreditCard,
  Layers
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { getPayments } from "../../lib/api/payments";
import { logger } from "../../lib/utils/logger";
import type { Payment } from "../../lib/api/types.payments";
import { useAppState } from "../../lib/context/AppContext";

export function Payments() {
  const { payments: appPayments, setPayments: setAppPayments } = useAppState();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [payments, setPayments] = useState<Payment[]>(appPayments || []);
  const [loading, setLoading] = useState(appPayments ? false : true);
  const [error, setError] = useState("");

  // Load payments from app state or fetch from API
  useEffect(() => {
    const loadPayments = async () => {
      try {
        // If payments already in appState, use them
        if (appPayments) {
          logger.info("Loading payments from app state", { count: appPayments.length });
          setPayments(appPayments);
          setLoading(false);
          return;
        }

        // Otherwise fetch from API
        setLoading(true);
        setError("");
        logger.info("Fetching payments from API...");

        const response = await getPayments();
        setPayments(response.data.payments);
        setAppPayments(response.data.payments);
        
        logger.info("Payments loaded successfully from API", { count: response.data.count });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch payments";
        setError(errorMessage);
        logger.error("Failed to fetch payments:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadPayments();
  }, [appPayments, setAppPayments]);

  // Refresh payments by fetching from API
  const handleRefreshPayments = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing payments from API...");

      const response = await getPayments();
      setPayments(response.data.payments);
      setAppPayments(response.data.payments);
      
      logger.info("Payments refreshed successfully", { count: response.data.count });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh payments";
      setError(errorMessage);
      logger.error("Failed to refresh payments:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.paymentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    const isEmi = payment.method?.toLowerCase() === "emi" || payment.status?.startsWith("emi_");
    const matchesType =
      typeFilter === "all" ||
      (typeFilter === "emi" ? isEmi : !isEmi);
    return matchesSearch && matchesStatus && matchesType;
  });

  const isEmiPayment = (p: Payment) =>
    p.method?.toLowerCase() === "emi" || p.status?.startsWith("emi_");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "captured":
      case "completed":
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {status === "completed" ? "Completed" : "Captured"}
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "emi_pending":
        return (
          <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20">
            <Clock className="w-3 h-3 mr-1" />
            EMI Pending
          </Badge>
        );
      case "emi_partial":
        return (
          <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
            <Layers className="w-3 h-3 mr-1" />
            Part Paid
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
        return (
          <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20">
            {status}
          </Badge>
        );
    }
  };

  const getTypeBadge = (payment: Payment) => {
    const emi = isEmiPayment(payment);
    return emi ? (
      <div>
        <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">
          <Layers className="w-3 h-3 mr-1" />
          EMI
        </Badge>
        {payment.paidInstallments !== undefined && (
          <p className="text-xs text-gray-500 mt-0.5">
            {payment.paidInstallments}/{payment.totalInstallments ?? "?"} paid
          </p>
        )}
      </div>
    ) : (
      <div>
        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
          <CreditCard className="w-3 h-3 mr-1" />
          Direct
        </Badge>
        {payment.method && (
          <p className="text-xs text-gray-500 mt-0.5 capitalize">{payment.method}</p>
        )}
      </div>
    );
  };

  const totalReceived = payments
    .filter(p => p.status === "captured" || p.status === "completed" || p.status === "emi_partial")
    .reduce((acc, p) => {
      if (isEmiPayment(p)) return acc + (p.paidAmount ?? 0);
      return acc + p.amount;
    }, 0);
  
  const totalPending = payments.reduce((acc, p) => {
    if (isEmiPayment(p)) return acc + (p.pendingAmount ?? 0);
    if (p.status !== "captured" && p.status !== "completed") return acc + p.amount;
    return acc;
  }, 0);

  const emiCount = payments.filter(isEmiPayment).length;
  const directCount = payments.length - emiCount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Payments</h1>
          <p className="text-gray-400">Track and manage all payment transactions</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefreshPayments}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Received</p>
                <p className="text-3xl font-bold text-green-500">₹{totalReceived.toLocaleString()}</p>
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
                <p className="text-gray-400 text-sm mb-1">Pending Amount</p>
                <p className="text-3xl font-bold text-yellow-500">₹{totalPending.toLocaleString()}</p>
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
                <p className="text-gray-400 text-sm mb-1">Direct Payments</p>
                <p className="text-3xl font-bold text-blue-400">{directCount}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <CreditCard className="w-8 h-8 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">EMI Enrollments</p>
                <p className="text-3xl font-bold text-purple-400">{emiCount}</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-lg">
                <Layers className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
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
          <span className="text-gray-400">Loading payments...</span>
        </div>
      )}

      {/* Filters */}
      {!loading && (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="flex gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by student, payment ID, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px] bg-gray-800 border-gray-700 text-white">
                <SelectValue placeholder="Payment type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="direct">Direct Only</SelectItem>
                <SelectItem value="emi">EMI Only</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-gray-800 border-gray-700 text-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="captured">Captured</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="emi_pending">EMI Pending</SelectItem>
                <SelectItem value="emi_partial">Part Paid (EMI)</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Payments Table */}
      {!loading && filteredPayments.length > 0 && (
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
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Paid Amt</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Pending</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => {
                  const emi = isEmiPayment(payment);
                  const paidAmt = emi ? (payment.paidAmount ?? 0) : (payment.status === "captured" || payment.status === "completed" ? payment.amount : 0);
                  const pendingAmt = emi ? (payment.pendingAmount ?? 0) : (payment.status === "captured" || payment.status === "completed" ? 0 : payment.amount);
                  return (
                  <tr key={payment.paymentId} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="py-4 px-4 text-white font-mono text-xs">{payment.paymentId}</td>
                    <td className="py-4 px-4">
                      <p className="text-white text-sm font-medium">{payment.fullName}</p>
                      <p className="text-gray-500 text-xs">{payment.email}</p>
                    </td>
                    <td className="py-4 px-4 text-gray-300 text-sm">
                      {payment.courseName || payment.courseId || "—"}
                    </td>
                    <td className="py-4 px-4">{getTypeBadge(payment)}</td>
                    <td className="py-4 px-4 text-green-400 font-semibold">
                      {paidAmt > 0 ? `₹${paidAmt.toLocaleString()}` : <span className="text-gray-600">—</span>}
                    </td>
                    <td className="py-4 px-4">
                      {pendingAmt > 0 ? (
                        <span className="text-yellow-400 font-semibold">₹{pendingAmt.toLocaleString()}</span>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-gray-400 text-sm">{new Date(payment.createdAt).toLocaleDateString()}</td>
                    <td className="py-4 px-4">{getStatusBadge(payment.status)}</td>
                    <td className="py-4 px-4">
                      <Button size="sm" variant="ghost" className="text-gray-400 hover:text-blue-400">
                        <Eye className="w-4 h-4" />
                      </Button>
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
      {!loading && filteredPayments.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery ? "No payments found matching your search" : "No payments available"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
