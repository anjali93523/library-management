import { Filter as FilterIcon } from "lucide-react";

export default function Filter({ category, year, onCategoryChange, onYearChange }) {
  return (
    <div className="flex items-center gap-3 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2">

      {/* Icon */}
      <FilterIcon className="w-4 h-4 text-slate-400" />

      {/* Category */}
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="bg-slate-900 text-slate-200 text-sm outline-none"
      >
        <option value="">All Categories</option>
        <option value="Self-Help">Self-Help</option>
        <option value="Fiction">Fiction</option>
        <option value="Technology">Technology</option>
      </select>

      {/* Year */}
      <select
        value={year}
        onChange={(e) => onYearChange(e.target.value)}
        className="bg-slate-900 text-slate-200 text-sm outline-none"
      >
        <option value="">All Years</option>
        <option value="2024">2024</option>
        <option value="2023">2023</option>
        <option value="2022">2022</option>
      </select>

    </div>
  );
}
