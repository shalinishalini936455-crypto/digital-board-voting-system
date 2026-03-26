import { Link } from "@tanstack/react-router";
import { Bell, ChevronRight, Loader2, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Category } from "../backend";
import type { Notice } from "../backend";
import NoticeCard from "../components/NoticeCard";
import { useAllNotices } from "../hooks/useQueries";

const TABS = [
  { label: "All", value: "all" as const },
  { label: "Exam", value: Category.exam },
  { label: "Event", value: Category.event },
  { label: "Urgent", value: Category.urgent },
  { label: "General", value: Category.general },
];

const SEED_NOTICES: Notice[] = [
  {
    id: BigInt(1),
    title: "Mid-Semester Examination Schedule 2026",
    description:
      "The mid-semester examinations for all departments are scheduled to begin on April 15th, 2026. Students must carry their admit cards and valid ID proofs. No electronic devices are permitted inside the examination hall.",
    category: Category.exam,
    authorName: "Academic Office",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 * 1)) * BigInt(1e6),
    imageUrl: "/assets/generated/notice-exam.dim_600x300.jpg",
  },
  {
    id: BigInt(2),
    title: "Annual Tech Fest 2026 — Call for Participation",
    description:
      "We are thrilled to announce the Annual Technology Festival 2026! Register your teams for hackathons, robotics competitions, coding contests, and more. Early bird registrations receive special prizes.",
    category: Category.event,
    authorName: "Student Council",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 * 2)) * BigInt(1e6),
    imageUrl: "/assets/generated/notice-event.dim_600x300.jpg",
  },
  {
    id: BigInt(3),
    title: "URGENT: Campus Network Maintenance — Service Disruption",
    description:
      "Critical network infrastructure maintenance will be performed on March 30th from 2 AM to 6 AM. All campus internet, intranet, and digital services will be unavailable during this window. Please plan accordingly.",
    category: Category.urgent,
    authorName: "IT Department",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 / 2)) * BigInt(1e6),
    imageUrl: "/assets/generated/notice-urgent.dim_600x300.jpg",
  },
  {
    id: BigInt(4),
    title: "Library Extended Hours During Exam Season",
    description:
      "The central library will remain open 24 hours during the examination period (April 10–30, 2026). Students can access study rooms, digital resources, and printing services round the clock.",
    category: Category.general,
    authorName: "Library Administration",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 * 3)) * BigInt(1e6),
  },
  {
    id: BigInt(5),
    title: "Scholarship Applications Open — Merit & Need-Based",
    description:
      "Applications for the 2026–27 academic scholarship program are now open. Both merit-based and need-based scholarships are available. Last date to apply is April 5th, 2026. Submit applications via the student portal.",
    category: Category.general,
    authorName: "Financial Aid Office",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 * 4)) * BigInt(1e6),
  },
  {
    id: BigInt(6),
    title: "Guest Lecture: Future of AI in Healthcare",
    description:
      "Dr. Sarah Chen from MIT Media Lab will deliver a guest lecture on the transformative role of Artificial Intelligence in modern healthcare diagnostics. Attendance is open to all students and faculty.",
    category: Category.event,
    authorName: "Department of CS",
    isActive: true,
    createdAt: BigInt(Math.floor(Date.now() - 86400000 * 5)) * BigInt(1e6),
  },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | Category>("all");
  const { data: backendNotices, isLoading } = useAllNotices();

  const notices =
    backendNotices && backendNotices.length > 0 ? backendNotices : SEED_NOTICES;

  const filtered = useMemo(() => {
    let list: Notice[] = notices.filter((n) => n.isActive);
    if (activeTab !== "all") {
      list = list.filter((n) => n.category === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q) ||
          n.authorName.toLowerCase().includes(q),
      );
    }
    return list.sort((a, b) => Number(b.createdAt - a.createdAt));
  }, [notices, activeTab, search]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header
        className="sticky top-0 z-20"
        style={{
          background: "oklch(0.13 0.035 255 / 85%)",
          borderBottom: "1px solid oklch(0.95 0.022 255 / 8%)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black"
              style={{
                background: "oklch(0.82 0.135 200 / 20%)",
                color: "oklch(0.82 0.135 200)",
              }}
            >
              D
            </div>
            <span
              className="font-bold text-sm tracking-widest hidden sm:block"
              style={{ color: "oklch(0.82 0.135 200)" }}
            >
              DNBS
            </span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div
              className="relative flex items-center"
              style={{
                background: "oklch(0.95 0.022 255 / 8%)",
                border: "1px solid oklch(0.95 0.022 255 / 12%)",
                borderRadius: "9999px",
              }}
            >
              <Search
                size={15}
                className="absolute left-4 text-muted-foreground"
              />
              <input
                data-ocid="search.search_input"
                type="text"
                placeholder="Search notices…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent pl-10 pr-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground text-foreground"
              />
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Bell size={18} className="text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>
            <Link
              to="/admin/login"
              data-ocid="nav.admin.link"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 text-muted-foreground hover:text-foreground hover:bg-white/5"
            >
              Admin
              <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.16 0.05 250 / 60%), transparent)",
        }}
      >
        <img
          src="/assets/generated/dnbs-hero.dim_1200x400.jpg"
          alt="Digital Notice Board"
          className="absolute inset-0 w-full h-full object-cover opacity-10"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1
              className="text-3xl sm:text-4xl font-bold mb-3"
              style={{ color: "oklch(0.95 0.022 255)" }}
            >
              Digital Notice Board
            </h1>
            <p
              className="text-sm sm:text-base"
              style={{ color: "oklch(0.74 0.04 255)" }}
            >
              Stay updated with the latest announcements, events, and important
              notices.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 pb-12">
        {/* Filter Tabs */}
        <div className="flex gap-1 mb-6 mt-2 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              data-ocid={`filter.${tab.value}.tab`}
              onClick={() => setActiveTab(tab.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.value
                  ? "text-foreground border-b-2"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
              style={
                activeTab === tab.value
                  ? {
                      borderBottomColor: "oklch(0.82 0.135 200)",
                      color: "oklch(0.82 0.135 200)",
                    }
                  : {}
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notices Grid */}
        {isLoading ? (
          <div
            data-ocid="notices.loading_state"
            className="flex items-center justify-center py-24"
          >
            <Loader2
              size={32}
              className="animate-spin"
              style={{ color: "oklch(0.82 0.135 200)" }}
            />
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="notices.empty_state"
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="text-5xl mb-4">📋</div>
            <p className="text-lg font-semibold text-foreground mb-1">
              No notices found
            </p>
            <p className="text-sm text-muted-foreground">
              Try changing the filter or search term.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((notice, i) => (
                <NoticeCard
                  key={notice.id.toString()}
                  notice={notice}
                  index={i}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer
        className="py-6 px-6 text-center mt-auto"
        style={{ borderTop: "1px solid oklch(0.95 0.022 255 / 6%)" }}
      >
        <div
          className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-3 rounded-2xl text-xs"
          style={{
            background: "oklch(0.95 0.022 255 / 5%)",
            border: "1px solid oklch(0.95 0.022 255 / 8%)",
            color: "oklch(0.61 0.055 255)",
          }}
        >
          <span>Digital Notice Board System</span>
          <span style={{ color: "oklch(0.95 0.022 255 / 20%)" }}>·</span>
          <span className="hover:text-foreground transition-colors cursor-default">
            Terms
          </span>
          <span className="hover:text-foreground transition-colors cursor-default">
            Privacy
          </span>
          <span className="hover:text-foreground transition-colors cursor-default">
            Contact
          </span>
          <span style={{ color: "oklch(0.95 0.022 255 / 20%)" }}>·</span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="hover:text-foreground transition-colors"
          >
            Built with ❤ using caffeine.ai
          </a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
