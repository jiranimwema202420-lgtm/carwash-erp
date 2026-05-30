"use client";

import React, { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { GlassCard } from "../shared/GlassCard";
import { cn } from "@/lib/utils";

interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  className?: string;
}

interface DashboardTableProps<T> {
  title?: string;
  icon?: React.ReactNode;
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
  itemsPerPage?: number;
  badgeContent?: string;
  className?: string;
}

export function DashboardTable<T extends { id: string | number }>({
  title,
  icon,
  data,
  columns,
  searchPlaceholder = "Search records...",
  searchKeys = [],
  itemsPerPage = 5,
  badgeContent,
  className,
}: DashboardTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filtering records
  const filteredData = useMemo(() => {
    if (!searchQuery || searchKeys.length === 0) return data;
    const query = searchQuery.toLowerCase();
    
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = row[key];
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(query);
      })
    );
  }, [data, searchQuery, searchKeys]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  // Adjust page boundary if out of bounds on query
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  return (
    <GlassCard interactive={false} className={cn("border border-white/[0.04] bg-white/[0.01] p-6 space-y-5 text-left", className)}>
      
      {/* Header Panel */}
      {(title || icon || badgeContent || searchKeys.length > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {icon && <div className="text-neon-cyan shrink-0">{icon}</div>}
            <div className="flex flex-col">
              {title && <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>}
              {badgeContent && (
                <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
                  {badgeContent}
                </span>
              )}
            </div>
          </div>

          {/* Table-specific Search Bar */}
          {searchKeys.length > 0 && (
            <div className="relative flex items-center w-full sm:w-60 group">
              <Search className="w-3.5 h-3.5 text-gray-500 group-focus-within:text-neon-cyan absolute left-3 transition-colors duration-300 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={searchPlaceholder}
                className="w-full h-8 pl-9 pr-4 rounded-lg bg-black/40 hover:bg-white/[0.01] border border-white/[0.04] focus:border-neon-cyan/50 text-[10px] text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
            </div>
          )}
        </div>
      )}

      {/* Main Table Grid */}
      <div className="w-full overflow-x-auto pr-1">
        <table className="w-full border-collapse text-left text-xs text-gray-300">
          <thead>
            <tr className="border-b border-white/[0.04] text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              {columns.map((col, idx) => (
                <th key={idx} className={cn("pb-3.5 px-3 font-semibold first:pl-0 last:pr-0", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            {paginatedData.map((row) => (
              <tr 
                key={row.id} 
                className="group hover:bg-white/[0.01] transition-colors duration-300"
              >
                {columns.map((col, colIdx) => {
                  const content = typeof col.accessor === "function" 
                    ? col.accessor(row) 
                    : (row[col.accessor] as React.ReactNode);
                  
                  return (
                    <td key={colIdx} className={cn("py-4 px-3 first:pl-0 last:pr-0 text-xs font-medium text-gray-300 group-hover:text-white transition-colors", col.className)}>
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredData.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center text-gray-600 font-light border border-dashed border-white/5 rounded-xl my-2">
            <AlertCircle className="w-6 h-6 text-gray-700 mb-2 stroke-[1.5]" />
            <span className="text-xs font-semibold">No records found</span>
            <span className="text-[10px] mt-0.5">Refine your active search filter or add new logs.</span>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-white/[0.04] pt-4 text-[10px] text-gray-500 font-bold font-mono">
          <span>
            Page {currentPage} of {totalPages} ({filteredData.length} records)
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded-md bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded-md bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default DashboardTable;
