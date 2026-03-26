import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileStack, FileText, Tag, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { Category } from "../../backend";
import NoticeCard from "../../components/NoticeCard";
import { useAllNotices, useDashboardStats } from "../../hooks/useQueries";

const CATEGORY_LABELS: Record<Category, string> = {
  [Category.exam]: "Exam",
  [Category.event]: "Event",
  [Category.urgent]: "Urgent",
  [Category.general]: "General",
};

const KPI_CONFIG = [
  {
    key: "total",
    label: "Total Notices",
    icon: FileText,
    css: "kpi-cyan",
    color: "oklch(0.82 0.135 200)",
  },
  {
    key: "active",
    label: "Active Notices",
    icon: BookOpen,
    css: "kpi-teal",
    color: "oklch(0.82 0.12 186)",
  },
  {
    key: "categories",
    label: "Categories",
    icon: Tag,
    css: "kpi-blue",
    color: "oklch(0.63 0.21 258)",
  },
  {
    key: "drafts",
    label: "Drafts",
    icon: FileStack,
    css: "kpi-purple",
    color: "oklch(0.62 0.25 306)",
  },
];

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: notices, isLoading: noticesLoading } = useAllNotices();

  const totalNotices = stats ? Number(stats.totalNotices) : 0;
  const activeNotices = stats ? Number(stats.activeNotices) : 0;
  const categoryCount = stats ? stats.noticesByCategory.length : 4;
  const draftCount = totalNotices - activeNotices;

  const kpiValues = [totalNotices, activeNotices, categoryCount, draftCount];

  const recentNotices = notices
    ? [...notices].sort((a, b) => Number(b.createdAt - a.createdAt)).slice(0, 9)
    : [];

  return (
    <div>
      {/* Page title */}
      <div className="mb-8">
        <motion.h1
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-foreground mb-1"
        >
          Dashboard
        </motion.h1>
        <p className="text-sm text-muted-foreground">
          Overview of your notice board system
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {KPI_CONFIG.map((kpi, i) => (
          <motion.div
            key={kpi.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`glass-card rounded-2xl p-5 relative overflow-hidden ${kpi.css}`}
            data-ocid={`kpi.${kpi.key}.card`}
          >
            <div
              className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: `${kpi.color.replace(")", " / 15%)")}`,
                border: `1px solid ${kpi.color.replace(")", " / 25%)")}`,
              }}
            >
              <kpi.icon size={14} style={{ color: kpi.color }} />
            </div>
            <p
              className="text-xs font-medium mb-2"
              style={{ color: "oklch(0.74 0.04 255)" }}
            >
              {kpi.label}
            </p>
            {statsLoading ? (
              <Skeleton
                className="h-8 w-16"
                style={{ background: "oklch(0.95 0.022 255 / 10%)" }}
              />
            ) : (
              <p className="text-3xl font-bold" style={{ color: kpi.color }}>
                {kpiValues[i]}
              </p>
            )}
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={10} style={{ color: kpi.color }} />
              <span
                className="text-xs"
                style={{ color: "oklch(0.61 0.055 255)" }}
              >
                Live data
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Category Breakdown */}
      {stats && stats.noticesByCategory.length > 0 && (
        <div className="glass-card rounded-2xl p-5 mb-8">
          <h2 className="text-base font-semibold text-foreground mb-4">
            Notices by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.noticesByCategory.map(([cat, count]) => (
              <div
                key={cat}
                className="rounded-xl p-4 text-center"
                style={{
                  background: "oklch(0.95 0.022 255 / 5%)",
                  border: "1px solid oklch(0.95 0.022 255 / 8%)",
                }}
              >
                <p className="text-2xl font-bold text-foreground">
                  {Number(count)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {CATEGORY_LABELS[cat] || cat}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Notices */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-foreground">Recent Notices</h2>
        </div>

        <Tabs defaultValue="all" data-ocid="notices.filter.tab">
          <TabsList
            className="mb-5 rounded-xl"
            style={{
              background: "oklch(0.95 0.022 255 / 6%)",
              border: "1px solid oklch(0.95 0.022 255 / 10%)",
            }}
          >
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value={Category.exam}>Exam</TabsTrigger>
            <TabsTrigger value={Category.event}>Event</TabsTrigger>
            <TabsTrigger value={Category.urgent}>Urgent</TabsTrigger>
            <TabsTrigger value={Category.general}>General</TabsTrigger>
          </TabsList>

          {[
            "all",
            Category.exam,
            Category.event,
            Category.urgent,
            Category.general,
          ].map((tab) => (
            <TabsContent key={tab} value={tab}>
              {noticesLoading ? (
                <div
                  data-ocid="notices.loading_state"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton
                      key={i}
                      className="h-48 rounded-2xl"
                      style={{ background: "oklch(0.95 0.022 255 / 8%)" }}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(tab === "all"
                    ? recentNotices
                    : recentNotices.filter((n) => n.category === tab)
                  ).map((notice, i) => (
                    <NoticeCard
                      key={notice.id.toString()}
                      notice={notice}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
