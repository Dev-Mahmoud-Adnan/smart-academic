
import { useState, useEffect } from "react";
import { getCourses, getQuestions, answerQuestion } from "../api";
import { pageCol, panel, hint, ok, td, btnPrimary, btnOutline } from "../ui";

function StatCard({ label, children }) {
  return (
    <div className="flex-[1_1_220px] rounded-2xl border border-line bg-white p-5">
      <div className={hint}>{label}</div>
      {children}
    </div>
  );
}

function AdminDashboard() {
  const [questions, setQuestions] = useState([]);
  const [courseCount, setCourseCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [openId, setOpenId] = useState(null);
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    Promise.all([getQuestions(), getCourses()])
      .then(([q, c]) => {
        setQuestions(q);
        setCourseCount(c.length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function saveAnswer() {
    if (!answer.trim()) {
      setError("اكتب الإجابة أولاً");
      return;
    }
    setError("");
    try {
      await answerQuestion(openId, answer.trim());
      setQuestions((prev) => prev.filter((q) => q.id !== openId));
      setOpenId(null);
      setAnswer("");
      setNotice("تم حفظ الإجابة");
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
      <h1 className="text-2xl font-bold">لوحة إدارة القسم</h1>
      {notice && <p className={ok}>{notice}</p>}
      {error && <p className="text-danger">{error}</p>}

      <div className="flex flex-wrap gap-4">
        <StatCard label="أسئلة بلا إجابة">
          <div className="mt-1.5 text-[28px] font-bold">{questions.length}</div>
        </StatCard>
        <StatCard label="عدد المساقات في الخطة">
          <div className="mt-1.5 text-[28px] font-bold">{courseCount}</div>
        </StatCard>
        <StatCard label="إحصائيات الاستخدام">
          <div className="mt-1.5 font-semibold text-muted">تأتي من الـ Backend</div>
        </StatCard>
      </div>

      <section className={panel}>
        <h2 className="mb-3 text-xl font-bold">أسئلة لم يُجب عنها</h2>
        {questions.length === 0 && <p className={hint}>لا توجد أسئلة معلّقة.</p>}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <tbody>
              {questions.map((q) => (
                <tr key={q.id}>
                  <td className={td}>{q.text}</td>
                  <td className={td}>
                    <button
                      className={btnOutline}
                      onClick={() => {
                        setOpenId(q.id);
                        setNotice("");
                        setError("");
                      }}
                    >
                      إضافة إجابة
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {openId && (
          <div className="mt-4 flex flex-col gap-3">
            <p className={hint}>السؤال: {questions.find((q) => q.id === openId)?.text}</p>
            <textarea
              rows="3"
              placeholder="اكتب الإجابة هنا"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="rounded-[10px] border border-line-strong bg-white p-3 text-base"
            />
            <div className="flex flex-wrap gap-2">
              <button className={btnPrimary} onClick={saveAnswer}>حفظ الإجابة</button>
              <button className={btnOutline} onClick={() => setOpenId(null)}>إلغاء</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;