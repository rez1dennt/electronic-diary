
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
  hasBlur=false,

  ...props
}) => {
  const isMobile = useMedia("(max-width: 768px)")
  
  // Проверяем, есть ли заголовок для текущего устройства
  const hasTitleForCurrentDevice = isMobile ? mobileTitle : desktopTitle
  // Проверяем, есть ли вообще какой-либо заголовок
  const hasAnyTitle = mobileTitle || desktopTitle
  
  // Если нет заголовка для текущего устройства ИЛИ вообще нет заголовков
  // (в зависимости от ваших требований), не рендерим компонент
  if (!hasTitleForCurrentDevice || !hasAnyTitle) {
    return null
  }

  return (
    <Layout className={`actionBar text__nowrap ${hasBlur ? "blur" : ""} ${isMobile ? "mobile" : ""}`} space_between={true}>
      {handleBack && <ButtonMicroPrefab className="actionBar__backButton" variant="inverted" onClick={handleBack}>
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