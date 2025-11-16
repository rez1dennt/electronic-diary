import "./PriorityView.scss";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import UIComponent from "../UIComponent/UIComponent";
import { Dots, Pages, usePagedView } from "../PageView/PageView";
import { ContentView } from "../ContentView/ContentView";

// code

export const PriorityBase = ({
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
            <Layout orientation="vertical" gap="5px">
                <Text variant="header" dimmed={true} mix={true}>
                    {tip}
                </Text>

                <Text variant="display" className="text__disable_new_string_only_desktop">
                    {title}
                </Text>
            </Layout>

            {children}
        </Layout>
    )
}

export const PriorityView = (props) => {
    const {
        className = "",
        children,
        priorityItems = [],
        // Вытаскиваем пропсы для Layout которые могут переопределяться
        orientation = "vertical",
        theme = "dark",
        ...layoutProps // остальные пропсы для Layout
    } = props;

    // Создаем пейджер с количеством страниц = количеству priorityItems
    const pagedView = usePagedView(priorityItems.length);

    const { currentPage } = pagedView;

    const currentItem = priorityItems[currentPage];
    const currentColor = currentItem?.color || color;

    return (
        <ContentView>
            <Layout
                orientation={orientation}
                className={`priorityView priorityView__${currentColor} ${className}`}
                theme={theme}
                {...layoutProps}>
                <Pages pagedView={pagedView}>
                    {priorityItems.map((item, index) => (
                        <PriorityBase
                            key={index}
                            title={item.title}
                            tip={item.tip}
                            {...item.props} // дополнительные пропсы
                        >
                            {item.content} {/* кастомный контент внутри PriorityBase */}
                        </PriorityBase>
                    ))}
                </Pages>

                <Dots pagedView={pagedView} noContentView=""/>
            </Layout>
        </ContentView>
    )
}