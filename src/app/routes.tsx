import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { DashboardLayout } from "./components/DashboardLayout";
import { Overview } from "./pages/Overview";
import { Students } from "./pages/Students";
import { Courses } from "./pages/Courses";
import { Curriculum } from "./pages/Curriculum";
import { Payments } from "./pages/Payments";
import { Revenue } from "./pages/Revenue";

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
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Overview },
      { path: "students", Component: Students },
      { path: "courses", Component: Courses },
      { path: "curriculum", Component: Curriculum },
      { path: "payments", Component: Payments },
      { path: "revenue", Component: Revenue },
    ],
  },
]);
