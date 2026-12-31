import { useState, useEffect } from "react";
import { getDocs, uploadDoc, deleteDoc } from "../api";
import { pageCol, panel, hint, ok, chip, td, btnDanger } from "../ui";

function AdminDocs() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getDocs()
      .then(setDocs)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function onPick(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setNotice("");
    setUploading(true);
    try {
      const doc = await uploadDoc(file);
      setDocs((prev) => [...prev, doc]);
      setNotice("تم رفع الوثيقة");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(doc) {
    if (!window.confirm(`هل تريد حذف الوثيقة "${doc.name}"؟`)) return;
    setError("");
    setNotice("");
    try {
      await deleteDoc(doc.id);
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      setNotice("تم حذف الوثيقة");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className={pageCol}>
        <p className={hint}>جارٍ التحميل...</p>
      </div>
    );
  }

  return (
    <div className={pageCol}>
      <h1 className="text-2xl font-bold">إدارة الوثائق</h1>
      {notice && <p className={ok}>{notice}</p>}
      {error && <p className="text-danger">{error}</p>}

      <div className="rounded-2xl border-2 border-dashed border-line-strong bg-white p-5 text-center sm:p-8">
        <p className="mb-3">ارفع دليل الطالب أو اللوائح الأكاديمية (PDF)</p>
        <label
          className={`inline-flex min-h-11 items-center rounded-[10px] bg-brand px-5 font-semibold text-white ${
            uploading ? "opacity-60" : "cursor-pointer"
          }`}
        >
          {uploading ? "جارٍ الرفع والمعالجة..." : "اختيار ملف"}
          <input type="file" accept=".pdf" onChange={onPick} disabled={uploading} hidden />
        </label>
      </div>

      <section className={panel}>
        <h2 className="mb-3 text-xl font-bold">الوثائق المرفوعة</h2>
        {docs.length === 0 && <p className={hint}>لم يتم رفع أي وثيقة بعد.</p>}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}>
                  <td className={td}>{d.name}</td>
                  <td className={td}>
                    <span
                      className={
                        d.ready
                          ? chip
                          : "whitespace-nowrap rounded-full bg-[#fff4dc] px-3 py-1 text-[13px] text-[#6b4a00]"
                      }
                    >
                      {d.ready ? "جاهزة للبحث" : "قيد المعالجة"}
                    </span>
                  </td>
                  <td className={td}>
                    <button className={btnDanger} onClick={() => remove(d)}>حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDocs;