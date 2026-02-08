import { Search as SearchIcon } from "lucide-react";
export default function Search({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2 w-full max-w-md">
      <SearchIcon className="w-4 h-4 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title or author..."
        className="bg-transparent outline-none text-slate-200 placeholder-slate-500 w-full"
      />
    </div>
  );
}
