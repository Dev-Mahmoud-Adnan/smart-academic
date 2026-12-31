import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ role }) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");

  // ما سجّل دخول ← على شاشة الدخول
  if (!token) return <Navigate to="/" replace />;

  // سجّل دخول بس دوره غير مناسب ← على صفحته
  if (role && userRole !== role) {
    return <Navigate to={userRole === "admin" ? "/admin" : "/chat"} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;