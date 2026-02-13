import "./ModalView.scss";
import UIComponent from "../UIComponent/UIComponent";
import { ContentView } from "../ContentView/ContentView";
import React, { useEffect } from "react";

export const Modal = ({
  open = false,
  onClose,
  children,
  className = "",
  isFullscreen = false,
  disableClose = false,
}) => {
  // Блокируем скролл
  useEffect(() => {
    if (!open) return;

    document.documentElement.classList.add("modal-open");
    document.body.classList.add("modal-open");
    return () => {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
    };
  }, [open]);

  // ESC
  useEffect(() => {
    if (!open || disableClose) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, disableClose, onClose]);

  if (!open) return null;

  const handleOverlayClick = () => {
    if (disableClose) return;
    onClose?.();
  };

  return (
    <UIComponent
      as="div"
      className={`modal__overlay ${isFullscreen ? "fullscreen" : ""}`}
      onClick={handleOverlayClick}
    >
      <ContentView
        as="div"
        className={`modal__content ${className}`}
        onClick={(e) => e.stopPropagation()}
        orientation="vertical"
      >
        <div className="modal__body">
          {children}
        </div>
      </ContentView>
    </UIComponent>
  );
};
