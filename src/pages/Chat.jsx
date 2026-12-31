
import { useState, useEffect, useRef } from "react";
import { askAdvisor } from "../api";

const suggestions = [
  "ما المتطلبات السابقة لمساق هياكل البيانات؟",
  "ما المساقات التي يحق لي تسجيلها؟",
  "ما شروط الانسحاب من مساق؟",
];

function Chat() {
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", text: "أهلاً! أنا المرشد الأكاديمي. اسألني عن المساقات والخطة الدراسية واللوائح." },
  ]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(question) {
    const q = question.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), from: "user", text: q }]);
    setText("");
    setLoading(true);

    const reply = await askAdvisor(q);

    setMessages((prev) => [...prev, { id: Date.now() + 1, from: "bot", ...reply }]);
    setLoading(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(text);
  }

  const bubble =
    "max-w-[88%] rounded-2xl px-[18px] py-3 leading-[1.7] sm:max-w-[70%]";

  return (
    <div className="flex flex-wrap gap-4 p-4 sm:gap-6 sm:px-8 sm:py-6">
      <aside className="flex grow basis-full flex-col gap-3 self-start rounded-2xl border border-line bg-white p-5 sm:basis-[260px] sm:max-w-xs">
        <h2 className="text-lg font-bold">أسئلة مقترحة</h2>
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="min-h-11 cursor-pointer rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-start"
          >
            {s}
          </button>
        ))}
        <p className="text-sm leading-[1.7] text-muted">
          الإجابات مبنية على الخطة الدراسية ودليل الطالب فقط.
        </p>
      </aside>

      <section className="flex h-[70vh] min-h-[420px] flex-[3_1_420px] flex-col rounded-2xl border border-line bg-white sm:h-[calc(100vh-160px)]">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`${bubble} ${
                m.from === "user"
                  ? "self-start bg-brand text-white"
                  : "self-end border border-line bg-ground"
              }`}
            >
              {m.text}
              {m.source && (
                <div>
                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-[13px] ${
                      m.referral
                        ? "bg-[#fff4dc] text-[#6b4a00]"
                        : "bg-brand-soft text-brand-dark"
                    }`}
                  >
                    {m.source}
                  </span>
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className={`${bubble} self-end border border-line bg-ground`}>
              جارٍ البحث عن الإجابة...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="flex gap-3 border-t border-line p-3 sm:p-4" onSubmit={handleSubmit}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب سؤالك هنا"
            className="min-h-12 flex-1 rounded-xl border border-line-strong px-4 text-base"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-12 cursor-pointer rounded-xl bg-brand px-5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:px-7"
          >
            إرسال
          </button>
        </form>
      </section>
    </div>
  );
}

export default Chat;