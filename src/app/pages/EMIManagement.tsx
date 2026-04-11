import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Label } from "../components/ui/label";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Search,
  Plus,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Loader,
  Link as LinkIcon,
  AlertCircle,
} from "lucide-react";
import { getCourses } from "../../lib/api/courses";
import { getUsers } from "../../lib/api/users";
import {
  createEmiEnrollment,
  generateInstallmentLink,
  getEmiEnrollments,
  syncEmiInstallments,
} from "../../lib/api/emi";
import { logger } from "../../lib/utils/logger";
import type { Course } from "../../lib/api/types.courses";
import type { User } from "../../lib/api/types.users";
import type { EmiEnrollment, EmiInstallment } from "../../lib/api/types.emi";

function statusBadge(status: EmiEnrollment["enrollmentStatus"]) {
  const map: Record<string, string> = {
    active: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    defaulted: "bg-red-100 text-red-700",
  };
  return (
    <Badge className={`text-xs font-medium ${map[status] ?? ""}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function installmentStatusBadge(status: EmiInstallment["status"]) {
  const map: Record<string, string> = {
    scheduled: "bg-gray-100 text-gray-600",
    pending_payment: "bg-yellow-100 text-yellow-700",
    paid: "bg-green-100 text-green-700",
    overdue: "bg-red-100 text-red-700",
  };
  const labels: Record<string, string> = {
    scheduled: "Scheduled",
    pending_payment: "Link Sent",
    paid: "Paid",
    overdue: "Overdue",
  };
  return (
    <Badge className={`text-xs font-medium ${map[status] ?? ""}`}>
      {labels[status] ?? status}
    </Badge>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };
  return (
    <button
      onClick={handleCopy}
      className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"
      title="Copy link"
    >
      {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
    </button>
  );
}

export function EMIManagement() {
  const [enrollments, setEnrollments] = useState<EmiEnrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Enroll dialog state
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollError, setEnrollError] = useState("");
  const [enrollSuccess, setEnrollSuccess] = useState("");
  const [enrollForm, setEnrollForm] = useState({
    userId: "",
    studentName: "",
    email: "",
    phoneNumber: "",
    courseId: "",
  });

  // Filters
  const [searchEmail, setSearchEmail] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Expanded rows
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Generate link loading state
  const [generatingLink, setGeneratingLink] = useState<Record<string, boolean>>({});
  const [syncing, setSyncing] = useState<Record<string, boolean>>({}); 

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [enrollResp, coursesResp, usersResp] = await Promise.all([
        getEmiEnrollments(),
        getCourses(),
        getUsers({ limit: 200 }),
      ]);
      setEnrollments(enrollResp.data.enrollments);
      setCourses(coursesResp.courses || []);
      setUsers(usersResp.users || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch data";
      setError(msg);
      logger.error("EMIManagement: fetchAll failed:", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    try {
      const params: { email?: string; status?: string } = {};
      if (searchEmail.trim()) params.email = searchEmail.trim();
      if (statusFilter !== "all") params.status = statusFilter;
      const resp = await getEmiEnrollments(params);
      setEnrollments(resp.data.enrollments);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to search";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    setEnrollError("");
    setEnrollSuccess("");
    const { userId, studentName, email, phoneNumber, courseId } = enrollForm;
    if (!userId || !courseId) {
      setEnrollError("Please select both a student and a course.");
      return;
    }
    setEnrollSubmitting(true);
    try {
      const resp = await createEmiEnrollment({ studentName, email, phoneNumber, courseId, userId });
      setEnrollSuccess(
        `Enrolled! Installment 1 payment link: ${
          resp.data.paymentLinkUrl ?? "Not generated (retry later)"
        }`
      );
      setEnrollForm({ userId: "", studentName: "", email: "", phoneNumber: "", courseId: "" });
      await fetchAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Enrollment failed";
      setEnrollError(msg);
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const handleSync = async (enrollmentId: string) => {
    setSyncing((prev) => ({ ...prev, [enrollmentId]: true }));
    try {
      const resp = await syncEmiInstallments(enrollmentId);
      await fetchAll();
      const newly = resp.data.newlyMarkedPaid;
      if (newly.length > 0) {
        alert(`Sync complete! Installment${newly.length > 1 ? 's' : ''} ${newly.join(', ')} marked as paid.`);
      } else {
        alert('Sync complete. No new payments found on Razorpay.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sync failed';
      alert(`Sync error: ${msg}`);
    } finally {
      setSyncing((prev) => ({ ...prev, [enrollmentId]: false }));
    }
  };

  const handleGenerateLink = async (enrollmentId: string, installmentNumber: number) => {
    const key = `${enrollmentId}_${installmentNumber}`;
    setGeneratingLink((prev) => ({ ...prev, [key]: true }));
    try {
      const resp = await generateInstallmentLink({ enrollmentId, installmentNumber });
      // Refresh enrollments list
      await fetchAll();
      // Show auto-copy action
      try {
        await navigator.clipboard.writeText(resp.data.paymentLinkUrl);
      } catch {
        /* ignore */
      }
      alert(`Payment link generated and copied!\n${resp.data.paymentLinkUrl}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate link";
      alert(`Error: ${msg}`);
    } finally {
      setGeneratingLink((prev) => ({ ...prev, [key]: false }));
    }
  };

  const toggleExpand = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const emiCourses = courses.filter(
    (c) => c.emiInstallments && c.emiInstallments >= 2
  );

  const filteredEnrollments = enrollments.filter((e) => {
    const matchesEmail = !searchEmail.trim() || e.email.toLowerCase().includes(searchEmail.toLowerCase());
    const matchesStatus = statusFilter === "all" || e.enrollmentStatus === statusFilter;
    return matchesEmail && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">EMI Management</h1>
          <p className="text-gray-500 text-sm mt-1">
            Enroll students in No-Cost EMI plans and manage installment payment
            links.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAll}
            disabled={loading}
          >
            <RefreshCw size={14} className={`mr-1 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          {/* Enroll Dialog */}
          <Dialog open={enrollOpen} onOpenChange={(o) => { setEnrollOpen(o); if (!o) { setEnrollError(""); setEnrollSuccess(""); } }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus size={14} className="mr-1" />
                Enroll Student
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create EMI Enrollment</DialogTitle>
                <DialogDescription>
                  Enroll a student in a course with No-Cost EMI. The first
                  installment payment link will be generated automatically.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Student dropdown — user must be registered on the website first */}
                <div className="space-y-1">
                  <Label htmlFor="emi-student">Student *</Label>
                  {users.length === 0 ? (
                    <p className="text-sm text-amber-600 flex items-center gap-1">
                      <AlertCircle size={14} />
                      No registered users found. Student must register on the website first.
                    </p>
                  ) : (
                    <Select
                      value={enrollForm.userId}
                      onValueChange={(val) => {
                        const user = users.find((u) => u.userId === val);
                        setEnrollForm((f) => ({
                          ...f,
                          userId: val,
                          studentName: user?.fullName || "",
                          email: user?.email || "",
                          phoneNumber: user?.phoneNumber || "",
                        }));
                      }}
                    >
                      <SelectTrigger id="emi-student">
                        <SelectValue placeholder="Select a registered student" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((u) => (
                          <SelectItem key={u.userId} value={u.userId}>
                            {u.fullName || u.email}{" "}
                            <span className="text-gray-400 text-xs">({u.email})</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {enrollForm.userId && (
                    <p className="text-xs text-gray-500 mt-1">
                      {enrollForm.email} · {enrollForm.phoneNumber || "No phone on record"}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="emi-course">Course *</Label>
                  {emiCourses.length === 0 ? (
                    <p className="text-sm text-amber-600 flex items-center gap-1">
                      <AlertCircle size={14} />
                      No courses have EMI configured. Set{" "}
                      <code className="text-xs bg-gray-100 px-1 rounded">emiInstallments</code> on a course first.
                    </p>
                  ) : (
                    <Select
                      value={enrollForm.courseId}
                      onValueChange={(val) =>
                        setEnrollForm((f) => ({ ...f, courseId: val }))
                      }
                    >
                      <SelectTrigger id="emi-course">
                        <SelectValue placeholder="Select a course" />
                      </SelectTrigger>
                      <SelectContent>
                        {emiCourses.map((c) => (
                          <SelectItem key={c.courseId} value={c.courseId}>
                            {c.title} ({c.emiInstallments} × ₹
                            {Math.ceil(parseFloat(String(c.price)) / c.emiInstallments!).toLocaleString("en-IN")})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {enrollError && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle size={14} />
                    {enrollError}
                  </p>
                )}
                {enrollSuccess && (
                  <div className="text-sm text-green-700 bg-green-50 rounded p-2 break-all">
                    {enrollSuccess}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEnrollOpen(false)}
                  disabled={enrollSubmitting}
                >
                  Cancel
                </Button>
                <Button onClick={handleEnroll} disabled={enrollSubmitting}>
                  {enrollSubmitting ? (
                    <Loader size={14} className="mr-1 animate-spin" />
                  ) : (
                    <Plus size={14} className="mr-1" />
                  )}
                  {enrollSubmitting ? "Enrolling..." : "Enroll & Generate Link"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total EMI Enrollments</CardDescription>
            <CardTitle className="text-3xl">{enrollments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active</CardDescription>
            <CardTitle className="text-3xl text-blue-600">
              {enrollments.filter((e) => e.enrollmentStatus === "active").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {enrollments.filter((e) => e.enrollmentStatus === "completed").length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                className="pl-8"
                placeholder="Filter by email…"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="defaulted">Defaulted</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={handleSearch}>
              <Search size={14} className="mr-1" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>EMI Enrollments</CardTitle>
          <CardDescription>
            Click a row to expand the installment schedule.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 rounded p-3 mb-4 text-sm">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-500">
              <Loader size={20} className="animate-spin mr-2" />
              Loading EMI enrollments…
            </div>
          ) : filteredEnrollments.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              No EMI enrollments found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-6" />
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Installments</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Pending</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Enrolled</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnrollments.map((enrollment) => (
                    <>
                      {/* Main row */}
                      <TableRow
                        key={enrollment.enrollmentId + "_main"}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => toggleExpand(enrollment.enrollmentId)}
                      >
                        <TableCell>
                          {expanded[enrollment.enrollmentId] ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{enrollment.studentName}</div>
                          <div className="text-xs text-gray-500">{enrollment.email}</div>
                          <div className="text-xs text-gray-400">{enrollment.phoneNumber}</div>
                        </TableCell>
                        <TableCell className="text-sm">{enrollment.courseName}</TableCell>
                        <TableCell className="text-sm">
                          {enrollment.paidInstallments}/{enrollment.totalInstallments} paid
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          ₹{enrollment.totalAmount.toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-sm text-orange-600">
                          {enrollment.pendingAmount !== undefined
                            ? `₹${enrollment.pendingAmount.toLocaleString("en-IN")}`
                            : "—"}
                        </TableCell>
                        <TableCell>{statusBadge(enrollment.enrollmentStatus)}</TableCell>
                        <TableCell className="text-xs text-gray-500">
                          {new Date(enrollment.createdAt).toLocaleDateString("en-IN")}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          {enrollment.enrollmentStatus !== 'completed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-7"
                              disabled={syncing[enrollment.enrollmentId]}
                              onClick={() => handleSync(enrollment.enrollmentId)}
                              title="Poll Razorpay and update installment statuses"
                            >
                              {syncing[enrollment.enrollmentId] ? (
                                <Loader size={12} className="animate-spin mr-1" />
                              ) : (
                                <RefreshCw size={12} className="mr-1" />
                              )}
                              Sync
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>

                      {/* Expanded schedule */}
                      {expanded[enrollment.enrollmentId] && (
                        <TableRow key={enrollment.enrollmentId + "_expanded"}>
                          <TableCell colSpan={8} className="bg-gray-50 p-0">
                            <div className="p-4">
                              <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                                Installment Schedule
                              </p>
                              <div className="space-y-2">
                                {enrollment.schedule.map((inst) => {
                                  const genKey = `${enrollment.enrollmentId}_${inst.installmentNumber}`;
                                  const isGenerating = generatingLink[genKey];
                                  const canGenerate =
                                    inst.status !== "paid" &&
                                    enrollment.enrollmentStatus !== "completed";
                                  return (
                                    <div
                                      key={inst.installmentNumber}
                                      className="flex items-center justify-between bg-white border rounded px-3 py-2 text-sm"
                                    >
                                      <div className="flex items-center gap-3">
                                        <span className="font-medium w-6 text-center text-gray-600">
                                          {inst.installmentNumber}
                                        </span>
                                        <div>
                                          <div className="font-medium">
                                            ₹{inst.amount.toLocaleString("en-IN")}
                                          </div>
                                          <div className="text-xs text-gray-500">
                                            Due: {inst.dueDate}
                                          </div>
                                        </div>
                                        {installmentStatusBadge(inst.status)}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {inst.paymentLinkUrl && (
                                          <div className="flex items-center gap-1 max-w-xs">
                                            <a
                                              href={inst.paymentLinkUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-xs text-blue-600 truncate hover:underline flex items-center gap-1"
                                            >
                                              <LinkIcon size={11} />
                                              {inst.paymentLinkUrl.length > 40
                                                ? inst.paymentLinkUrl.slice(0, 40) + "…"
                                                : inst.paymentLinkUrl}
                                            </a>
                                            <CopyButton text={inst.paymentLinkUrl} />
                                          </div>
                                        )}
                                        {canGenerate && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-xs h-7"
                                            disabled={isGenerating}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleGenerateLink(
                                                enrollment.enrollmentId,
                                                inst.installmentNumber
                                              );
                                            }}
                                          >
                                            {isGenerating ? (
                                              <Loader size={12} className="animate-spin mr-1" />
                                            ) : (
                                              <LinkIcon size={12} className="mr-1" />
                                            )}
                                            {inst.paymentLinkUrl ? "Regenerate" : "Generate Link"}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
