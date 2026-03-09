import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import { CardBase } from "./card";
import "./cardLesson.scss";
import React from "react";

export const CardLesson = React.memo(({
                                        room,
                                        type,
                                        subject,
                                        subgroup,
                                        active = false,
                                        className = "",
                                        ...props
                                      }) => {
  return (
    <CardBase
      active={active}
      className={`cardLesson ${className}`.trim()}
      title={
        <Layout orientation="vertical">
          <Text variant="body-large" dimmed={true}>
            {room}
          </Text>
        </Layout>
      }
      {...props}
    >
      <Layout orientation="vertical" className="cardsSchedule__card__gap1">
        <Text variant="body-large" dimmed={true}>{type}</Text>
        
        <Layout orientation="vertical" className="cardsSchedule__card__gap1">
          <Layout orientation="vertical">
            <Text variant="subtitle2" className="cardsSchedule__card__title">
              {subject}
            </Text>
          </Layout>
          
          {subgroup && (
            <Text className="miniCapsule" variant="body" dimmed={true}>
              {subgroup}
            </Text>
          )}
        </Layout>
      </Layout>
    </CardBase>
  );
});

CardLesson.displayName = 'CardLesson';
