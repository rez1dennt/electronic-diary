import React, { useMemo, useRef } from "react";
import { useBreakpoint } from "./useBreackpoint.jsx";
import { useTheme } from "../../../hook/useTheme";
import { ThemeProvider } from "../../../context/ThemeContext.jsx";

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
    theme, // локальная тема
    onClick,
    // ⚠️ Явно выносим ВСЕ кастомные пропсы, которые не должны быть в DOM
    noContentView,
    dimmed,
    borderRadiusVariant,
    toggle,
    active,
    ...rest
  } = props;
  
  const bp = useBreakpoint();
  const themeContext = useTheme();
  
  // 👇 итоговая тема
  const currentTheme = theme || themeContext?.theme || "light";
  
  // Обрабатываем borderRadiusVariant
  const borderRadiusClass = borderRadiusVariant ? `border-radius-${borderRadiusVariant}` : '';
  
  // Формируем классы
  const combinedClassName = [
    'ui-component',
    className,
    noContentView && 'no-content-view',
    dimmed && 'dimmed',
    borderRadiusClass,
    toggle && 'toggle',
    active && 'active'
  ].filter(Boolean).join(' ');
  
  // ✅ ОПТИМИЗАЦИЯ 1: Разделяем статичные стили (spacing, sizing)
  const staticStyles = useMemo(() => {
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
    
    return {
      boxSizing: "border-box",
      paddingTop: toCssSize(paddingStyles.paddingTop),
      paddingRight: toCssSize(paddingStyles.paddingRight),
      paddingBottom: toCssSize(paddingStyles.paddingBottom),
      paddingLeft: toCssSize(paddingStyles.paddingLeft),
      marginTop: toCssSize(marginStyles.marginTop),
      marginRight: toCssSize(marginStyles.marginRight),
      marginBottom: toCssSize(marginStyles.marginBottom),
      marginLeft: toCssSize(marginStyles.marginLeft),
    };
  }, [
    padding, paddingX, paddingY, paddingTop, paddingBottom, paddingRight, paddingLeft,
    margin, marginX, marginY, marginTop, marginBottom, marginRight, marginLeft
  ]);
  
  // ✅ ОПТИМИЗАЦИЯ 2: Отдельно responsive стили (только при изменении breakpoint)
  const responsiveStyles = useMemo(() => {
    return {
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
    };
  }, [
    display, direction, align, textAlign, justify, gap, wrap,
    width, height, minWidth, maxWidth, minHeight, maxHeight,
    bp.isMobile, bp.isTablet, bp.isDesktop
  ]);
  
  // ✅ ОПТИМИЗАЦИЯ 3: Отдельно appearance стили
  const appearanceStyles = useMemo(() => {
    return {
      background: resolveResponsive(background, bp),
      backgroundColor: resolveResponsive(backgroundColor, bp),
      color: resolveResponsive(color, bp),
      border: resolveResponsive(border, bp),
      borderRadius: toCssSize(resolveResponsive(radius ?? borderRadius, bp)),
      cursor: resolveResponsive(cursor, bp),
    };
  }, [background, backgroundColor, color, radius, borderRadius, border, cursor, bp.isMobile, bp.isTablet, bp.isDesktop]);
  
  // ✅ ОПТИМИЗАЦИЯ 4: Отдельно positioning стили
  const positioningStyles = useMemo(() => {
    return {
      position: resolveResponsive(position, bp),
      top: toCssSize(resolveResponsive(top, bp)),
      right: toCssSize(resolveResponsive(right, bp)),
      bottom: toCssSize(resolveResponsive(bottom, bp)),
      left: toCssSize(resolveResponsive(left, bp)),
      zIndex: resolveResponsive(zIndex, bp),
      opacity: resolveResponsive(opacity, bp),
    };
  }, [position, top, right, bottom, left, zIndex, opacity, bp.isMobile, bp.isTablet, bp.isDesktop]);
  
  // ✅ ОПТИМИЗАЦИЯ 5: Финальная сборка стилей
  const computedStyle = useMemo(() => {
    const resolved = {
      ...staticStyles,
      ...responsiveStyles,
      ...appearanceStyles,
      ...positioningStyles,
      ...styleProp,
    };
    
    // Удаляем undefined значения
    Object.keys(resolved).forEach(k => {
      if (resolved[k] === undefined) delete resolved[k];
    });
    
    return resolved;
  }, [staticStyles, responsiveStyles, appearanceStyles, positioningStyles, styleProp]);
  
  // 👇 общий контент
  const content = (
    <Tag
      className={combinedClassName}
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

// ✅ ОПТИМИЗАЦИЯ 6: Кастомное сравнение для memo
const arePropsEqual = (prevProps, nextProps) => {
  // Быстрая проверка примитивных значений
  const primitiveKeys = [
    'as', 'className', 'display', 'disabled', 'active', 'toggle',
    'width', 'height', 'padding', 'margin', 'gap'
  ];
  
  for (const key of primitiveKeys) {
    if (prevProps[key] !== nextProps[key]) return false;
  }
  
  // Проверка children
  if (prevProps.children !== nextProps.children) return false;
  
  // Проверка style (поверхностная)
  if (prevProps.style !== nextProps.style) {
    if (!prevProps.style || !nextProps.style) return false;
    const prevKeys = Object.keys(prevProps.style);
    const nextKeys = Object.keys(nextProps.style);
    if (prevKeys.length !== nextKeys.length) return false;
    for (const key of prevKeys) {
      if (prevProps.style[key] !== nextProps.style[key]) return false;
    }
  }
  
  return true;
};

export default React.memo(UIComponent, arePropsEqual);