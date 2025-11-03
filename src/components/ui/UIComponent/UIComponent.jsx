import React, { useMemo } from "react";
import { useBreakpoint } from "./useBreackpoint.jsx";
import { useTheme, ThemeProvider } from "../themeContext/themeContext.jsx"; // ⚠️ путь подправь под свой

function resolveResponsive(value, { isMobile, isTablet, isDesktop }) {
    if (value == null) return undefined;
    if (typeof value !== "object") return value;

    const normalized = {};
    Object.keys(value).forEach(key => normalized[key.toLowerCase()] = value[key]);

    if (isMobile && normalized.mobile != null) return normalized.mobile;
    if (isTablet && normalized.md != null) return normalized.md;
    if (isDesktop && normalized.lg != null) return normalized.lg;

    return normalized.md ?? normalized.lg ?? normalized.mobile;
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
        // layout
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
        // positioning
        position, top, right, bottom, left, zIndex,
        opacity,
        theme, // 👈 локальная тема
        onClick,
        ...rest
    } = props;

    const bp = useBreakpoint();
    const themeContext = useTheme();

    // 👇 итоговая тема
    const currentTheme = theme || themeContext?.theme || "light";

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

        const resolved = {
            display: resolveResponsive(display, bp) ?? "flex",
            flexDirection: resolveResponsive(direction, bp),
            alignItems: resolveResponsive(align, bp),
            textAlign: resolveResponsive(textAlign, bp),
            justifyContent: resolveResponsive(justify, bp),
            flexWrap: resolveResponsive(wrap, bp),
            gap: toCssSize(resolveResponsive(gap, bp)),

            width: toCssSize(resolveResponsive(width, bp)),
            height: toCssSize(resolveResponsive(height, bp)),
            minWidth: toCssSize(resolveResponsive(minWidth, bp)),
            maxWidth: toCssSize(resolveResponsive(maxWidth, bp)),
            minHeight: toCssSize(resolveResponsive(minHeight, bp)),
            maxHeight: toCssSize(resolveResponsive(maxHeight, bp)),

            background: resolveResponsive(background, bp),
            backgroundColor: resolveResponsive(backgroundColor, bp),
            color: resolveResponsive(color, bp),
            border: resolveResponsive(border, bp),
            borderRadius: toCssSize(resolveResponsive(radius ?? borderRadius, bp)),
            cursor: resolveResponsive(cursor, bp),

            position: resolveResponsive(position, bp),
            top: toCssSize(resolveResponsive(top, bp)),
            right: toCssSize(resolveResponsive(right, bp)),
            bottom: toCssSize(resolveResponsive(bottom, bp)),
            left: toCssSize(resolveResponsive(left, bp)),
            zIndex: resolveResponsive(zIndex, bp),
            opacity: resolveResponsive(opacity, bp),

            boxSizing: "border-box",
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

        Object.keys(resolved).forEach(k => {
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
        styleProp, bp.width, bp.isMobile, bp.isTablet, bp.isDesktop
    ]);

    // 👇 общий контент
    const content = (
        <Tag
            className={`ui-component ${className}`}
            style={computedStyle}
            onClick={onClick}
            data-theme={currentTheme}
            {...rest}
        >
            {children}
        </Tag>
    );

    // 👇 если есть локальная тема, создаём отдельный контекст
    if (theme) {
        return <ThemeProvider theme={theme}>{content}</ThemeProvider>;
    }

    return content;
};

export default React.memo(UIComponent);
