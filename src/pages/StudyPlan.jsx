
import { useState, useEffect } from "react";
import { typeNames } from "../data";
import { getCourses } from "../api";
import { pageCol, panel, hint, th, td } from "../ui";

function StudyPlan() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCourses()
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function nameOf(id) {
    return courses.find((c) => c.id === id)?.name ?? id;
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
      <h1 className="text-2xl font-bold">الخطة الدراسية الكاملة</h1>
      <p className={hint}>كلية الحاسبات وتكنولوجيا المعلومات - علم الحاسوب (135 ساعة)</p>
      {error && <p className="text-danger">{error}</p>}

      <div className="flex flex-wrap items-start gap-4 sm:gap-6">
        {Object.entries(typeNames).map(([type, title]) => (
          <section key={type} className={`${panel} flex-[1_1_360px]`}>
            <h2 className="mb-3 text-xl font-bold">{title}</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={th}>المساق</th>
                    <th className={th}>الساعات</th>
                    <th className={th}>المستوى</th>
                    <th className={th}>المتطلب السابق</th>
                  </tr>
                </thead>
                <tbody>
                  {courses
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <tr key={c.id}>
                        <td className={td}>{c.name}</td>
                        <td className={td}>{c.hours}</td>
                        <td className={td}>{c.level}</td>
                        <td className={td}>
                          {c.prereq.length ? c.prereq.map(nameOf).join("، ") : "-"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default StudyPlan;