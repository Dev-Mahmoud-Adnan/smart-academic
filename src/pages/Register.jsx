
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../component/Input";
import { register } from "../api";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !email || !password || !confirm) {
      setError("يرجى تعبئة جميع الحقول");
      return;
    }
    if (password !== confirm) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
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
        <h2 className="text-xl font-bold">إنشاء حساب جديد</h2>

        <Input
          label="الاسم الكامل"
          placeholder="اكتب اسمك"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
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
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          label="تأكيد كلمة المرور"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && <p className="text-danger">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="min-h-11 cursor-pointer rounded-[10px] bg-brand font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
        </button>
        <p>
          لديك حساب؟{" "}
          <Link className="text-brand-dark underline" to="/">
            تسجيل الدخول
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;