import React, { useMemo } from "react";
import { useBreakpoint } from "./useBreackpoint.jsx";

/**
 * View — базовый визуальный компонент.
 * Не использует TypeScript, подходит для обычного JSX.
 *
 * Поддерживает адаптивные пропсы в виде:
 *  - value (строка/число) или
 *  - { mobile: value, md: value, lg: value }
 *
 * Примеры: <View direction={{ mobile: "column", md: "row" }} p={{ mobile: 8, md: 16 }} />
 */

function resolveResponsive(value, { isMobile, isTablet, isDesktop }) {
    if (value == null) return undefined;
    if (typeof value !== "object") return value;
    
    // Нормализуем ключи к нижнему регистру для надежности
    const normalizedValue = {};
    Object.keys(value).forEach(key => {
        normalizedValue[key.toLowerCase()] = value[key];
    });
    
    // логика выбора: mobile -> md -> lg
    if (isMobile && normalizedValue.mobile != null) return normalizedValue.mobile;
    if (isTablet && normalizedValue.md != null) return normalizedValue.md;
    if (isDesktop && normalizedValue.lg != null) return normalizedValue.lg;
    
    // fallback: prefer md, then lg, then mobile
    return normalizedValue.md ?? normalizedValue.lg ?? normalizedValue.mobile;
}

function toCssSize(v) {
    if (v == null) return undefined;
    if (typeof v === "number") return `${v}px`;
    return String(v);
}

function resolveSpacing({ p, pt, pr, pb, pl, px, py }) {
    return {
        paddingTop: pt ?? py ?? p,
        paddingRight: pr ?? px ?? p,
        paddingBottom: pb ?? py ?? p,
        paddingLeft: pl ?? px ?? p,
    };
}

function resolveMargin({ m, mt, mr, mb, ml, mx, my }) {
    return {
        marginTop: mt ?? my ?? m,
        marginRight: mr ?? mx ?? m,
        marginBottom: mb ?? my ?? m,
        marginLeft: ml ?? mx ?? m,
    };
}

const UIComponent = (props) => {
    const {
        as: Tag = "div",
        children,
        className = "",
        style: styleProp,
        // layout props
        display = "flex",
        direction,
        align,
        textAlign = "start",
        justify,
        gap,
        wrap,
        // spacing
        padding, paddingX, paddingY, paddingTop, paddingBottom, paddingRight, paddingLeft,
        margin, marginX, marginY, marginTop, marginBottom, marginRight, marginLeft,
        // size
        width, height, minWidth, maxWidth, minHeight, maxHeight,
        // appearance
        background, backgroundColor, color,
        radius, borderRadius, border,
        cursor,
        onClick,
        // position
        position, top, right, bottom, left, zIndex,
        // other
        opacity,
        ...rest
    } = props;

    const bp = useBreakpoint();

    const computedStyle = useMemo(() => {
        const paddingStyles = resolveSpacing({
            p: padding,
            pt: paddingTop,
            pr: paddingRight,
            pb: paddingBottom,
            pl: paddingLeft,
            px: paddingX,
            py: paddingY
        });

        const marginStyles = resolveMargin({
            m: margin,
            mt: marginTop,
            mr: marginRight,
            mb: marginBottom,
            ml: marginLeft,
            mx: marginX,
            my: marginY
        });

        // Применяем responsive ко всем значениям
        const resolved = {
            display: resolveResponsive(display, bp) ?? "flex",
            flexDirection: resolveResponsive(direction, bp) ?? undefined,
            alignItems: resolveResponsive(align, bp) ?? undefined,
            textAlign: resolveResponsive(textAlign, bp) ?? undefined,
            justifyContent: resolveResponsive(justify, bp) ?? undefined,
            flexWrap: resolveResponsive(wrap, bp) ?? undefined,
            gap: toCssSize(resolveResponsive(gap, bp)),
            width: toCssSize(resolveResponsive(width, bp)),
            height: toCssSize(resolveResponsive(height, bp)),
            minWidth: toCssSize(resolveResponsive(minWidth, bp)),
            maxWidth: toCssSize(resolveResponsive(maxWidth, bp)),
            minHeight: toCssSize(resolveResponsive(minHeight, bp)),
            maxHeight: toCssSize(resolveResponsive(maxHeight, bp)),
            background: resolveResponsive(background, bp) ?? undefined,
            backgroundColor: resolveResponsive(backgroundColor, bp) ?? undefined,
            color: resolveResponsive(color, bp) ?? undefined,
            border: resolveResponsive(border, bp) ?? undefined,
            borderRadius: toCssSize(resolveResponsive(radius ?? borderRadius, bp)),
            cursor: resolveResponsive(cursor, bp) ?? undefined,
            position: resolveResponsive(position, bp) ?? undefined,
            top: toCssSize(resolveResponsive(top, bp)),
            right: toCssSize(resolveResponsive(right, bp)),
            bottom: toCssSize(resolveResponsive(bottom, bp)),
            left: toCssSize(resolveResponsive(left, bp)),
            zIndex: resolveResponsive(zIndex, bp) ?? undefined,
            opacity: resolveResponsive(opacity, bp) ?? undefined,
            boxSizing: "border-box",
            
            // Применяем responsive ко всем margin/padding значениям
            paddingTop: toCssSize(resolveResponsive(paddingStyles.paddingTop, bp)),
            paddingRight: toCssSize(resolveResponsive(paddingStyles.paddingRight, bp)),
            paddingBottom: toCssSize(resolveResponsive(paddingStyles.paddingBottom, bp)),
            paddingLeft: toCssSize(resolveResponsive(paddingStyles.paddingLeft, bp)),
            
            marginTop: toCssSize(resolveResponsive(marginStyles.marginTop, bp)),
            marginRight: toCssSize(resolveResponsive(marginStyles.marginRight, bp)),
            marginBottom: toCssSize(resolveResponsive(marginStyles.marginBottom, bp)),
            marginLeft: toCssSize(resolveResponsive(marginStyles.marginLeft, bp)),
            
            ...styleProp,
        };

        // удаляем undefined поля — чтобы не засорять inline-style
        Object.keys(resolved).forEach((k) => {
            if (resolved[k] === undefined) delete resolved[k];
        });

        return resolved;
    }, [
        display, direction, align, textAlign, justify, gap, wrap,
        padding, paddingX, paddingY, paddingTop, paddingBottom, paddingRight, paddingLeft,
        margin, marginX, marginY, marginTop, marginBottom, marginRight, marginLeft,
        width, height, minWidth, maxWidth, minHeight, maxHeight,
        background, backgroundColor, color, radius, borderRadius, border, cursor,
        position, top, right, bottom, left, zIndex, opacity,
        styleProp,
        bp.width, bp.isMobile, bp.isTablet, bp.isDesktop
    ]);

    return (
        <Tag className={`${className}`} style={computedStyle} onClick={onClick} {...rest}>
            {children}
        </Tag>
    );
};

export default React.memo(UIComponent);