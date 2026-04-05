import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  Search, 
  RefreshCw,
  AlertCircle,
  Loader,
  Plus,
  Edit,
  Trash2,
  Copy,
  Tag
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
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from "../../lib/api/coupons";
import { logger } from "../../lib/utils/logger";
import type { Coupon } from "../../lib/api/types.coupons";
import { useAppState } from "../../lib/context/AppContext";

export function Coupons() {
  const { coupons: appCoupons, setCoupons: setAppCoupons } = useAppState();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [coupons, setCoupons] = useState<Coupon[]>(appCoupons || []);
  const [loading, setLoading] = useState(appCoupons ? false : true);
  const [error, setError] = useState("");
  
  // Create dialog state
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createFormData, setCreateFormData] = useState<{
    couponCode: string;
    type: "flat" | "percentage";
    value: string;
    description: string;
    minAmount: string;
    maxDiscount: string;
    maxUses: string;
    expiresAt: string;
  }>({
    couponCode: "",
    type: "flat",
    value: "",
    description: "",
    minAmount: "",
    maxDiscount: "",
    maxUses: "",
    expiresAt: "",
  });

  // Update dialog state
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [couponToUpdate, setCouponToUpdate] = useState<Coupon | null>(null);
  const [updateFormData, setUpdateFormData] = useState({
    value: "",
    maxUses: "",
  });

  // Delete state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load coupons from app state or fetch from API
  useEffect(() => {
    const loadCoupons = async () => {
      try {
        // If coupons already in appState, use them
        if (appCoupons) {
          logger.info("Loading coupons from app state", { count: appCoupons.length });
          setCoupons(appCoupons);
        } else {
          // Fetch coupons from API
          setLoading(true);
          setError("");
          logger.info("Fetching coupons from API...");
          const response = await getCoupons();
          setCoupons(response.coupons);
          setAppCoupons(response.coupons);
          logger.info("Coupons loaded successfully from API", { count: response.count });
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load coupons";
        setError(errorMessage);
        logger.error("Failed to load coupons:", errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadCoupons();
  }, [appCoupons, setAppCoupons]);

  // Refresh coupons by fetching from API
  const handleRefreshCoupons = async () => {
    try {
      setLoading(true);
      setError("");
      logger.info("Refreshing coupons from API...");

      const response = await getCoupons();
      setCoupons(response.coupons);
      setAppCoupons(response.coupons);
      
      logger.info("Coupons refreshed successfully", { count: response.count });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh coupons";
      setError(errorMessage);
      logger.error("Failed to refresh coupons:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Create coupon
  const handleCreateCoupon = async () => {
    if (!createFormData.couponCode || !createFormData.value || !createFormData.description || !createFormData.minAmount || !createFormData.maxUses || !createFormData.expiresAt) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setCreating(true);
      logger.info("Creating coupon...");

      const data = {
        couponCode: createFormData.couponCode,
        type: createFormData.type,
        value: parseInt(createFormData.value),
        description: createFormData.description,
        minAmount: parseInt(createFormData.minAmount),
        maxDiscount: createFormData.maxDiscount ? parseInt(createFormData.maxDiscount) : null,
        maxUses: parseInt(createFormData.maxUses),
        expiresAt: new Date(createFormData.expiresAt).toISOString(),
      };

      await createCoupon(data);

      logger.info("Coupon created successfully");

      // Reset form
      setCreateFormData({
        couponCode: "",
        type: "flat",
        value: "",
        description: "",
        minAmount: "",
        maxDiscount: "",
        maxUses: "",
        expiresAt: "",
      });
      setShowCreateDialog(false);

      // Refresh coupons
      const response = await getCoupons();
      setCoupons(response.coupons);
      setAppCoupons(response.coupons);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create coupon";
      logger.error("Failed to create coupon:", errorMessage);
      alert("Error creating coupon: " + errorMessage);
    } finally {
      setCreating(false);
    }
  };

  // Update coupon
  const handleUpdateCoupon = async () => {
    if (!couponToUpdate) return;
    if (!updateFormData.value || !updateFormData.maxUses) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setUpdating(true);
      logger.info("Updating coupon:", couponToUpdate.code);

      const data = {
        value: parseInt(updateFormData.value),
        maxUses: parseInt(updateFormData.maxUses),
        isActive: true,
      };

      await updateCoupon(couponToUpdate.code, data);

      logger.info("Coupon updated successfully");

      setShowUpdateDialog(false);
      setCouponToUpdate(null);
      setUpdateFormData({ value: "", maxUses: "" });

      // Refresh coupons
      const response = await getCoupons();
      setCoupons(response.coupons);
      setAppCoupons(response.coupons);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update coupon";
      logger.error("Failed to update coupon:", errorMessage);
      alert("Error updating coupon: " + errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Delete coupon
  const handleDeleteCoupon = async () => {
    if (!couponToDelete) return;

    try {
      setDeleting(true);
      logger.info("Deleting coupon:", couponToDelete.code);

      await deleteCoupon(couponToDelete.code);

      logger.info("Coupon deleted successfully");

      // Refresh coupons
      const response = await getCoupons();
      setCoupons(response.coupons);
      setAppCoupons(response.coupons);

      setDeleteConfirmOpen(false);
      setCouponToDelete(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete coupon";
      logger.error("Failed to delete coupon:", errorMessage);
      alert("Error deleting coupon: " + errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const openUpdateDialog = (coupon: Coupon) => {
    setCouponToUpdate(coupon);
    setUpdateFormData({
      value: coupon.value.toString(),
      maxUses: coupon.maxUses.toString(),
    });
    setShowUpdateDialog(true);
  };

  const copyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    logger.info("Coupon code copied to clipboard:", code);
  };

  const filteredCoupons = coupons.filter(coupon =>
    coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coupon.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Coupons Management</h1>
          <p className="text-gray-400">Manage and view discount coupons</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleRefreshCoupons}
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
                Add Coupon
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Coupon</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a new discount coupon
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Coupon Code *</label>
                    <Input
                      placeholder="NEWYEAR100"
                      value={createFormData.couponCode}
                      onChange={(e) => setCreateFormData({ ...createFormData, couponCode: e.target.value.toUpperCase() })}
                      className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Type *</label>
                    <select
                      value={createFormData.type}
                      onChange={(e) => setCreateFormData({ ...createFormData, type: e.target.value === "percentage" ? "percentage" : "flat" })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="flat">Flat (₹)</option>
                      <option value="percentage">Percentage (%)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Value *</label>
                    <Input
                      type="number"
                      placeholder="100"
                      value={createFormData.value}
                      onChange={(e) => setCreateFormData({ ...createFormData, value: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Min Amount *</label>
                    <Input
                      type="number"
                      placeholder="500"
                      value={createFormData.minAmount}
                      onChange={(e) => setCreateFormData({ ...createFormData, minAmount: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Max Discount (Optional)</label>
                    <Input
                      type="number"
                      placeholder="1000"
                      value={createFormData.maxDiscount}
                      onChange={(e) => setCreateFormData({ ...createFormData, maxDiscount: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Max Uses *</label>
                    <Input
                      type="number"
                      placeholder="500"
                      value={createFormData.maxUses}
                      onChange={(e) => setCreateFormData({ ...createFormData, maxUses: e.target.value })}
                      className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Description *</label>
                  <textarea
                    placeholder="New Year Special - ₹100 off..."
                    value={createFormData.description}
                    onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Expires At *</label>
                  <Input
                    type="datetime-local"
                    value={createFormData.expiresAt}
                    onChange={(e) => setCreateFormData({ ...createFormData, expiresAt: e.target.value })}
                    className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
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
                  onClick={handleCreateCoupon}
                  disabled={creating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {creating ? "Creating..." : "Create Coupon"}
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
              placeholder="Search by coupon code or description..."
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
          <span className="text-gray-400">Loading coupons...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredCoupons.length === 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">
              {searchQuery ? "No coupons found matching your search" : "No coupons available"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Coupons Table */}
      {!loading && filteredCoupons.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Code</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Type</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Value</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Min Amount</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Used</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Expires</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Status</th>
                <th className="text-left py-4 px-4 text-gray-300 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.code} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-mono">{coupon.code}</span>
                      <button
                        onClick={() => copyCouponCode(coupon.code)}
                        className="p-1 hover:bg-gray-700 rounded"
                      >
                        <Copy className="w-4 h-4 text-gray-400 hover:text-gray-200" />
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge className={coupon.type === "flat" ? "bg-green-500/20 text-green-300" : "bg-blue-500/20 text-blue-300"}>
                      {coupon.type === "flat" ? "Flat" : "Percentage"}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-white font-semibold">
                      {coupon.type === "flat" ? `₹${coupon.value}` : `${coupon.value}%`}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-gray-300">₹{coupon.minAmount}</td>
                  <td className="py-4 px-4">
                    <span className="text-gray-300">{coupon.usedCount} / {coupon.maxUses}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-gray-300">{new Date(coupon.expiresAt).toLocaleDateString()}</span>
                  </td>
                  <td className="py-4 px-4">
                    <Badge className={isExpired(coupon.expiresAt) ? "bg-red-500/20 text-red-300" : "bg-green-500/20 text-green-300"}>
                      {isExpired(coupon.expiresAt) ? "Expired" : "Active"}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openUpdateDialog(coupon)}
                        className="p-2 hover:bg-gray-700 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4 text-blue-400" />
                      </button>
                      <button
                        onClick={() => {
                          setCouponToDelete(coupon);
                          setDeleteConfirmOpen(true);
                        }}
                        className="p-2 hover:bg-gray-700 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Results Summary */}
      {!loading && coupons.length > 0 && (
        <div className="text-center text-gray-400 text-sm">
          Showing {filteredCoupons.length} of {coupons.length} coupons
        </div>
      )}

      {/* Update Coupon Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="bg-gray-900 border-gray-800 sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-white">Update Coupon</DialogTitle>
            <DialogDescription className="text-gray-400">
              Update coupon {couponToUpdate?.code}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Value *</label>
              <Input
                type="number"
                placeholder="100"
                value={updateFormData.value}
                onChange={(e) => setUpdateFormData({ ...updateFormData, value: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Max Uses *</label>
              <Input
                type="number"
                placeholder="500"
                value={updateFormData.maxUses}
                onChange={(e) => setUpdateFormData({ ...updateFormData, maxUses: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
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
              onClick={handleUpdateCoupon}
              disabled={updating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {updating ? "Updating..." : "Update Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent className="bg-gray-900 border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Coupon</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete coupon <span className="font-semibold text-white">"{couponToDelete?.code}"</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCoupon} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Coupon"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
