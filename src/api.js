import { courses as defaultCourses } from "./data";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const USE_MOCK = true; // خليها false لما يجهز الـ Backend

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  });
  if (!res.ok) throw new Error("حدث خطأ في الاتصال بالخادم");
  return res.json();
}

/* ---------- الحساب ---------- */
export async function login(email, password) {
  if (USE_MOCK) {
    await wait(400);
    return { token: "mock-token", role: email.startsWith("admin") ? "admin" : "student" };
  }
  return request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}

export async function register(name, email, password) {
  if (USE_MOCK) {
    await wait(400);
    return { ok: true };
  }
  return request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
}

/* ---------- المحادثة ---------- */
export async function askAdvisor(question) {
  if (USE_MOCK) {
    await wait(700);
    if (question.includes("هياكل")) {
      return {
        text: "مساق تراكيب البيانات وتحليل الخوارزميات يتطلب إنهاء لغة برمجة 1.",
        source: "المصدر: الخطة الدراسية",
      };
    }
    return {
      text: "لم أجد هذه المعلومة في بيانات الجامعة المتاحة لي. أنصحك بمراجعة دائرة القبول والتسجيل، وقد سجّلت سؤالك ليراجعه القسم.",
      source: "إحالة إلى القبول والتسجيل",
      referral: true,
    };
  }
  return request("/chat", { method: "POST", body: JSON.stringify({ question }) });
}

/* ---------- المساقات ---------- */
export async function getCourses() {
  if (USE_MOCK) {
    await wait(200);
    return load("mock_courses", defaultCourses);
  }
  return request("/courses");
}

export async function saveCourse(course) {
  if (USE_MOCK) {
    const list = load("mock_courses", defaultCourses);
    const exists = list.some((c) => c.id === course.id);
    save("mock_courses", exists ? list.map((c) => (c.id === course.id ? course : c)) : [...list, course]);
    return course;
  }
  return request("/courses", { method: "POST", body: JSON.stringify(course) });
}

export async function deleteCourse(id) {
  if (USE_MOCK) {
    save("mock_courses", load("mock_courses", defaultCourses).filter((c) => c.id !== id));
    return { ok: true };
  }
  return request(`/courses/${id}`, { method: "DELETE" });
}

/* ---------- المساقات المنجزة للطالب ---------- */
export async function getDone() {
  if (USE_MOCK) {
    await wait(100);
    return load("mock_done", []);
  }
  return request("/me/completed");
}

export async function saveDone(ids) {
  if (USE_MOCK) {
    save("mock_done", ids);
    return { ok: true };
  }
  return request("/me/completed", { method: "PUT", body: JSON.stringify({ ids }) });
}


/* ---------- الأسئلة بلا إجابة (الإدارة) ---------- */
const defaultQuestions = [
  { id: 1, text: "هل يمكنني تغيير تخصصي بعد الفصل الثالث؟" },
  { id: 2, text: "هل يمكنني تأجيل الفصل الدراسي؟" },
];

export async function getQuestions() {
  if (USE_MOCK) {
    await wait(200);
    return load("mock_questions", defaultQuestions);
  }
  return request("/admin/questions");
}

export async function answerQuestion(id, answer) {
  if (USE_MOCK) {
    save("mock_questions", load("mock_questions", defaultQuestions).filter((q) => q.id !== id));
    return { ok: true };
  }
  return request(`/admin/questions/${id}/answer`, { method: "POST", body: JSON.stringify({ answer }) });
}

/* ---------- الوثائق (الإدارة) ---------- */
export async function getDocs() {
  if (USE_MOCK) {
    await wait(200);
    return load("mock_docs", []);
  }
  return request("/admin/docs");
}

export async function uploadDoc(file) {
  if (USE_MOCK) {
    await wait(1500); // محاكاة الرفع والمعالجة
    const doc = { id: Date.now(), name: file.name, ready: true };
    save("mock_docs", [...load("mock_docs", []), doc]);
    return doc;
  }
  const form = new FormData();
  form.append("file", file);
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + "/admin/docs", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) throw new Error("فشل رفع الملف");
  return res.json();
}

export async function deleteDoc(id) {
  if (USE_MOCK) {
    save("mock_docs", load("mock_docs", []).filter((d) => d.id !== id));
    return { ok: true };
  }
  return request(`/admin/docs/${id}`, { method: "DELETE" });
}