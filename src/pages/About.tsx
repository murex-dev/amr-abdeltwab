export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold">عن الشيخ عمرو عبد التواب</h1>
      <img src={`${import.meta.env.BASE_URL}sheikh-amr.jpg`} alt="الشيخ عمرو عبد التواب" className="w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 rounded-full object-cover mx-auto" />

      <div className="mt-6 bg-white dark:bg-[#171717] rounded-xl border border-[#e5e5e5] dark:border-[#292929] p-6 md:p-8 space-y-4 leading-relaxed">
        <p>
          الشيخ عمرو عبد التواب داعية ومدرّس للعلوم الشرعية، يقدّم دروسًا
          ومحاضرات وخطبًا في التفسير والفقه والسيرة والأخلاق،
          ويُتابَع عبر قناته على تليجرام.
        </p>
        <p className="text-[#737373]">
          {/* TODO: أكمل النبذة بالمعلومات الصحيحة عن الشيخ بعد مراجعة صاحب الموقع. */}
          هذه الصفحة بانتظار النبذة الكاملة عن الشيخ ومسيرته العلمية والدعوية.
        </p>
        <p>
          <a
            href="https://t.me/amrabdeltwab"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#2563eb] hover:underline"
          >
            قناة الشيخ على تليجرام ←
          </a>
        </p>
      </div>
    </div>
  );
}
