import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  Search, 
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Loader,
  Plus,
  Edit,
  Trash2,
  Eye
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
import { getBrochures, createBrochure, updateBrochure, deleteBrochure } from "../../lib/api/brochures";
import { getCourses } from "../../lib/api/courses";
import { logger } from "../../lib/utils/logger";
import type { Brochure } from "../../lib/api/types.brochures";
import type { Course } from "../../lib/api/types.courses";
import { useAppState } from "../../lib/context/AppContext";

export function Brochures() {
  const { brochures: appBrochures, setBrochures: setAppBrochures } = useAppState();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [brochures, setBrochures] = useState<Brochure[]>(appBrochures || []);
  const [loading, setLoading] = useState(appBrochures ? false : true);
  const [error, setError] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  
  // Create dialog state
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    courseId: "",
    brochureLink: "",
    description: "",
  });

  // Update dialog state
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [brochureToUpdate, setBrochureToUpdate] = useState<Brochure | null>(null);
  const [updateFormData, setUpdateFormData] = useState({
    brochureLink: "",
    description: "",
  });

  // Delete state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [brochureToDelete, setBrochureToDelete] = useState<Brochure | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load brochures and courses from app state or fetch from API
  useEffect(() => {
    const loadData = async () => {
      try {
        // If brochures already in appState, use them
        if (appBrochures) {
          logger.info("Loading brochures from app state", { count: appBrochures.length });
          setBrochures(appBrochures);
        } else {
          // Fetch brochures from API
          setLoading(true);
          setError("");
          logger.info("Fetching brochures from API...");
          const response = await getBrochures({ limit: 10 });
          setBrochures(response.brochures);
          setAppBrochures(response.brochures);
          logger.info("Brochures loaded successfully from API", { count: response.count });
        }

        // Always fetch courses for the create/update dropdown
        const coursesResponse = await getCourses({ limit: 100 });
        setCourses(coursesResponse.courses);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load data";
        setError(errorMessage);
        logger.error("Failed to load data:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [appBrochures, setAppBrochures]);

  // Refresh brochures by fetching from API
  const handleRefreshBrochures = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing brochures from API...");

      const response = await getBrochures({ limit: 10 });
      setBrochures(response.brochures);
      setAppBrochures(response.brochures);
      
      logger.info("Brochures refreshed successfully", { count: response.count });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh brochures";
      setError(errorMessage);
      logger.error("Failed to refresh brochures:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Create brochure
  const handleCreateBrochure = async () => {
    if (!createFormData.courseId || !createFormData.brochureLink || !createFormData.description) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setCreating(true);
      logger.info("Creating brochure...");

      await createBrochure(createFormData);

      logger.info("Brochure created successfully");

      // Reset form
      setCreateFormData({
        courseId: "",
        brochureLink: "",
        description: "",
      });
      setShowCreateDialog(false);

      // Refresh brochures
      const response = await getBrochures({ limit: 10 });
      setBrochures(response.brochures);
      setAppBrochures(response.brochures);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create brochure";
      logger.error("Failed to create brochure:", errorMessage);
      alert("Error creating brochure: " + errorMessage);
    } finally {
      setCreating(false);
    }
  };

  // Update brochure
  const handleUpdateBrochure = async () => {
    if (!brochureToUpdate) return;
    if (!updateFormData.brochureLink || !updateFormData.description) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setUpdating(true);
      logger.info("Updating brochure:", brochureToUpdate.brochureId);

      await updateBrochure(brochureToUpdate.brochureId, updateFormData);

      logger.info("Brochure updated successfully");

      setShowUpdateDialog(false);
      setBrochureToUpdate(null);
      setUpdateFormData({ brochureLink: "", description: "" });

      // Refresh brochures
      const response = await getBrochures({ limit: 10 });
      setBrochures(response.brochures);
      setAppBrochures(response.brochures);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update brochure";
      logger.error("Failed to update brochure:", errorMessage);
      alert("Error updating brochure: " + errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Delete brochure
  const handleDeleteBrochure = async () => {
    if (!brochureToDelete) return;

    try {
      setDeleting(true);
      logger.info("Deleting brochure:", brochureToDelete.brochureId);

      await deleteBrochure(brochureToDelete.brochureId);

      logger.info("Brochure deleted successfully");

      // Refresh brochures
      const response = await getBrochures({ limit: 10 });
      setBrochures(response.brochures);
      setAppBrochures(response.brochures);

      setDeleteConfirmOpen(false);
      setBrochureToDelete(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete brochure";
      logger.error("Failed to delete brochure:", errorMessage);
      alert("Error deleting brochure: " + errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const openUpdateDialog = (brochure: Brochure) => {
    setBrochureToUpdate(brochure);
    setUpdateFormData({
      brochureLink: brochure.brochureLink,
      description: brochure.description,
    });
    setShowUpdateDialog(true);
  };

  const filteredBrochures = brochures.filter(brochure =>
    brochure.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brochure.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Brochures Management</h1>
          <p className="text-gray-400">Manage and view course brochures</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefreshBrochures}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Brochure
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Brochure</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a new brochure for a course
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Course *</label>
                  <select
                    value={createFormData.courseId}
                    onChange={(e) => setCreateFormData({ ...createFormData, courseId: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a course</option>
                    {courses.map(course => (
                      <option key={course.courseId} value={course.courseId}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Brochure Link *</label>
                  <Input
                    type="url"
                    placeholder="https://example.com/brochure.pdf"
                    value={createFormData.brochureLink}
                    onChange={(e) => setCreateFormData({ ...createFormData, brochureLink: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Description *</label>
                  <textarea
                    placeholder="Comprehensive course brochure with curriculum details..."
                    value={createFormData.description}
                    onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  disabled={creating}
                  className="border-gray-700 hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateBrochure}
                  disabled={creating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {creating ? "Creating..." : "Create Brochure"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search by course name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500"
            />
          </div>
        </CardContent>
      </Card>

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
          <span className="text-gray-400">Loading brochures...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredBrochures.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery ? "No brochures found matching your search" : "No brochures available"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Brochures Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBrochures.map((brochure) => (
            <Card key={brochure.brochureId} className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-white line-clamp-2">
                  {brochure.courseName}
                </CardTitle>
                <CardDescription className="text-gray-400 line-clamp-2">
                  {brochure.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-gray-500">Created</p>
                    <p className="text-sm text-gray-300">
                      {new Date(brochure.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-500">Updated</p>
                    <p className="text-sm text-gray-300">
                      {new Date(brochure.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => window.open(brochure.brochureLink, "_blank")}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </Button>
                  <Button
                    onClick={() => openUpdateDialog(brochure)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Update
                  </Button>
                  <Button
                    onClick={() => {
                      setBrochureToDelete(brochure);
                      setDeleteConfirmOpen(true);
                    }}
                    className="flex-1 bg-red-600/10 hover:bg-red-600/20 text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Results Summary */}
      {!loading && brochures.length > 0 && (
        <div className="text-center text-gray-400 text-sm">
          Showing {filteredBrochures.length} of {brochures.length} brochures
        </div>
      )}

      {/* Update Brochure Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="bg-gray-900 border-gray-800 sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-white">Update Brochure</DialogTitle>
            <DialogDescription className="text-gray-400">
              Update brochure details for {brochureToUpdate?.courseName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Brochure Link *</label>
              <Input
                type="url"
                placeholder="https://example.com/brochure.pdf"
                value={updateFormData.brochureLink}
                onChange={(e) => setUpdateFormData({ ...updateFormData, brochureLink: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Description *</label>
              <textarea
                placeholder="Comprehensive course brochure with curriculum details..."
                value={updateFormData.description}
                onChange={(e) => setUpdateFormData({ ...updateFormData, description: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowUpdateDialog(false)}
              disabled={updating}
              className="border-gray-700 hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateBrochure}
              disabled={updating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {updating ? "Updating..." : "Update Brochure"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Brochure</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete <span className="font-semibold text-white">"{brochureToDelete?.courseName}"</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBrochure} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Brochure"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
