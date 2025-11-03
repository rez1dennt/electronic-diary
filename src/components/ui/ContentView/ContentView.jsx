import './ContentView.scss';
import UIComponent from '../UIComponent/UIComponent';
import { Layout } from '../layout/layout';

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
    ...props
}) => {
    return (
        <Layout
        className={`contentView ${className}`}
        {...props}>
            {children}
        </Layout>
    )
}