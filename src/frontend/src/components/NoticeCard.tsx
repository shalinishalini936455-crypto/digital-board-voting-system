import { Calendar, Tag, User } from "lucide-react";
import { motion } from "motion/react";
import type { Notice } from "../backend";
import { Category } from "../backend";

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

interface NoticeCardProps {
  notice: Notice;
  index?: number;
}

export default function NoticeCard({ notice, index = 0 }: NoticeCardProps) {
  const formattedDate = new Date(
    Number(notice.createdAt) / 1e6,
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
      className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col h-full"
      style={{ minHeight: 260 }}
    >
      {/* Image */}
      {notice.imageUrl && (
        <div className="relative h-40 overflow-hidden">
          <img
            src={notice.imageUrl}
            alt={notice.title}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, transparent 50%, oklch(0.13 0.035 255 / 80%) 100%)",
            }}
          />
        </div>
      )}

      <div className="flex flex-col flex-1 p-5">
        {/* Top row: category + date */}
        <div className="flex items-center justify-between mb-3">
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${CATEGORY_CSS[notice.category]}`}
          >
            <Tag size={10} />
            {CATEGORY_LABELS[notice.category]}
          </span>
          <span
            className="flex items-center gap-1 text-xs"
            style={{ color: "oklch(0.61 0.055 255)" }}
          >
            <Calendar size={11} />
            {formattedDate}
          </span>
        </div>

        {/* Title */}
        <h3
          className="font-bold text-base leading-tight mb-2 line-clamp-2"
          style={{ color: "oklch(0.95 0.022 255)" }}
        >
          {notice.title}
        </h3>

        {/* Description */}
        <p
          className="text-sm leading-relaxed flex-1 line-clamp-3"
          style={{ color: "oklch(0.74 0.04 255)" }}
        >
          {notice.description}
        </p>

        {/* Footer: author */}
        <div
          className="flex items-center gap-2 mt-4 pt-3"
          style={{ borderTop: "1px solid oklch(0.95 0.022 255 / 8%)" }}
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{
              background: "oklch(0.82 0.135 200 / 20%)",
              color: "oklch(0.82 0.135 200)",
            }}
          >
            {notice.authorName.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs" style={{ color: "oklch(0.61 0.055 255)" }}>
            <span
              className="text-xs mr-1"
              style={{ color: "oklch(0.74 0.04 255)" }}
            >
              Posted by:
            </span>
            {notice.authorName}
          </span>
          {!notice.isActive && (
            <span
              className="ml-auto text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "oklch(0.61 0.055 255 / 15%)",
                color: "oklch(0.61 0.055 255)",
              }}
            >
              Draft
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
