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
  Loader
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
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "captured":
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Captured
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

  const totalAmount = payments
    .filter(p => p.status === "captured")
    .reduce((acc, p) => acc + p.amount, 0);
  
  const pendingAmount = payments
    .filter(p => p.status !== "captured")
    .reduce((acc, p) => acc + p.amount, 0);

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
                <p className="text-3xl font-bold text-white">{payments.length}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Filter className="w-8 h-8 text-blue-500" />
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
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by student, payment ID, or email..."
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
                <SelectItem value="captured">Captured</SelectItem>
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
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Student Name</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Email</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Method</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.paymentId} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="py-4 px-4 text-white font-mono text-sm">{payment.paymentId}</td>
                    <td className="py-4 px-4 text-white">{payment.fullName}</td>
                    <td className="py-4 px-4 text-gray-300 text-sm">{payment.email}</td>
                    <td className="py-4 px-4 text-white font-semibold">₹{payment.amount.toLocaleString()}</td>
                    <td className="py-4 px-4 text-gray-400">{new Date(payment.createdAt).toLocaleDateString()}</td>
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
