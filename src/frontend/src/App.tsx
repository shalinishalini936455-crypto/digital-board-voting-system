import { Toaster } from "@/components/ui/sonner";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { createRootRoute, createRoute } from "@tanstack/react-router";
import { Outlet } from "@tanstack/react-router";
import AdminLayout from "./components/AdminLayout";
import HomePage from "./pages/HomePage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminNotices from "./pages/admin/AdminNotices";
import NoticeForm from "./pages/admin/NoticeForm";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors theme="dark" />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/login",
  component: AdminLogin,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminLayout,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/",
  component: AdminDashboard,
});

const adminNoticesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/notices",
  component: AdminNotices,
});

const adminNoticesAddRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/notices/add",
  component: () => <NoticeForm mode="add" />,
});

const adminNoticesEditRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/notices/edit/$id",
  component: () => <NoticeForm mode="edit" />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  adminLoginRoute,
  adminLayoutRoute.addChildren([
    adminDashboardRoute,
    adminNoticesRoute,
    adminNoticesAddRoute,
    adminNoticesEditRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
