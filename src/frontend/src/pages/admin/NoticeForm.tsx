import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { HttpAgent } from "@icp-sdk/core/agent";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Category } from "../../backend";
import type { NoticeInput } from "../../backend";
import { loadConfig } from "../../config";
import {
  useCreateNotice,
  useNotice,
  useUpdateNotice,
} from "../../hooks/useQueries";
import { StorageClient } from "../../utils/StorageClient";

interface NoticeFormProps {
  mode: "add" | "edit";
}

export default function NoticeForm({ mode }: NoticeFormProps) {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { id?: string };
  const noticeId = params.id ? BigInt(params.id) : null;
  const { data: existingNotice, isLoading: noticeLoading } = useNotice(
    mode === "edit" ? noticeId : null,
  );

  const createNotice = useCreateNotice();
  const updateNotice = useUpdateNotice();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>(Category.general);
  const [authorName, setAuthorName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (existingNotice) {
      setTitle(existingNotice.title);
      setDescription(existingNotice.description);
      setCategory(existingNotice.category);
      setAuthorName(existingNotice.authorName);
      setImageUrl(existingNotice.imageUrl ?? "");
      if (existingNotice.imageUrl) setImagePreview(existingNotice.imageUrl);
    }
  }, [existingNotice]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    try {
      setIsUploading(true);
      setUploadProgress(0);
      const config = await loadConfig();
      const agent = new HttpAgent({ host: config.backend_host });
      if (config.backend_host?.includes("localhost")) {
        await agent.fetchRootKey().catch(() => {});
      }
      const storageClient = new StorageClient(
        config.bucket_name,
        config.storage_gateway_url,
        config.backend_canister_id,
        config.project_id,
        agent,
      );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { hash } = await storageClient.putFile(bytes, (pct) =>
        setUploadProgress(pct),
      );
      const url = await storageClient.getDirectURL(hash);
      setImageUrl(url);
      toast.success("Image uploaded successfully");
    } catch {
      toast.error("Image upload failed");
      setImagePreview(null);
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !authorName.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const input: NoticeInput = {
      title: title.trim(),
      description: description.trim(),
      category,
      authorName: authorName.trim(),
      imageUrl: imageUrl.trim() || undefined,
    };

    try {
      if (mode === "add") {
        await createNotice.mutateAsync(input);
        toast.success("Notice created successfully!");
      } else if (noticeId !== null) {
        await updateNotice.mutateAsync({ id: noticeId, input });
        toast.success("Notice updated successfully!");
      }
      navigate({ to: "/admin/notices" });
    } catch {
      toast.error(
        mode === "add"
          ? "Failed to create notice."
          : "Failed to update notice.",
      );
    }
  };

  const isPending = createNotice.isPending || updateNotice.isPending;

  if (mode === "edit" && noticeLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2
          size={28}
          className="animate-spin"
          style={{ color: "oklch(0.82 0.135 200)" }}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate({ to: "/admin/notices" })}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft size={14} />
          Back to Notices
        </button>
        <motion.h1
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-foreground mb-1"
        >
          {mode === "add" ? "Add Notice" : "Edit Notice"}
        </motion.h1>
        <p className="text-sm text-muted-foreground">
          {mode === "add"
            ? "Create a new notice for the board"
            : "Update notice details"}
        </p>
      </div>

      <div className="max-w-2xl">
        <form
          onSubmit={handleSubmit}
          data-ocid="notice.form.panel"
          className="glass-card rounded-2xl p-6 space-y-5"
        >
          {/* Title */}
          <div className="space-y-1.5">
            <Label
              htmlFor="title"
              className="text-sm font-medium text-foreground"
            >
              Title *
            </Label>
            <Input
              id="title"
              data-ocid="notice.title.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Notice title"
              className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label
              htmlFor="desc"
              className="text-sm font-medium text-foreground"
            >
              Description *
            </Label>
            <Textarea
              id="desc"
              data-ocid="notice.description.textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Full notice content…"
              rows={5}
              className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary resize-none"
            />
          </div>

          {/* Category + Author row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-foreground">
                Category *
              </Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as Category)}
              >
                <SelectTrigger
                  data-ocid="notice.category.select"
                  className="bg-white/5 border-white/10 text-foreground"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.18 0.045 255)",
                    border: "1px solid oklch(0.95 0.022 255 / 12%)",
                  }}
                >
                  <SelectItem value={Category.exam}>Exam</SelectItem>
                  <SelectItem value={Category.event}>Event</SelectItem>
                  <SelectItem value={Category.urgent}>Urgent</SelectItem>
                  <SelectItem value={Category.general}>General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="author"
                className="text-sm font-medium text-foreground"
              >
                Author Name *
              </Label>
              <Input
                id="author"
                data-ocid="notice.author.input"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Academic Office"
                className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-foreground">
              Image (optional)
            </Label>
            <label
              htmlFor="file-upload-input"
              data-ocid="notice.image.dropzone"
              className="relative rounded-xl cursor-pointer transition-all duration-200 overflow-hidden block"
              style={{
                border: "2px dashed oklch(0.95 0.022 255 / 15%)",
                background: "oklch(0.95 0.022 255 / 4%)",
              }}
            >
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover"
                  />
                  <button
                    type="button"
                    data-ocid="notice.image.close_button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview(null);
                      setImageUrl("");
                    }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center bg-black/60 hover:bg-black/80 transition-colors"
                  >
                    <X size={14} className="text-white" />
                  </button>
                  {isUploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                      <Loader2
                        size={24}
                        className="animate-spin text-white mb-2"
                      />
                      <p className="text-white text-sm">
                        {uploadProgress ?? 0}%
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <Upload size={24} className="text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload image
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.61 0.055 255)" }}
                  >
                    PNG, JPG, WEBP up to 10MB
                  </p>
                </div>
              )}
            </label>
            <input
              ref={fileInputRef}
              id="file-upload-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
              data-ocid="notice.image.upload_button"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              data-ocid="notice.form.cancel_button"
              onClick={() => navigate({ to: "/admin/notices" })}
              className="flex-1 border-white/10 text-foreground hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="notice.form.submit_button"
              disabled={isPending || isUploading}
              className="flex-1"
              style={{
                background: "oklch(0.82 0.135 200)",
                color: "oklch(0.12 0.04 255)",
              }}
            >
              {isPending ? (
                <Loader2 size={16} className="animate-spin mr-2" />
              ) : null}
              {isPending
                ? "Saving…"
                : mode === "add"
                  ? "Create Notice"
                  : "Update Notice"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
