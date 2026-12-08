type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export default function SearchBar({
  value,
  onChange,
  placeholder = 'ابحث في السلاسل والدروس…',
}: Props) {
  return (
    <div className="relative w-full max-w-xl mx-auto">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-5 py-3 pr-11 rounded-full bg-white dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#292929] shadow-sm outline-none focus:border-[#2563eb] text-base"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#737373]">
        🔍
      </span>
    </div>
  );
}
