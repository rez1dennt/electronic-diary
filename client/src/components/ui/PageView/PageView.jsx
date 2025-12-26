import React, { useState, useMemo, useCallback } from 'react';
import './PageView.scss';
import UIComponent from '../UIComponent/UIComponent';
import { Button } from '../button/button';
import { Layout } from '../layout/layout';

// Хук для управления состоянием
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

// Компонент точек
export const Dots = React.memo(({
                                  pagedView,
                                  className = "",
                                  size = "large",
                                  ...uiProps
                                }) => {
  const { currentPage, setCurrentPage, totalPages } = pagedView;
  
  return (
    <Layout
      gap={5}
      className={`paged-view__dots ${className}`}
      {...uiProps}
    >
      {Array.from({ length: totalPages }).map((_, index) => (
        <Button
          key={index}
          variant='glass'
          className={`paged-view__dot paged-view__dot__${size} ${
            currentPage === index ? 'paged-view__dot__active' : ''
          }`}
          onClick={() => setCurrentPage(index)}
          aria-label={`Перейти к странице ${index + 1}`}
          radius="50%"
          padding="0px"
          active={currentPage === index}
        />
      ))}
    </Layout>
  );
});

Dots.displayName = 'Dots';

// Компонент страниц
export const Pages = React.memo(({ pagedView, children, className = "", pageClassName = "" }) => {
  const { currentPage } = pagedView;
  
  return (
    <div className={`paged-view__pages ${className}`}>
      {React.Children.map(children, (child, index) => (
        <div
          className={`paged-view__page ${pageClassName} ${
            index === currentPage ? 'paged-view__page__active' : 'paged-view__page__hidden'
          }`}
          key={index}
        >
          {child}
        </div>
      ))}
    </div>
  );
});

Pages.displayName = 'Pages';