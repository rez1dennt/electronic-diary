import React from "react";
import QRCode from "qrcode";

import { useModalActions } from "../../../context/modalContext.jsx";
import { useModalData } from "../../../hook/useModalData";

import { Layout } from "../../ui/layout/layout.jsx";
import { CardStandartPrefab } from "../../ui/Prefabs/prefab.cards.jsx";
import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import { SuggestionInputHeaderPrefab } from "../../ui/Prefabs/prefab.input.jsx";
import { InputSuggestionsProvider } from "../../../context/InputSuggestionsContext.jsx";
import { Text } from "../../ui/text/text.jsx";

import "./ModalActive.scss";

const TABS = ["invite", "poll", "collect"];

const TAB_META = {
  invite: { title: "Приглашение", tip: "Добавляйте новеньких", btn: "Создать" },
  poll: { title: "Опрос", tip: "Спросите группу о чем хотите", btn: "Обсудить" },
  collect: { title: "Сбор", tip: "Откройте денежный сбор", btn: "Объявить" },
};

const ActivityCreate = ({ step }) => {
  const { nextStep, closeModal } = useModalActions();
  const { getField, setField } = useModalData();
  
  const tab = getField("tab") || "invite";
  const activeIndex = Math.max(0, TABS.indexOf(tab));
  
  const sliderRef = React.useRef(null);
  const isProgrammaticScroll = React.useRef(false);
  
  // ====== Слайдер ======
  React.useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    
    isProgrammaticScroll.current = true;
    
    const slideWidth = el.clientWidth;
    el.scrollTo({ left: activeIndex * slideWidth, behavior: "smooth" });
    
    const t = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 250);
    
    return () => clearTimeout(t);
  }, [activeIndex]);
  
  const onScroll = React.useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    if (isProgrammaticScroll.current) return;
    
    const i = Math.round(el.scrollLeft / el.clientWidth);
    const nextTab = TABS[Math.max(0, Math.min(i, TABS.length - 1))];
    
    if (nextTab && nextTab !== tab) {
      setField("tab", nextTab);
    }
  }, [tab, setField]);
  
  const onScrollDebounced = React.useMemo(() => {
    let raf = 0;
    return () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(onScroll);
    };
  }, [onScroll]);
  
  const setTabByIndex = React.useCallback((i) => {
    const next = TABS[i];
    if (next) setField("tab", next);
  }, [setField]);
  

  const handlePrimary = React.useCallback(async () => {
    if (tab !== "invite") {
      return;
    }
    

    
    // 1) генерим секретный код, если пусто
    let secretCode = (getField("secretCode") || "").trim();
    if (!secretCode) {
      secretCode = Math.random().toString(36).slice(2, 8).toUpperCase();
      setField("secretCode", secretCode);
    }
    
    // 2) собираем payload для QR (можешь сделать ссылку на фронт)
    // пример: ссылка с кодом
    const inviteUrl = `https://example.com/invite?code=${encodeURIComponent(secretCode)}`;
    setField("inviteUrl", inviteUrl);
    
    // 3) генерим QR в dataURL
    try {
      const dataUrl = await QRCode.toDataURL(inviteUrl, {
        width: 260,
        margin: 1,
      });
      setField("inviteQr", dataUrl);
    } catch (e) {
      console.error("QR generate error:", e);
      // fallback: без qr
      setField("inviteQr", null);
    }
    
    // 4) переходим на step=1 (страница приглашения)
    nextStep();
  }, [tab, nextStep, getField, setField]);
  
  const buttonTitle = TAB_META[tab]?.btn ?? "Далее";
  
  // ====== SHARE ======
  const handleShare = React.useCallback(async () => {
    const url = getField("inviteUrl") || "";
    const code = getField("secretCode") || "";
    
    // если есть Web Share API
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Приглашение",
          text: `Секретный код: ${code}`,
          url,
        });
        return;
      } catch {
        // если пользователь отменил — молчим
      }
    }
    
    // fallback: копируем ссылку
    try {
      await navigator.clipboard.writeText(url || code);
      // можешь показать тост
      console.log("copied");
    } catch {
      console.log("copy failed");
    }
  }, [getField]);
  
  const handleCloseAccess = React.useCallback(() => {
    // тут можешь дергать API "закрыть доступ"
    // сейчас просто закрываем модалку
    closeModal();
  }, [closeModal]);
  
  const render = () => {
    switch (step) {
      case 0:
        return (
          <Layout
            orientation="vertical"
            className="no-content-view modal-layout"
            space_between={true}
            gap={{ mobile: "28px", md: "100px" }}
          >
            {/* TOP: slider */}
            <Layout orientation="vertical" gap="10px">
              <div className="activitySlider">
                <div
                  ref={sliderRef}
                  className="activitySlider__track"
                  onScroll={onScrollDebounced}
                >
                  {TABS.map((key) => {
                    const meta = TAB_META[key];
                    return (
                      <div className="activitySlider__slide" key={key}>
                        <CardStandartPrefab
                          size="wide"
                          title={meta.title}
                          tip={meta.tip}
                          isActive={tab === key}
                          onClick={() => setField("tab", key)}
                        />
                      </div>
                    );
                  })}
                </div>
                
                <div className="activitySlider__dots">
                  {TABS.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={[
                        "activitySlider__dot",
                        i === activeIndex && "activitySlider__dot--active",
                      ].filter(Boolean).join(" ")}
                      onClick={() => setTabByIndex(i)}
                      aria-label={`Перейти к ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </Layout>
            
            {/* BOTTOM: content + button */}
            <Layout orientation="vertical" gap={{ mobile: "22px", md: "40px" }}>
              <Layout orientation="vertical" gap="20px">
                {tab === "invite" && <InviteTab getField={getField} setField={setField} />}
                {tab === "poll" && <PollTab getField={getField} setField={setField} />}
                {tab === "collect" && <CollectTab getField={getField} setField={setField} />}
              </Layout>
              
              <ButtonStandartPrefab title={buttonTitle} onClick={handlePrimary} />
            </Layout>
          </Layout>
        );
      
      case 1: {
     
        const qr = getField("inviteQr");
        return (
          <Layout
            orientation="vertical"
            space_between={true}
            gap={{ mobile: "20px", md: "40px" }}
            className="no-content-view inviteScreen modal-layout"
          >
            <Layout orientation="vertical" gap="22px" className="inviteScreen__top">
              <div className="inviteScreen__qrWrap">
                {qr ? (
                  <img className="inviteScreen__qr" src={qr} alt="QR код" draggable={false} />
                ) : (
                  <div className="inviteScreen__qrStub" />
                )}
              </div>
              
              <Layout orientation="vertical" gap="6px" className="inviteScreen__text">
                <Text weight="semibold" size="header-card">Никого нет</Text>
                <Text weight="medium" size="default" dimmed={true}>
                  Поделитесь ссылкой с другими,<br />сообщив секретный код
                </Text>
              </Layout>
            </Layout>
            
            <Layout orientation="vertical" gap="14px" className="inviteScreen__bottom">
              <ButtonStandartPrefab title="Поделиться" onClick={handleShare} />
              
              <Text
                justify = "center"
                weight="semibold"
                color="var(--color-red)"
                cursor = "pointer"
                onClick={handleCloseAccess}
              >
                Закрыть доступ
              </Text>
            </Layout>
          </Layout>
        );
      }
      default:
        return null;
    }
  };
  
  return (
    <InputSuggestionsProvider>
      <div className="modalActive">
        {render()}
      </div>
    </InputSuggestionsProvider>
  );
};

ActivityCreate.maxSteps = 2;
export default ActivityCreate;

/* ---------- tabs ---------- */

const InviteTab = ({ getField, setField }) => (
  <Layout orientation="vertical" gap="20px">
    <SuggestionInputHeaderPrefab
      id="secretCode"
      placeholder="секретный код"
      value={getField("secretCode") || ""}
      onChange={(e) => setField("secretCode", e.target.value)}
    />
    <SuggestionInputHeaderPrefab
      id="access"
      placeholder="для всех"
      suggestions={["для всех", "только для выбранных"]}
      value={getField("accessLabel") || ""}
      onSuggestionSelect={(v) => setField("accessLabel", v)}
      onChange={(e) => setField("accessLabel", e.target.value)}
    />
    <Text dimmed={true} size="default">
      Рассказывайте секретный код <br /> только для выбранных пользователей
    </Text>
  </Layout>
);

const PollTab = ({ getField, setField }) => (
  <Layout orientation="vertical" gap="20px">
    <SuggestionInputHeaderPrefab
      id="topic"
      placeholder="тема обсуждения"
      value={getField("topic") || ""}
      onChange={(e) => setField("topic", e.target.value)}
    />
    <SuggestionInputHeaderPrefab
      id="opt1"
      placeholder="первый вариант"
      value={getField("opt1") || ""}
      onChange={(e) => setField("opt1", e.target.value)}
    />
    <SuggestionInputHeaderPrefab
      id="opt2"
      placeholder="второй вариант"
      value={getField("opt2") || ""}
      onChange={(e) => setField("opt2", e.target.value)}
    />
  </Layout>
);

const CollectTab = ({ getField, setField }) => (
  <Layout orientation="vertical" gap="20px">
    <SuggestionInputHeaderPrefab
      id="target"
      placeholder="на что собираем"
      value={getField("target") || ""}
      onChange={(e) => setField("target", e.target.value)}
    />
    <SuggestionInputHeaderPrefab
      id="bank"
      placeholder="банк получателя"
      value={getField("bank") || ""}
      onChange={(e) => setField("bank", e.target.value)}
    />
    <SuggestionInputHeaderPrefab
      id="sum"
      placeholder="сумма"
      value={getField("sum") || ""}
      onChange={(e) => setField("sum", e.target.value)}
    />
    <Text dimmed={true} size="subtitle">
      Не указывайте номера телефонов и карт
    </Text>
  </Layout>
);
