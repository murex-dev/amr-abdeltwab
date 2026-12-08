export default function Footer() {
  return (
    <footer className="bg-[#0b2a5b] text-white mt-16 border-t-2 border-gold-700/70">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}logo-amr.jpg`}
              alt="عمرو عبد التواب"
              className="h-10 sm:h-12 w-auto"
            />
            <p className="font-display text-xl sm:text-2xl font-bold">موقع عمرو عبد التواب</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            مكتبة شاملة لمحاضرات وخطب ودروس الشيخ عمرو عبد التواب.
          </p>
        </div>
        <div className="text-center md:text-left">
          <p className="text-sm">جميع الحقوق محفوظة ©2026</p>
          <p className="text-sm text-white/80 mt-2">
            تم إنشاء هذا الموقع بغرض نشر العلم
          </p>
        </div>
      </div>
    </footer>
  );
}
