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
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Edit, Loader2, Plus, Search, Tag, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Category } from "../../backend";
import type { Notice } from "../../backend";
import { useAllNotices, useDeleteNotice } from "../../hooks/useQueries";

const CATEGORY_LABELS: Record<Category, string> = {
  [Category.exam]: "Exam",
  [Category.event]: "Event",
  [Category.urgent]: "Urgent",
  [Category.general]: "General",
};

const CATEGORY_CSS: Record<Category, string> = {
  [Category.exam]: "category-exam",
  [Category.event]: "category-event",
  [Category.urgent]: "category-urgent",
  [Category.general]: "category-general",
};

export default function AdminNotices() {
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);
  const { data: notices, isLoading } = useAllNotices();
  const deleteNotice = useDeleteNotice();

  const filtered = (notices || []).filter((n) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.authorName.toLowerCase().includes(q)
    );
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNotice.mutateAsync(deleteTarget.id);
      toast.success("Notice deleted successfully");
    } catch {
      toast.error("Failed to delete notice");
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold text-foreground mb-1"
          >
            Manage Notices
          </motion.h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, and delete notices
          </p>
        </div>
        <Link to="/admin/notices/add">
          <Button
            data-ocid="notices.add.primary_button"
            className="flex items-center gap-2"
            style={{
              background: "oklch(0.82 0.135 200)",
              color: "oklch(0.12 0.04 255)",
            }}
          >
            <Plus size={16} />
            Add Notice
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div
        className="relative mb-6 flex items-center"
        style={{
          background: "oklch(0.95 0.022 255 / 7%)",
          border: "1px solid oklch(0.95 0.022 255 / 12%)",
          borderRadius: "0.75rem",
          maxWidth: 400,
        }}
      >
        <Search size={15} className="absolute left-3 text-muted-foreground" />
        <input
          data-ocid="notices.search_input"
          type="text"
          placeholder="Search notices…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent pl-9 pr-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground text-foreground"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div
          data-ocid="notices.loading_state"
          className="flex items-center justify-center py-16"
        >
          <Loader2
            size={28}
            className="animate-spin"
            style={{ color: "oklch(0.82 0.135 200)" }}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="notices.empty_state"
          className="glass-card rounded-2xl py-16 text-center"
        >
          <div className="text-4xl mb-3">📋</div>
          <p className="text-foreground font-semibold mb-1">No notices yet</p>
          <p className="text-sm text-muted-foreground">
            Add your first notice to get started.
          </p>
        </div>
      ) : (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ border: "1px solid oklch(0.95 0.022 255 / 10%)" }}
        >
          <div
            className="grid grid-cols-[1fr_auto_auto_auto] gap-0 text-xs font-semibold uppercase tracking-wider px-5 py-3"
            style={{
              background: "oklch(0.95 0.022 255 / 6%)",
              color: "oklch(0.61 0.055 255)",
              borderBottom: "1px solid oklch(0.95 0.022 255 / 8%)",
            }}
          >
            <span>Notice</span>
            <span className="w-24 text-center">Category</span>
            <span className="w-20 text-center">Status</span>
            <span className="w-24 text-center">Actions</span>
          </div>
          {filtered.map((notice, i) => (
            <motion.div
              key={notice.id.toString()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              data-ocid={`notices.item.${i + 1}`}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-0 items-center px-5 py-4 transition-colors hover:bg-white/[0.02]"
              style={{
                borderBottom:
                  i < filtered.length - 1
                    ? "1px solid oklch(0.95 0.022 255 / 6%)"
                    : "none",
              }}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate mb-0.5">
                  {notice.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {notice.authorName} ·{" "}
                  {new Date(
                    Number(notice.createdAt) / 1e6,
                  ).toLocaleDateString()}
                </p>
              </div>
              <div className="w-24 flex justify-center">
                <span
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_CSS[notice.category]}`}
                >
                  <Tag size={9} />
                  {CATEGORY_LABELS[notice.category]}
                </span>
              </div>
              <div className="w-20 flex justify-center">
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={
                    notice.isActive
                      ? {
                          background: "oklch(0.82 0.12 186 / 15%)",
                          color: "oklch(0.82 0.12 186)",
                        }
                      : {
                          background: "oklch(0.61 0.055 255 / 15%)",
                          color: "oklch(0.61 0.055 255)",
                        }
                  }
                >
                  {notice.isActive ? "Active" : "Draft"}
                </span>
              </div>
              <div className="w-24 flex justify-center items-center gap-1">
                <Link
                  to="/admin/notices/edit/$id"
                  params={{ id: notice.id.toString() }}
                >
                  <button
                    type="button"
                    data-ocid={`notices.edit_button.${i + 1}`}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                    title="Edit"
                  >
                    <Edit
                      size={14}
                      className="text-muted-foreground hover:text-foreground"
                    />
                  </button>
                </Link>
                <button
                  type="button"
                  data-ocid={`notices.delete_button.${i + 1}`}
                  onClick={() => setDeleteTarget(notice)}
                  className="p-1.5 rounded-lg hover:bg-destructive/20 transition-colors"
                  title="Delete"
                >
                  <Trash2
                    size={14}
                    className="text-muted-foreground hover:text-destructive"
                  />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent
          data-ocid="notices.delete.dialog"
          style={{
            background: "oklch(0.16 0.04 255)",
            border: "1px solid oklch(0.95 0.022 255 / 14%)",
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Notice
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete &ldquo;{deleteTarget?.title}
              &rdquo;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="notices.delete.cancel_button"
              className="border-border"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="notices.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/80"
            >
              {deleteNotice.isPending ? (
                <Loader2 size={14} className="animate-spin mr-1" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
