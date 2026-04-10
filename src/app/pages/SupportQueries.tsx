import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  AlertCircle,
  Calendar,
  Edit,
  ExternalLink,
  LifeBuoy,
  Loader,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { getSupportQueries, updateSupportQuery, deleteSupportQuery } from "../../lib/api/supportQueries";
import { logger } from "../../lib/utils/logger";
import type { SupportTicket, SupportTicketPriority, SupportTicketStatus } from "../../lib/api/types.supportQueries";

const STATUS_OPTIONS: { value: SupportTicketStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS: { value: SupportTicketPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

function badgeClassForStatus(status: string) {
  const s = status.toLowerCase();
  if (s === "open") return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  if (s === "in-progress") return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
  if (s === "resolved") return "bg-green-500/10 text-green-500 border-green-500/20";
  if (s === "closed") return "bg-gray-500/10 text-gray-400 border-gray-500/20";
  return "bg-gray-500/10 text-gray-400 border-gray-500/20";
}

function badgeClassForPriority(priority: string) {
  const p = priority.toLowerCase();
  if (p === "low") return "bg-gray-500/10 text-gray-300 border-gray-500/20";
  if (p === "medium") return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  if (p === "high") return "bg-orange-500/10 text-orange-400 border-orange-500/20";
  if (p === "urgent") return "bg-red-500/10 text-red-400 border-red-500/20";
  return "bg-gray-500/10 text-gray-400 border-gray-500/20";
}

export function SupportQueries() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [editing, setEditing] = useState(false);
  const [ticketToEdit, setTicketToEdit] = useState<SupportTicket | null>(null);
  const [editForm, setEditForm] = useState<{
    status: SupportTicketStatus;
    priority: SupportTicketPriority;
    comment: string;
    markViewed: boolean;
  }>({ status: "open", priority: "medium", comment: "", markViewed: false });

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<SupportTicket | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      logger.info("Loading support queries...");
      const response = await getSupportQueries({ limit: 10 });
      setTickets(response.tickets);
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to load support queries";
      logger.error("Failed to load support queries:", msg);
      setError(msg);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return tickets.filter((t) => {
      const matchesSearch =
        !q ||
        t.ticketId.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.phoneNumber.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, searchQuery, statusFilter]);

  const openEditDialog = (t: SupportTicket) => {
    setError("");
    setTicketToEdit(t);
    setEditForm({
      status: (t.status || "open") as SupportTicketStatus,
      priority: (t.priority || "medium") as SupportTicketPriority,
      comment: "",
      markViewed: Boolean(t.viewedAt),
    });
    setEditing(true);
  };

  const handleUpdate = async () => {
    if (!ticketToEdit) return;
    try {
      setError("");
      setLoading(true);
      const viewedAt = editForm.markViewed ? new Date().toISOString() : null;
      await updateSupportQuery(ticketToEdit.ticketId, {
        status: editForm.status,
        priority: editForm.priority,
        comment: editForm.comment,
        viewedAt,
      });
      setEditing(false);
      setTicketToEdit(null);
      await load();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to update ticket";
      logger.error("Update support query failed:", msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!ticketToDelete) return;
    try {
      setDeleting(true);
      setError("");
      await deleteSupportQuery(ticketToDelete.ticketId);
      setDeleteOpen(false);
      setTicketToDelete(null);
      await load();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to delete ticket";
      logger.error("Delete support query failed:", msg);
      setError(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Support Queries</h1>
          <p className="text-gray-400">View and manage support tickets raised by users</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={load} disabled={loading} className="bg-gray-700 hover:bg-gray-600">
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by ticket ID, name, email, phone, category, or text..."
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
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400">{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-blue-500 animate-spin mr-3" />
          <span className="text-gray-400">Loading support queries...</span>
        </div>
      )}

      {/* Empty */}
      {!loading && filteredTickets.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <LifeBuoy className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery || statusFilter !== "all"
                ? "No support tickets match your filters"
                : "No support tickets yet"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      {!loading && filteredTickets.length > 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Tickets</CardTitle>
            <CardDescription className="text-gray-400">
              Showing {filteredTickets.length} of {tickets.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Ticket</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">User</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Priority</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Created</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((t) => (
                    <tr
                      key={t.ticketId}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors align-top"
                    >
                      <td className="py-4 px-4">
                        <div className="text-white font-mono text-sm">{t.ticketId}</div>
                        <div className="text-xs text-gray-500 mt-1 line-clamp-2 max-w-[340px]">
                          {t.description}
                        </div>
                        {t.comments && t.comments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-gray-500 font-medium">Comments ({t.comments.length})</p>
                            {t.comments.slice(-2).map((c, i) => (
                              <p key={i} className="text-xs text-gray-400 bg-gray-800 rounded px-2 py-1 max-w-[340px] break-words">{c}</p>
                            ))}
                            {t.comments.length > 2 && (
                              <p className="text-xs text-gray-500">+{t.comments.length - 2} more</p>
                            )}
                          </div>
                        )}
                        {t.documents?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {t.documents.slice(0, 2).map((doc) => (
                              <a
                                key={doc}
                                href={doc}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Document
                              </a>
                            ))}
                            {t.documents.length > 2 && (
                              <span className="text-xs text-gray-500">
                                +{t.documents.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-white">{t.name}</div>
                        <div className="mt-1 space-y-1">
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Mail className="w-4 h-4" />
                            <span className="truncate max-w-[220px]">{t.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Phone className="w-4 h-4" />
                            <span>{t.phoneNumber}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-300">{t.category}</td>
                      <td className="py-4 px-4">
                        <Badge variant="outline" className={`border ${badgeClassForStatus(t.status)}`}>
                          {t.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="outline" className={`border ${badgeClassForPriority(t.priority)}`}>
                          {t.priority}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {t.viewedAt ? `Viewed ${new Date(t.viewedAt).toLocaleString()}` : "Not viewed"}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-gray-400 hover:text-blue-400"
                            onClick={() => openEditDialog(t)}
                            disabled={loading || deleting}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-gray-400 hover:text-red-400"
                            onClick={() => {
                              setTicketToDelete(t);
                              setDeleteOpen(true);
                            }}
                            disabled={loading || deleting}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit dialog */}
      <Dialog
        open={editing}
        onOpenChange={(open) => {
          setEditing(open);
          if (!open) setTicketToEdit(null);
        }}
      >
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="text-white">Update ticket</DialogTitle>
            <DialogDescription className="text-gray-400">
              {ticketToEdit ? (
                <span className="font-mono">{ticketToEdit.ticketId}</span>
              ) : (
                "Update support ticket status and priority"
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-300">Status</p>
                <Select
                  value={String(editForm.status)}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, status: v as SupportTicketStatus }))
                  }
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {STATUS_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={String(o.value)}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-300">Priority</p>
                <Select
                  value={String(editForm.priority)}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, priority: v as SupportTicketPriority }))
                  }
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {PRIORITY_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={String(o.value)}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-300">Comment</p>
              <Textarea
                placeholder="Add a comment for this status update..."
                value={editForm.comment}
                onChange={(e) => setEditForm((f) => ({ ...f, comment: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-800 bg-gray-950/40 px-4 py-3">
              <div>
                <p className="text-sm text-gray-200">Mark as viewed</p>
                <p className="text-xs text-gray-500">
                  Saves a timestamp in <span className="font-mono">viewedAt</span>
                </p>
              </div>
              <Button
                type="button"
                variant={editForm.markViewed ? "outline" : "secondary"}
                className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                onClick={() => setEditForm((f) => ({ ...f, markViewed: !f.markViewed }))}
              >
                {editForm.markViewed ? "Viewed" : "Not viewed"}
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditing(false);
                setTicketToEdit(null);
              }}
              className="bg-gray-800 border-gray-700"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={loading || !ticketToEdit}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete ticket</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {ticketToDelete ? (
                <>
                  Delete <span className="font-mono text-gray-200">{ticketToDelete.ticketId}</span>?
                  This action cannot be undone.
                </>
              ) : (
                "This action cannot be undone."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-gray-800 border-gray-700 text-gray-300"
              onClick={() => setTicketToDelete(null)}
              disabled={deleting}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting || !ticketToDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

