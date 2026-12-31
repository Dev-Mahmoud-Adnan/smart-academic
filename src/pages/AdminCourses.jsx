
import { useState, useEffect } from "react";
import { typeNames } from "../data";
import { getCourses, saveCourse, deleteCourse } from "../api";
import { pageCol, panel, hint, ok, field, th, td, btnPrimary, btnOutline, btnDanger } from "../ui";

const empty = { code: "", name: "", hours: 3, level: 1, type: "dept_req", prereq: [] };

function AdminCourses() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [listSearch, setListSearch] = useState("");
  const [prereqSearch, setPrereqSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getCourses()
      .then(setList)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function nameOf(id) {
    return list.find((c) => c.id === id)?.name ?? id;
  }

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function togglePrereq(id) {
    setForm((prev) => ({
      ...prev,
      prereq: prev.prereq.includes(id)
        ? prev.prereq.filter((p) => p !== id)
        : [...prev.prereq, id],
    }));
  }

  function startEdit(c) {
    setForm({ ...c });
    setEditing(c.id);
    setError("");
    setNotice("");
  }

  function cancel() {
    setForm(empty);
    setEditing(null);
    setPrereqSearch("");
    setError("");
  }

  async function remove(id) {
    setError("");
    setNotice("");

    const dependents = list.filter((c) => c.prereq.includes(id));
    if (dependents.length > 0) {
      setError(
        `لا يمكن حذف "${nameOf(id)}" لأنه متطلب سابق لـ: ${dependents.map((d) => d.name).join("، ")}`
      );
      return;
    }
    if (!window.confirm(`هل تريد حذف مساق "${nameOf(id)}"؟`)) return;

    try {
      await deleteCourse(id);
      setList((prev) => prev.filter((c) => c.id !== id));
      if (editing === id) cancel();
      setNotice("تم حذف المساق");
    } catch (err) {
      setError(err.message);
    }
  }

  async function save(e) {
    e.preventDefault();
    setNotice("");
    const code = form.code.trim();
    if (!code || !form.name.trim()) {
      setError("رمز المساق واسمه مطلوبان");
      return;
    }
    if (!editing && list.some((c) => c.id === code)) {
      setError("رمز المساق موجود مسبقاً");
      return;
    }
    const course = {
      id: code,
      code,
      name: form.name.trim(),
      hours: Number(form.hours),
      level: Number(form.level),
      type: form.type,
      prereq: form.prereq,
    };
    try {
      await saveCourse(course);
      setList((prev) =>
        editing ? prev.map((c) => (c.id === editing ? course : c)) : [...prev, course]
      );
      cancel();
      setNotice("تم حفظ المساق");
    } catch (err) {
      setError(err.message);
    }
  }

  const shown = list.filter((c) => c.name.includes(listSearch));
  const candidates = list.filter(
    (c) => c.type !== "free" && c.id !== editing && c.name.includes(prereqSearch)
  );

  if (loading) {
    return (
      <div className={pageCol}>
        <p className={hint}>جارٍ التحميل...</p>
      </div>
    );
  }

  return (
    <div className={pageCol}>
      <h1 className="text-2xl font-bold">إدارة المساقات ({list.length})</h1>
      {notice && <p className={ok}>{notice}</p>}

      <div className="flex flex-wrap items-start gap-4 sm:gap-6">
        <section className={`${panel} flex-[2_1_460px]`}>
          <h2 className="mb-3 text-xl font-bold">قائمة المساقات</h2>
          <input
            className={`${field} mb-3`}
            placeholder="ابحث باسم المساق"
            value={listSearch}
            onChange={(e) => setListSearch(e.target.value)}
          />
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full min-w-[520px] border-collapse">
              <thead>
                <tr>
                  <th className={th}>المساق</th>
                  <th className={th}>الساعات</th>
                  <th className={th}>المتطلب السابق</th>
                  <th className={th}>الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <tr key={c.id}>
                    <td className={td}>{c.name}</td>
                    <td className={td}>{c.hours}</td>
                    <td className={td}>{c.prereq.length ? c.prereq.map(nameOf).join("، ") : "-"}</td>
                    <td className={td}>
                      <div className="flex gap-2">
                        <button className={btnOutline} onClick={() => startEdit(c)}>تعديل</button>
                        <button className={btnDanger} onClick={() => remove(c.id)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className={hint}>لا توجد نتائج.</p>}
          </div>
        </section>

        <form className={`${panel} flex flex-[1_1_300px] flex-col gap-3.5`} onSubmit={save}>
          <h2 className="text-xl font-bold">{editing ? "تعديل مساق" : "إضافة مساق"}</h2>

          <label className="flex flex-col gap-1.5">
            رمز المساق (معرّف داخلي)
            <input
              className={`${field} disabled:bg-ground`}
              value={form.code}
              disabled={!!editing}
              onChange={(e) => setField("code", e.target.value)}
              placeholder="ITCS0000"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            اسم المساق
            <input className={field} value={form.name} onChange={(e) => setField("name", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            عدد الساعات
            <input className={field} type="number" min="1" value={form.hours} onChange={(e) => setField("hours", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            المستوى
            <input className={field} type="number" min="1" max="6" value={form.level} onChange={(e) => setField("level", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            نوع المساق
            <select className={field} value={form.type} onChange={(e) => setField("type", e.target.value)}>
              {Object.entries(typeNames).map(([key, title]) => (
                <option key={key} value={key}>{title}</option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1.5">
            المتطلبات السابقة
            <input
              className={field}
              placeholder="ابحث باسم المساق"
              value={prereqSearch}
              onChange={(e) => setPrereqSearch(e.target.value)}
            />
            <div className="max-h-[200px] overflow-y-auto rounded-[10px] border border-line-strong bg-white px-3 py-2">
              {candidates.map((c) => (
                <label key={c.id} className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-5 accent-brand"
                    checked={form.prereq.includes(c.id)}
                    onChange={() => togglePrereq(c.id)}
                  />
                  {c.name}
                </label>
              ))}
              {candidates.length === 0 && <p className={hint}>لا توجد نتائج.</p>}
            </div>
            {form.prereq.length > 0 && (
              <p className={hint}>المختار: {form.prereq.map(nameOf).join("، ")}</p>
            )}
          </div>

          {error && <p className="text-danger">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button type="submit" className={btnPrimary}>حفظ</button>
            {editing && (
              <button type="button" className={btnOutline} onClick={cancel}>إلغاء</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminCourses;