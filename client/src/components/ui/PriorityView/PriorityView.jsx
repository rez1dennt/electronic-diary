import "./PriorityView.scss";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import UIComponent from "../UIComponent/UIComponent";
import { Dots, Pages } from "../PageView/PageView";
import { ContentView } from "../ContentView/ContentView";
import React, { useMemo } from "react";
import { usePagedView } from "../../../hook/usePagedView.jsx";

export const PriorityBase = React.memo(({
                                          className = "",
                                          title,
                                          tip,
                                          children,
                                          ...props
                                        }) => {
  return (
    <Layout
      orientation="vertical"
      className={`priorityBase ${className}`}
      {...props}
    >
      <Layout orientation="vertical">
        <Text variant="title" dimmed="true">
          {tip}
        </Text>
        
        <Text variant="display">
          {title}
        </Text>
      </Layout>
      
      {children}
    </Layout>
  )
});

PriorityBase.displayName = 'PriorityBase';

export const PriorityView = React.memo((props) => {
  const {
    className = "",
    priorityItems = [],
    orientation = "vertical",
    color,
    ...layoutProps
  } = props;
  
  // Создаем пейджер с количеством страниц = количеству priorityItems
  const pagedView = usePagedView(priorityItems.length);
  const { currentPage } = pagedView;
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем текущий цвет
  const currentColor = useMemo(() => {
    const currentItem = priorityItems[currentPage];
    return currentItem?.color || color;
  }, [priorityItems, currentPage, color]);
  
  return (
    <ContentView>
      <Layout
        orientation={orientation}
        className={`priorityView priorityView__${currentColor} ${className}`}
        {...layoutProps}
      >
        <Pages pagedView={pagedView}>
          {priorityItems.map((item, index) => (
            <PriorityBase
              key={index}
              title={item.title}
              tip={item.tip}
              {...item.props}
            >
              {item.content}
            </PriorityBase>
          ))}
        </Pages>
        
        <Dots pagedView={pagedView} noContentView="" />
      </Layout>
    </ContentView>
  )
});

PriorityView.displayName = 'PriorityView';
