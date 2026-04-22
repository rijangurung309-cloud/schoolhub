import {
  Navigate,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AICommentsPage from "./pages/AICommentsPage";
import AttendancePage from "./pages/AttendancePage";
import ChildAttendancePage from "./pages/ChildAttendancePage";
import ChildRecordsPage from "./pages/ChildRecordsPage";
import LoginPage from "./pages/LoginPage";
import MarksPage from "./pages/MarksPage";
import StudentDetailPage from "./pages/StudentDetailPage";
import StudentsPage from "./pages/StudentsPage";
import { SchoolRole } from "./types";

// ── Lazy-loaded pages (already built) ────────────────────────────────────────
import DashboardPage from "./pages/DashboardPage";
import MyAttendancePage from "./pages/MyAttendancePage";
import MyRecordsPage from "./pages/MyRecordsPage";
import ProfilePage from "./pages/ProfilePage";
import ReportsPage from "./pages/ReportsPage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <div className="rounded-xl border border-border bg-card p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-muted mx-auto flex items-center justify-center">
            <span className="text-2xl">🚧</span>
          </div>
          <h2 className="text-xl font-display font-semibold text-foreground">
            {title}
          </h2>
          <p className="text-muted-foreground text-sm">
            This page is being built. Check back soon.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Routes ────────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute();

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  component: () => (
    <ProtectedRoute>
      <Layout />
    </ProtectedRoute>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: () => <Navigate to="/dashboard" />,
});

// Admin + Teacher routes
const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/dashboard",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <DashboardPage />
    </ProtectedRoute>
  ),
});

const studentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/students",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <StudentsPage />
    </ProtectedRoute>
  ),
});

const studentDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/students/$studentId",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <StudentDetailPage />
    </ProtectedRoute>
  ),
});

const marksRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/marks",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <MarksPage />
    </ProtectedRoute>
  ),
});

const attendanceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/attendance",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <AttendancePage />
    </ProtectedRoute>
  ),
});

const aiCommentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/ai-comments",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <AICommentsPage />
    </ProtectedRoute>
  ),
});

const reportsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/reports",
  component: () => (
    <ProtectedRoute
      allowedRoles={[
        SchoolRole.admin as "admin",
        SchoolRole.teacher as "teacher",
      ]}
    >
      <ReportsPage />
    </ProtectedRoute>
  ),
});

// Student routes
const myRecordsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/my-records",
  component: () => (
    <ProtectedRoute allowedRoles={[SchoolRole.student as "student"]}>
      <MyRecordsPage />
    </ProtectedRoute>
  ),
});

const myAttendanceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/my-attendance",
  component: () => (
    <ProtectedRoute allowedRoles={[SchoolRole.student as "student"]}>
      <MyAttendancePage />
    </ProtectedRoute>
  ),
});

const myPerformanceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/my-performance",
  component: () => (
    <ProtectedRoute allowedRoles={[SchoolRole.student as "student"]}>
      <PlaceholderPage title="My Performance" />
    </ProtectedRoute>
  ),
});

// Parent routes
const childRecordsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/child-records",
  component: () => (
    <ProtectedRoute allowedRoles={[SchoolRole.parent as "parent"]}>
      <ChildRecordsPage />
    </ProtectedRoute>
  ),
});

const childAttendanceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/child-attendance",
  component: () => (
    <ProtectedRoute allowedRoles={[SchoolRole.parent as "parent"]}>
      <ChildAttendancePage />
    </ProtectedRoute>
  ),
});

// Shared
const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/profile",
  component: ProfilePage,
});

// ── Router ────────────────────────────────────────────────────────────────────
const routeTree = rootRoute.addChildren([
  loginRoute,
  appRoute.addChildren([
    indexRoute,
    dashboardRoute,
    studentsRoute,
    studentDetailRoute,
    marksRoute,
    attendanceRoute,
    aiCommentsRoute,
    reportsRoute,
    myRecordsRoute,
    myAttendanceRoute,
    myPerformanceRoute,
    childRecordsRoute,
    childAttendanceRoute,
    profileRoute,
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
