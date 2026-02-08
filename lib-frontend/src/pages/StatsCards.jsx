import React from "react";
import { Book, Users, BookOpen } from "lucide-react"; // lucide-react icons

const stats = [
  { id: 1, icon: <Book />, value: "12,458", label: "Total Books", color: "bg-blue-100 text-blue-500" },
  { id: 2, icon: <Users />, value: "3,247", label: "Active Members", color: "bg-green-100 text-green-500" },
  { id: 3, icon: <BookOpen />, value: "1,834", label: "Books Issued", color: "bg-purple-100 text-purple-500" },
];

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat) => (
        <div
          key={stat.id}
          className="flex items-center space-x-6 p-4 bg-white rounded-xl shadow py-7"
        >
          <div className={`p-3 rounded-full ml-5 ${stat.color}`}>
            {React.cloneElement(stat.icon, { className: "w-8 h-8" })}
          </div>
          <div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-gray-500">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
