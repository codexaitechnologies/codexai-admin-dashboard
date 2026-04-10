import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import {
  Search,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Loader,
  Plus,
  ScrollText,
  Calendar,
  Edit,
  Trash2,
} from "lucide-react";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { getLegals, createLegal, updateLegal, deleteLegal } from "../../lib/api/legals";
import { logger } from "../../lib/utils/logger";
import type { Legal } from "../../lib/api/types.legals";

export function LegalDocuments() {
  const [legals, setLegals] = useState<Legal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ documentName: "", documentLink: "" });

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [legalToEdit, setLegalToEdit] = useState<Legal | null>(null);
  const [editForm, setEditForm] = useState({ documentName: "", documentLink: "" });
  const [updating, setUpdating] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [legalToDelete, setLegalToDelete] = useState<Legal | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      logger.info("Loading legal documents...");
      const response = await getLegals({ limit: 20 });
      setLegals(response.legals);
      logger.info("Legal documents loaded", { count: response.count });
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to load legal documents";
      setError(msg);
      logger.error("Failed to load legal documents:", msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefresh = () => load();

  const openEdit = (doc: Legal) => {
    setError("");
    setLegalToEdit(doc);
    setEditForm({ documentName: doc.documentName, documentLink: doc.documentLink });
    setShowEditDialog(true);
  };

  const handleUpdate = async () => {
    if (!legalToEdit) return;
    if (!editForm.documentName.trim() || !editForm.documentLink.trim()) return;

    try {
      setUpdating(true);
      setError("");
      await updateLegal(legalToEdit.id, {
        documentName: editForm.documentName.trim(),
        documentLink: editForm.documentLink.trim(),
      });
      setShowEditDialog(false);
      setLegalToEdit(null);
      await load();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to update document";
      logger.error("Update legal failed:", msg);
      setError(msg);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!legalToDelete) return;
    try {
      setDeleting(true);
      setError("");
      await deleteLegal(legalToDelete.id);
      setDeleteOpen(false);
      setLegalToDelete(null);
      await load();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to delete document";
      logger.error("Delete legal failed:", msg);
      setError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleCreate = async () => {
    if (!form.documentName.trim() || !form.documentLink.trim()) {
      return;
    }

    try {
      setCreating(true);
      await createLegal({
        documentName: form.documentName.trim(),
        documentLink: form.documentLink.trim(),
      });
      setForm({ documentName: "", documentLink: "" });
      setShowAddDialog(false);
      await load();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to create document";
      logger.error("Create legal failed:", msg);
      setError(msg);
    } finally {
      setCreating(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return legals;
    return legals.filter(
      (l) =>
        l.documentName.toLowerCase().includes(q) ||
        l.documentLink.toLowerCase().includes(q)
    );
  }, [legals, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Legal Documents</h1>
          <p className="text-gray-400">
            Add and manage terms, policies, and other legal PDFs linked by URL
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleRefresh}
            disabled={loading}
            variant="outline"
            className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add document
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-lg">
              <DialogHeader>
                <DialogTitle>Add legal document</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Enter a display name and the public URL to the PDF or page
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="legal-name">Document name</Label>
                  <Input
                    id="legal-name"
                    placeholder="Terms & Conditions"
                    value={form.documentName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, documentName: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="legal-link">Document link</Label>
                  <Input
                    id="legal-link"
                    type="url"
                    placeholder="https://example.com/terms-and-conditions.pdf"
                    value={form.documentLink}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, documentLink: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowAddDialog(false)}
                  className="bg-gray-800 border-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={
                    creating || !form.documentName.trim() || !form.documentLink.trim()
                  }
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  {creating ? "Saving…" : "Add document"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog
            open={showEditDialog}
            onOpenChange={(open) => {
              setShowEditDialog(open);
              if (!open) setLegalToEdit(null);
            }}
          >
            <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-lg">
              <DialogHeader>
                <DialogTitle>Edit legal document</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Update the display name or URL. Both fields are required.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="legal-edit-name">Document name</Label>
                  <Input
                    id="legal-edit-name"
                    placeholder="Terms & Conditions"
                    value={editForm.documentName}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, documentName: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="legal-edit-link">Document link</Label>
                  <Input
                    id="legal-edit-link"
                    type="url"
                    placeholder="https://example.com/terms.pdf"
                    value={editForm.documentLink}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, documentLink: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEditDialog(false);
                    setLegalToEdit(null);
                  }}
                  className="bg-gray-800 border-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdate}
                  disabled={
                    updating ||
                    !editForm.documentName.trim() ||
                    !editForm.documentLink.trim()
                  }
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  {updating ? "Saving…" : "Save changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search by name or URL…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white"
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span className="text-red-400">{error}</span>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader className="w-8 h-8 text-blue-500 animate-spin mr-3" />
          <span className="text-gray-400">Loading legal documents…</span>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <ScrollText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery
                ? "No documents match your search"
                : "No legal documents yet. Add one to get started."}
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <Card
              key={doc.id}
              className="bg-gray-900 border-gray-800 hover:border-blue-500/40 transition-colors"
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-slate-600 to-slate-800 border border-gray-700">
                    <ScrollText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-white text-lg leading-tight">
                      {doc.documentName}
                    </CardTitle>
                    <CardDescription className="text-gray-500 text-xs font-mono mt-1 truncate">
                      {doc.id}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <a
                  href={doc.documentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 break-all"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  {doc.documentLink}
                </a>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-800">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Updated {new Date(doc.updatedAt).toLocaleString()}</span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-gray-400 hover:text-white"
                      onClick={() => openEdit(doc)}
                      disabled={updating || deleting}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-gray-400 hover:text-red-400"
                      onClick={() => {
                        setLegalToDelete(doc);
                        setDeleteOpen(true);
                      }}
                      disabled={deleting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete legal document</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              {legalToDelete ? (
                <>
                  This will remove{" "}
                  <span className="text-gray-300 font-medium">
                    {legalToDelete.documentName}
                  </span>{" "}
                  from the list. This cannot be undone.
                </>
              ) : (
                "This cannot be undone."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-gray-800 border-gray-700 text-gray-300"
              onClick={() => setLegalToDelete(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting || !legalToDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
