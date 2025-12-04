import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import { CardBase } from "./card";
import "./cardLesson.scss";


/**
 * Карточка занятия для расписания
 *
 * @param {string} room - Номер аудитории и корпус (например, "1 корпус, 302 кабинет")
 * @param {string} type - Тип занятия (например, "Лекция")
 * @param {string} subject - Название предмета
 * @param {string} [subgroup] - Подгруппа (опционально, например "2 п/г")
 * @param {boolean} [active=false] - Активное состояние (выделенная карточка)
 */

export const CardLesson = ({ room, type, subject, subgroup, active = false, className="", ...props }) => {
    return (
        <CardBase
            active={active}
            title={
                <Layout orientation="vertical">
                    <Text variant="body-large" dimmed={true}>
                        {room}
                    </Text>
                </Layout>
            }

            className="cardLesson"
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
};