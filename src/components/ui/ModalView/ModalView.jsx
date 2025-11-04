import "./ModalView.scss";
import UIComponent from '../UIComponent/UIComponent';
import { Layout } from "../layout/layout";

// code
import React, { useEffect } from "react";

export const Modal = ({
    open = false,
    onClose,
    children,
    className = "",
    ...props
}) => {

    // Блокируем скролл страницы, когда модалка открыта
    useEffect(() => {
        if (open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    if (!open) return null;

    return (
        <UIComponent
            as="div"
            className={`modal__overlay`}
            onClick={onClose}
        >
            <Layout
                as="div"
                className={`modal__content ${className}`}
                onClick={(e) => e.stopPropagation()} // чтобы не закрывалось при клике внутри
                {...props}
                orientation="vertical"
            >
                {children}
            </Layout>
        </UIComponent>
    );
};
