
import { NavLink, Outlet, useNavigate } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-[10px] px-4 py-2.5 ${
    isActive ? "bg-brand-soft font-semibold text-brand-dark" : "text-muted"
  }`;

function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  }

  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:gap-6 sm:px-8">
        <div className="text-[17px] font-bold sm:text-xl">المرشد الأكاديمي الذكي - الإدارة</div>

        <nav className="flex w-full gap-2 overflow-x-auto sm:w-auto">
          <NavLink to="/admin" end className={linkClass}>لوحة الإدارة</NavLink>
          <NavLink to="/admin/courses" className={linkClass}>المساقات</NavLink>
          <NavLink to="/admin/docs" className={linkClass}>الوثائق</NavLink>
        </nav>

        <button
          className="min-h-11 cursor-pointer rounded-[10px] border border-line bg-white px-5"
          onClick={logout}
        >
          تسجيل الخروج
        </button>
      </header>
      <Outlet />
    </div>
  );
}

export default AdminLayout;