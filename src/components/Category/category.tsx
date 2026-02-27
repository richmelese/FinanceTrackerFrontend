import { useState, useEffect } from "react";
import { Pencil, Trash2, Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categoryApi, Category } from "@/services/categoryApi";
import { transactionApi } from "@/services/transactionApi"; // your existing transaction API
import Tesseract from "tesseract.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface GetCategoriesResponse {
  success: boolean;
  message: string;
  data: {
    categories: Category[];
    pagination: {
      totalItems: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    };
  };
}

export function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  // OCR & transaction modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);

  useEffect(() => {
    fetchCategories(page);
  }, [page]);

  const fetchCategories = async (pageNum: number) => {
    setLoading(true);
    setError(null);
    try {
      const res: GetCategoriesResponse = await categoryApi.getAll();
      if (res.success) {
        const allCategories = res.data.categories;
        const pagination = res.data.pagination;
        setTotalPages(pagination.totalPages);
        const start = (pageNum - 1) * limit;
        const end = start + limit;
        setCategories(allCategories.slice(start, end));
      } else {
        setCategories([]);
        setError(res.message || "Failed to fetch categories");
      }
    } catch (err) {
      console.error(err);
      setCategories([]);
      setError("An error occurred while fetching categories");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!nameInput.trim()) {
      setError("Category name cannot be empty");
      return;
    }

    try {
      if (editCategory) {
        const res = await categoryApi.update(editCategory.id, { name: nameInput });
        if (!res.success) throw new Error(res.message || "Update failed");
      } else {
        const res = await categoryApi.create({ name: nameInput });
        if (!res.success) throw new Error(res.message || "Creation failed");
      }

      setDialogOpen(false);
      setEditCategory(null);
      setNameInput("");
      fetchCategories(page);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await categoryApi.delete(id);
      if (!res.success) throw new Error(res.message || "Delete failed");

      setDeleteId(null);
      if (categories.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchCategories(page);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while deleting");
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  // ---------------- OCR & transaction logic ----------------
  const extractTransactionData = async (file: File, categoryId: number) => {
  const { data: { text } } = await Tesseract.recognize(file, "eng", { logger: m => console.log(m) });

  // ----------------- Extract amount -----------------
  // Look specifically for debited/credited amounts: "ETB 1,000.00"
  const amountMatch = text.match(/ETB\s?([\d,]+\.\d{2})/i);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, "")) : 0;

  // ----------------- Extract date -----------------
  // Look for formats like 31-Aug-2025
  const dateMatch = text.match(/(\d{1,2}-[A-Za-z]{3}-\d{4})/);
  const date = dateMatch ? new Date(dateMatch[1]).toISOString().split("T")[0] : new Date().toISOString().split("T")[0];

  // ----------------- Extract description -----------------
  // Grab the portion around "debited from ... with transaction ID"
 // -------- Extract clean description --------
// const descMatch = text.match(
//   /ETB\s?[\d,]+\.\d{2}\s+debited from[\s\S]*?transaction ID:\s*\w+/i
// );

// let description = descMatch
//   ? descMatch[0]
//       .replace(/\s+/g, " ") // remove weird line breaks
//       .trim()
//   : "";
const description = /debited/i.test(text) ? "debited" : "credited";
// limit to 255 chars
if (description.length > 255) {
  description = description.slice(0, 255);
}
  // ----------------- Determine type -----------------
  const type: "income" | "expense" = /debited/i.test(description) ? "expense" : "income";

  return { amount, date, type, description, categoryId };
};

  const handleUploadReceipt = async (file: File, categoryId: number) => {
    const extracted = await extractTransactionData(file, categoryId);
    setPreviewData(extracted);
    setPreviewOpen(true);
  };

  const handleConfirmTransaction = async () => {
    if (!previewData) return;

    try {
      const res = await transactionApi.create(previewData);
      if (res.success) alert("Transaction created successfully!");
      else alert("Failed: " + res.message);
    } catch (err) {
      console.error(err);
      alert("Error creating transaction");
    } finally {
      setPreviewOpen(false);
      setPreviewData(null);
    }
  };
  // ----------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Categories</h2>
          <h2 className="text-2xl font-bold">you can upload your Recipient </h2>
          <p className="text-sm text-muted-foreground">{categories.length} categories on this page</p>
        </div>
        <Button
          onClick={() => {
            setEditCategory(null);
            setNameInput("");
            setDialogOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {/* Search */}
      <div className="relative w-64">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Error */}
      {error && <div className="p-3 bg-red-100 text-red-800 rounded">{error}</div>}

      {/* Category List */}
      {loading ? (
        <p>Loading...</p>
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground bg-card border rounded-xl">
          No categories found
        </div>
      ) : (
        <div className="space-y-2">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col gap-2 p-4 bg-card border rounded-xl shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{cat.name}</span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditCategory(cat);
                      setNameInput(cat.name);
                      setDialogOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteId(cat.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Upload Receipt */}
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleUploadReceipt(e.target.files[0], cat.id)}
                />
                <span className="text-sm text-muted-foreground">
                  Upload receipt & create transaction
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-4 py-4">
        <Button onClick={() => page > 1 && setPage(page - 1)} disabled={page <= 1} variant="outline">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span>
          Page {page} of {totalPages}
        </span>
        <Button onClick={() => page < totalPages && setPage(page + 1)} disabled={page >= totalPages} variant="outline">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editCategory ? "Edit Category" : "Add Category"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              placeholder="Category name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>{editCategory ? "Update" : "Add"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={() => setPreviewOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Transaction</DialogTitle>
          </DialogHeader>
          {previewData && (
            <div className="space-y-2 mt-2">
              <p><strong>Amount:</strong> {previewData.amount}</p>
              <p><strong>Date:</strong> {previewData.date}</p>
              <p><strong>Type:</strong> {previewData.type}</p>
              <p><strong>Description:</strong> {previewData.description}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>Cancel</Button>
            <Button onClick={handleConfirmTransaction}>Create Transaction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}