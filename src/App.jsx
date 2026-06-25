import React from "react";
import { StoreProvider, useStore } from "./context/store.jsx";
import { ToastHost } from "./components/ui.jsx";
import { Landing } from "./pages/Landing.jsx";
import { Login } from "./pages/Login.jsx";
import {
  StudentHome, StudentWork, StudentPass, StudentSchedule, StudentProfile, StudentNotifications, StudentLessons,
} from "./pages/Student.jsx";
import { AdminOverview } from "./pages/AdminOverview.jsx";
import { AdminAttendance } from "./pages/AdminAttendance.jsx";
import { AdminGroups } from "./pages/AdminGroups.jsx";
import { AdminStudents } from "./pages/AdminStudents.jsx";
import { AdminPublish } from "./pages/AdminPublish.jsx";
import { AdminLibrary } from "./pages/AdminLibrary.jsx";
import { AdminAnnounce } from "./pages/AdminAnnounce.jsx";
import { AdminSubscriptions } from "./pages/AdminSubscriptions.jsx";
import { AdminReceipts } from "./pages/AdminReceipts.jsx";
import { AdminAbsence } from "./pages/AdminAbsence.jsx";
import { AdminNotify } from "./pages/AdminNotify.jsx";
import { AdminReports } from "./pages/AdminReports.jsx";
import { TeacherContent } from "./pages/TeacherContent.jsx";
import { TeacherGrades } from "./pages/TeacherGrades.jsx";
import { ParentHome, ParentAttendance, ParentSubscription, ParentContent, ParentReports } from "./pages/Parent.jsx";

const STUDENT_ROUTES = {
  "s-home": StudentHome, "s-work": StudentWork, "s-pass": StudentPass,
  "s-schedule": StudentSchedule, "s-profile": StudentProfile,
  "s-notifications": StudentNotifications, "s-lessons": StudentLessons,
};
const ADMIN_ROUTES = {
  "a-overview": AdminOverview, "a-attendance": AdminAttendance, "a-absence": AdminAbsence,
  "a-groups": AdminGroups, "a-students": AdminStudents, "a-subscriptions": AdminSubscriptions,
  "a-receipts": AdminReceipts, "a-notify": AdminNotify, "a-reports": AdminReports,
  "a-publish": AdminPublish, "a-library": AdminLibrary, "a-announce": AdminAnnounce,
};
const TEACHER_ROUTES = {
  "t-content": TeacherContent, "t-grades": TeacherGrades,
};
const PARENT_ROUTES = {
  "p-home": ParentHome, "p-attendance": ParentAttendance, "p-subscription": ParentSubscription,
  "p-content": ParentContent, "p-reports": ParentReports,
};

function Router() {
  const { route, session, go } = useStore();
  const name = route.name;

  if (name === "landing") return <Landing />;
  if (name === "login") return <Login />;

  if (name in STUDENT_ROUTES) {
    if (session?.role !== "student") { go("login"); return null; }
    const Page = STUDENT_ROUTES[name]; return <Page />;
  }
  if (name in ADMIN_ROUTES) {
    // teacher may also use the shared publish screen
    if (session?.role === "admin" || (session?.role === "teacher" && name === "a-publish")) {
      const Page = ADMIN_ROUTES[name]; return <Page />;
    }
    go("login"); return null;
  }
  if (name in TEACHER_ROUTES) {
    if (session?.role !== "teacher") { go("login"); return null; }
    const Page = TEACHER_ROUTES[name]; return <Page />;
  }
  if (name in PARENT_ROUTES) {
    if (session?.role !== "parent") { go("login"); return null; }
    const Page = PARENT_ROUTES[name]; return <Page />;
  }
  return <Landing />;
}

export default function App() {
  return (
    <StoreProvider>
      <ToastHost>
        <Router />
      </ToastHost>
    </StoreProvider>
  );
}
