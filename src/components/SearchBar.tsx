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
        className="w-full px-5 py-3 pr-11 rounded-lg bg-surface border border-border shadow-sm outline-none focus:border-gold-700 dark:focus:border-gold-400 focus:ring-2 focus:ring-gold-700/20 dark:focus:ring-gold-400/25 text-base"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted flex">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>
    </div>
  );
}
