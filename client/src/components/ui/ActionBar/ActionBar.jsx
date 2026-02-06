
import { useMedia } from "../../../hook/useMedia.jsx"
import { Layout } from "../layout/layout.jsx"
import "./ActionBar.scss"
import React from "react";
import { ButtonMicroPrefab } from "../Prefabs/prefab.buttons.jsx"
import { ArrowLeftIcon } from "../icons/icons.jsx"
import { Text } from "../text/text.jsx";

export const ActionBar = React.memo(({
  title,

  toolsBar,
  fabButton,

  handleBack,
  hasBlur=false,

  onClose,
  disableClose=false,

  ...props
}) => {
  const isMobile = useMedia("(max-width: 768px)")
  
  // Если нет заголовка для текущего устройства ИЛИ вообще нет заголовков
  // (в зависимости от ваших требований), не рендерим компонент
  if (!title) {
    return null
  }

  return (
    <Layout className={`actionBar text__nowrap ${hasBlur ? "blur" : ""} ${isMobile ? "mobile" : ""}`} space_between={true}>
      {!handleBack && !disableClose && onClose && <ButtonMicroPrefab className="actionBar__backButton" variant="inverted" onClick={onClose}>
        <Text weight="medium">✕</Text>
    </ButtonMicroPrefab>}
      {handleBack && <ButtonMicroPrefab className="actionBar__backButton" variant="inverted" onClick={handleBack}>
        <Text weight="semibold">←</Text>
        </ButtonMicroPrefab>}

      {title && <Text className="actionBar__title" size="header-card" weight="semibold">{title}</Text>}

      {toolsBar &&
      (<Layout gap="5px" className="actionBar__tools">
        {toolsBar}
      </Layout>)}
    </Layout>
  )
});

ActionBar.displayName = 'ActionBar';