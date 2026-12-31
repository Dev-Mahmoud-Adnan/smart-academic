
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../component/Input";
import { login } from "../api";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      setError("يرجى تعبئة جميع الحقول");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { token, role } = await login(email, password);
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      navigate(role === "admin" ? "/admin" : "/chat");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-line bg-white p-7"
        onSubmit={handleSubmit}
      >
        <h2 className="text-xl font-bold">تسجيل الدخول</h2>

        <Input
          label="البريد الإلكتروني"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="كلمة المرور"
          type="password"
          placeholder="أدخل كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-danger">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="min-h-11 cursor-pointer rounded-[10px] bg-brand font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "جارٍ الدخول..." : "دخول"}
        </button>
        <p>
          ليس لديك حساب؟{" "}
          <Link className="text-brand-dark underline" to="/register">
            إنشاء حساب جديد
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;