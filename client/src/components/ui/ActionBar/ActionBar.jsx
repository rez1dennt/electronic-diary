
import { useMedia } from "../../../hook/useMedia.jsx"
import { Layout } from "../layout/layout.jsx"
import "./ActionBar.scss"
import React from "react";
import { ButtonMicroPrefab } from "../Prefabs/prefab.buttons.jsx"
import { ArrowLeftIcon } from "../icons/icons.jsx"
import { Text } from "../text/text.jsx";

export const ActionBar = React.memo(({
  mobileTitle,
  desktopTitle,

  editBar,
  toolsBar,
  fabButton,

  handleBack,

  ...props
}) => {
  const isMobile = useMedia("(max-width: 768px)")
  // const { setFabButton, clearFabButton } = useFabButton()

  // Регистрируем fabButton в глобальном контексте
  // useEffect(() => {
  //   if (fabButton) {
  //     setFabButton(fabButton);

  //     // Очищаем при размонтировании
  //     return () => {
  //       clearFabButton();
  //     };
  //   }
  // }, [fabButton, setFabButton, clearFabButton])

  return (
    // <Layout className="actionBar text__nowrap" space_between={true}>
    //   {editBar && (
    //   <Layout className="actionBar__editBar">
    //     {editBar}
    //   </Layout>)}
      
      
    //   <Layout className="actionBar__fab">
    //     {toolsBar && (
    //     <Layout className="actionBar__toolsBar">
    //       {toolsBar}
    //     </Layout>)}

    //     {/* Показываем fabButton только на десктопе */}
    //     {editBar && (
    //     !isMobile && fabButton)}
    //   </Layout>
    // </Layout>

    <Layout className={`actionBar text__nowrap ${isMobile ? "mobile" : ""}`} space_between={true}>
      {handleBack && isMobile && <ButtonMicroPrefab className="actionBar__backButton" variant="inverted" onClick={handleBack}>
        <Text weight="semibold">←</Text>
        </ButtonMicroPrefab>}

      <div className="actionBar__title">
        {mobileTitle && isMobile && (mobileTitle)}
        {desktopTitle && !isMobile && (desktopTitle)}
      </div>

      {toolsBar &&
      (<Layout gap="5px" className="actionBar__tools">
        {toolsBar}
      </Layout>)}
    </Layout>
  )
});

ActionBar.displayName = 'ActionBar';