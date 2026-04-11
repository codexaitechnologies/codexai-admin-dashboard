import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ConfirmEmail } from "./pages/ConfirmEmail";
import { DashboardLayout } from "./components/DashboardLayout";
import { Overview } from "./pages/Overview";
import { Students } from "./pages/Students";
import { Courses } from "./pages/Courses";
import { CourseDetail } from "./pages/CourseDetail";
import { EditCourse } from "./pages/EditCourse";
import { Curriculum } from "./pages/Curriculum";
import { Payments } from "./pages/Payments";
import { Revenue } from "./pages/Revenue";
import { Brochures } from "./pages/Brochures";
import { LegalDocuments } from "./pages/LegalDocuments";
import { SupportQueries } from "./pages/SupportQueries";
import { Coupons } from "./pages/Coupons";
import { EMIManagement } from "./pages/EMIManagement";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/confirm-email",
    Component: ConfirmEmail,
  },
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Overview },
      { path: "students", Component: Students },
      { path: "courses", Component: Courses },
      { path: "courses/:courseId", Component: CourseDetail },
      { path: "courses/:courseId/edit", Component: EditCourse },
      { path: "brochures", Component: Brochures },
      { path: "legal-documents", Component: LegalDocuments },
      { path: "support-queries", Component: SupportQueries },
      { path: "coupons", Component: Coupons },
      { path: "curriculum", Component: Curriculum },
      { path: "payments", Component: Payments },
      { path: "emi", Component: EMIManagement },
      { path: "revenue", Component: Revenue },
    ],
  },
]);
