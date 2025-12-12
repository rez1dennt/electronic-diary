import './FloatPanelView.scss'
import { ContentView } from '../ContentView/ContentView'

export const FloatPanelView = ({
    className="",
    children,
    ...props
}) => {
    return (
    <ContentView scroll="false" orientation='vertical' className={`floatPanelView ${className}`} {...props}>
        {children}
    </ContentView>
    )
}   