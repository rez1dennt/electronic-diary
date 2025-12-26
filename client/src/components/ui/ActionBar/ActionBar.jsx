import { useEffect } from "react"
import { useFabButton } from "../../../hook/useFabButton.jsx"
import { useMedia } from "../../../hook/useMedia.jsx"
import { Layout } from "../layout/layout.jsx"
import "./ActionBar.scss"
import React from "react";

export const ActionBar = React.memo(({
                                       editBar,
                                       toolsBar,
                                       fabButton,
                                       ...props
                                     }) => {
  const isMobile = useMedia("(max-width: 768px)")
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
});

ActionBar.displayName = 'ActionBar';