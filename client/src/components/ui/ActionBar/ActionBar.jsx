import { Layout } from "../layout/layout.jsx"
import "./ActionBar.scss"
import { useMediaQuery } from "../mediaHook/mediaHook.jsx"
import { useEffect } from "react"
import { useFabButton } from "../fabContextProvider/fabContextProvider.jsx"

export const ActionBar = ({
    editBar, 
    toolsBar,
    fabButton,
    ...props
}) => { 
    const isMobile = useMediaQuery("(max-width: 768px)")
    const { setFabButton, clearFabButton } = useFabButton()

    // Регистрируем fabButton в глобальном контексте
    useEffect(() => {
        if (fabButton) {
            setFabButton(fabButton);
            
            // Очищаем при размонтировании
            return () => {
                clearFabButton();
            };
        }
    }, [fabButton, setFabButton, clearFabButton])

    return (
        <Layout className="actionBar text__nowrap" space_between={true}>
            <Layout className="actionBar__editBar">
                {editBar}
            </Layout>

            <Layout className="actionBar__fab">
                <Layout className="actionBar__toolsBar">
                    {toolsBar}
                </Layout>

                {/* Показываем fabButton только на десктопе */}
                {!isMobile && fabButton}
            </Layout>
        </Layout>
    )
}