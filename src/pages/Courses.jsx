
import { useState, useEffect } from "react";
import { typeNames, requiredHours, planHours } from "../data";
import { getCourses, getDone, saveDone } from "../api";
import { pageRow, panel, hint, chip } from "../ui";

function Progress({ value, max, label }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-[#e1ece9]"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${
          percent === 100 ? "bg-green-700" : "bg-brand"
        }`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function Courses() {
  const [courses, setCourses] = useState([]);
  const [done, setDone] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCourses(), getDone()])
      .then(([c, d]) => {
        setCourses(c);
        setDone(d);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function nameOf(id) {
    return courses.find((c) => c.id === id)?.name ?? id;
  }

  function toggle(id) {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    saveDone(next).catch((err) => setError(err.message));
  }

  function sumHours(list) {
    return list.reduce((s, c) => s + c.hours, 0);
  }

  const doneByType = {};
  Object.keys(typeNames).forEach((type) => {
    doneByType[type] = sumHours(
      courses.filter((c) => c.type === type && done.includes(c.id))
    );
  });

  const isComplete = (type) => doneByType[type] >= (requiredHours[type] ?? 0);

  const available = courses.filter(
    (c) =>
      !done.includes(c.id) &&
      !isComplete(c.type) &&
      c.prereq.every((p) => done.includes(p))
  );

  const totalDone = Object.keys(typeNames).reduce(
    (sum, type) => sum + Math.min(doneByType[type], requiredHours[type] ?? 0),
    0
  );

  if (loading) {
    return (
      <div className={pageRow}>
        <p className={hint}>جارٍ التحميل...</p>
      </div>
    );
  }

  return (
    <div className={pageRow}>
      <section className={`${panel} max-h-[70vh] flex-[1_1_360px] overflow-y-auto`}>
        <h2 className="mb-3 text-xl font-bold">المساقات التي أنهيتها</h2>
        <p className={hint}>حدّد المساقات المنجزة ليعرض النظام ما يحق لك تسجيله.</p>

        <div className="my-3 rounded-xl border border-line bg-ground px-4 py-3">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <strong>الإنجاز الكلي</strong>
            <span className="text-[13px] text-muted">
              {totalDone} من {planHours} ساعة
            </span>
          </div>
          <Progress value={totalDone} max={planHours} label="الإنجاز الكلي" />
        </div>

        {error && <p className="text-danger">{error}</p>}

        {Object.entries(typeNames).map(([type, title]) => {
          const list = courses.filter((c) => c.type === type);
          const offered = sumHours(list);
          return (
            <div key={type}>
              <div className="mb-1 mt-4 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-bold text-brand-dark">{title}</h3>
                <span className="text-[13px] text-muted">
                  {Math.min(doneByType[type], requiredHours[type])} من {requiredHours[type]} ساعة مطلوبة
                  {isComplete(type) && " ✓ مكتمل"}
                </span>
              </div>
              <Progress value={doneByType[type]} max={requiredHours[type]} label={title} />
              <p className="mt-1 text-[13px] text-muted">المطروح: {offered} ساعة</p>

              {list.map((c) => (
                <label key={c.id} className="flex min-h-11 items-center gap-3 text-base">
                  <input
                    type="checkbox"
                    className="size-5 accent-brand"
                    checked={done.includes(c.id)}
                    onChange={() => toggle(c.id)}
                  />
                  {c.name} <span className="text-[13px] text-muted">({c.hours} س)</span>
                </label>
              ))}
            </div>
          );
        })}
      </section>

      <section className="flex flex-[1_1_360px] flex-col gap-3">
        <h2 className="text-xl font-bold">المساقات المتاحة لك ({available.length})</h2>
        {available.length === 0 && <p className={hint}>لا توجد مساقات متاحة حالياً.</p>}
        {available.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5"
          >
            <div>
              <div className="text-[17px] font-bold">{c.name}</div>
              <div className={hint}>
                {typeNames[c.type]} - المتطلب السابق:{" "}
                {c.prereq.length ? c.prereq.map(nameOf).join("، ") : "لا يوجد"}
              </div>
            </div>
            <span className={chip}>{c.hours} ساعات</span>
          </div>
        ))}
      </section>
    </div>
  );
}

export default Courses;