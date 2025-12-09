import './ContentView.scss';
import UIComponent from '../UIComponent/UIComponent';
import { Layout } from '../layout/layout';
import { ActionBar } from '../ActionBar/ActionBar';

/*
Нужен для выравнивания основного контента на странице (не Layout)

side =>
    both
    left
    right

*/

export const ContentView = ({
    children,
    className="",
    side="both",

    editBar,
    toolsBar,
    fabButton,

    isPage = false,

    ...props
}) => {
    return (
        <Layout
        className={`contentView ${className}`}
        {...props}>
            {isPage && (<ActionBar editBar={editBar} toolsBar={toolsBar} fabButton={fabButton}/>)}
            {children}
        </Layout>
    )
}