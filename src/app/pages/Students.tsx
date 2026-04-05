import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  AlertCircle,
  Loader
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
import { Label } from "../components/ui/label";
import { getUsers, deleteUser } from "../../lib/api/users";
import { logger } from "../../lib/utils/logger";
import type { User } from "../../lib/api/types.users";
import { useAppState } from "../../lib/context/AppContext";

export function Students() {
  const { users: appUsers, setUsers: setAppUsers } = useAppState();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [students, setStudents] = useState<User[]>(appUsers || []);
  const [loading, setLoading] = useState(appUsers ? false : true);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; userId: string | null }>({
    open: false,
    userId: null,
  });
  const [deleting, setDeleting] = useState(false);

  // Load users from app state or fetch from API
  useEffect(() => {
    const loadUsers = async () => {
      try {
        // If users already in appState, use them
        if (appUsers) {
          logger.info("Loading users from app state", { count: appUsers.length });
          setStudents(appUsers);
          setLoading(false);
          return;
        }

        // Otherwise fetch from API
        setLoading(true);
        setError("");
        logger.info("Fetching users from API...");

        const response = await getUsers({ limit: 10 });
        setStudents(response.users);
        setAppUsers(response.users);
        
        logger.info("Users loaded successfully from API", { count: response.count, total: response.total });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch users";
        setError(errorMessage);
        logger.error("Failed to fetch users:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [appUsers, setAppUsers]);

  // Refresh users by fetching from API
  const handleRefreshUsers = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing users from API...");

      const response = await getUsers({ limit: 10 });
      setStudents(response.users);
      setAppUsers(response.users);
      
      logger.info("Users refreshed successfully", { count: response.count });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh users";
      setError(errorMessage);
      logger.error("Failed to refresh users:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const handleDeleteUser = async (userId: string) => {
    try {
      setDeleting(true);
      setError("");
      logger.info("Deleting user...", { userId });

      await deleteUser(userId);
      
      // Remove from local state
      const updatedStudents = students.filter(s => s.userId !== userId);
      setStudents(updatedStudents);
      setAppUsers(updatedStudents);
      
      setDeleteConfirm({ open: false, userId: null });
      logger.info("User deleted successfully", { userId });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete user";
      setError(errorMessage);
      logger.error("Failed to delete user:", errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const filteredStudents = students.filter(student =>
    (student.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Students Management</h1>
          <p className="text-gray-400">Manage and monitor all enrolled students</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefreshUsers}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-800 text-white">
            <DialogHeader>
              <DialogTitle>Add New Student</DialogTitle>
              <DialogDescription className="text-gray-400">
                Enter student details to add them to the platform
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" className="bg-gray-800 border-gray-700" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="john@example.com" className="bg-gray-800 border-gray-700" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" placeholder="+91 98765 43210" className="bg-gray-800 border-gray-700" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="City, Country" className="bg-gray-800 border-gray-700" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)} className="bg-gray-800 border-gray-700">
                Cancel
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                Add Student
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search students by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-800 border-gray-700 text-white"
              />
            </div>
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
          <span className="text-gray-400">Loading students...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredStudents.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery ? "No students found matching your search" : "No students available"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Students Grid */}
      {!loading && filteredStudents.length > 0 && (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <Card key={student.userId} className="bg-gray-900 border-gray-800 hover:border-blue-500/50 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                    {student.fullName?.charAt(0) || student.email.charAt(0)}
                  </div>
                  <div>
                    <CardTitle className="text-white text-lg">{student.fullName || "N/A"}</CardTitle>
                    <CardDescription className="text-gray-400 text-sm">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
                <Badge 
                  variant="default"
                  className={student.emailVerified 
                    ? "bg-green-500/10 text-green-500 border-green-500/20" 
                    : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                  }
                >
                  {student.emailVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Mail className="w-4 h-4" />
                <span className="truncate">{student.email}</span>
              </div>
              {student.phoneNumber && (
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Phone className="w-4 h-4" />
                  <span>{student.phoneNumber}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>{new Date(student.createdAt).toLocaleDateString()}</span>
              </div>
              {student.course && (
                <div className="pt-3 border-t border-gray-800">
                  <p className="text-xs text-gray-500 mb-2">Enrolled Course</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/20">
                      {student.course}
                    </Badge>
                  </div>
                </div>
              )}
              <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="text-lg font-semibold text-blue-400">Member</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" disabled className="text-gray-600 cursor-not-allowed">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" disabled className="text-gray-600 cursor-not-allowed">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => setDeleteConfirm({ open: true, userId: student.userId })}
                    disabled={deleting}
                    className="text-gray-400 hover:text-red-400"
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirm.open} onOpenChange={(open) => setDeleteConfirm({ open, userId: null })}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Student</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this student? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-800 border-gray-700 text-gray-300">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteConfirm.userId && handleDeleteUser(deleteConfirm.userId)}
              disabled={deleting}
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
