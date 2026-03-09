import { useMemo, useState } from "react";

export const usePagedView = (totalPages, initialPage = 0) => {
  const [currentPage, setCurrentPage] = useState(initialPage);

  return useMemo(() => ({
    currentPage,
    setCurrentPage,
    totalPages,
    goToNext: () => setCurrentPage(prev => Math.min(prev + 1, totalPages - 1)),
    goToPrev: () => setCurrentPage(prev => Math.max(prev - 1, 0)),
    goToPage: (page) => setCurrentPage(Math.max(0, Math.min(page, totalPages - 1)))
  }), [currentPage, totalPages]);
};
