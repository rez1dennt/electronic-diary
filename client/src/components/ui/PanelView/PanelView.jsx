import './PanelView.scss'
import { Layout } from '../layout/layout'

export const PanelView = ({
    className="",
    children,
    ...props
}) => {
    return (
    <Layout scroll={false} orientation='vertical' className={`panelView ${className}`} {...props}>
        {children}
    </Layout>
    )
}   