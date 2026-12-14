import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import PrivateRoute from "./PrivateRoute";
import Home from "../pages/Home";
import AllIssues from "../pages/AllIssues";
import AddIssue from "../pages/AddIssue";
import IssueDetails from "../pages/IssueDetails";
import MyIssues from "../pages/MyIssues";
import MyContributions from "../pages/MyContributions";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";
import AdminRoute from "./AdminRoute";
import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import AdminUsers from "../pages/Admin/AdminUsers";
import AdminIssues from "../pages/Admin/AdminIssues";
import AdminContributions from "../pages/Admin/AdminContributions";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: "issues", element: <AllIssues /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "add-issue", element: <PrivateRoute><AddIssue /></PrivateRoute> },
      { path: "issues/:id", element: <PrivateRoute><IssueDetails /></PrivateRoute> },
      { path: "my-issues", element: <PrivateRoute><MyIssues /></PrivateRoute> },
      { path: "my-contributions", element: <PrivateRoute><MyContributions /></PrivateRoute> },
      {
        path: "admin",
        element: <AdminRoute><AdminLayout /></AdminRoute>,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: "users", element: <AdminUsers /> },
          { path: "issues", element: <AdminIssues /> },
          { path: "contributions", element: <AdminContributions /> },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;