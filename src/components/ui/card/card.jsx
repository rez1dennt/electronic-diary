import { useTheme } from "../themeContext/themeContext";
import { useCardView } from "../cardView/cardView";
import { Layout } from "../layout/layout";
import "./card.scss";

// BASE

/*

variant => 
    fill
    gradient

colorScheme => (from variables.scss)
    green;
    red:;
    blue;
    yellow;
    orange;
    purple;
    black;
    darkgrey;
    white;
    gray;
    dark-bg;

    and more...

orientation => 
    horizontal
    vertical

size => 
    compact
    wide
    auto

*/

export const CardBase = ({
    title,
    children,
    icon,
    theme,
    variant = "fill",
    ai = false,
    colorScheme = "default",
    orientation,
    size = "compact",
    ...props
    }) => {
    const { globalTheme } = useTheme();
    const currentTheme = theme || globalTheme;
    const { orientation: parentOrientation } = useCardView();
    const finalOrientation = orientation || parentOrientation || "horizontal";

    return (
      <div
        className={`card card__${variant} card__${variant}__${colorScheme} card__${finalOrientation} card__${size}`}
        {...props}
        data-theme={currentTheme}
      >
          
          <span className="card__title">{title}</span>
          
          <div className="card__bottom">
              <div className="card__additionalBlock">{children}</div>
              {icon && <div className="card__icon">{icon}</div>}
          </div>
      
      
      </div>
    )
}

// VARIANTS

export const CardStandart = ({
                                 title,
                                 additionalText,
                                 tip,
                                 element,
                                 
                                 dimmedTip = true,           // ← true = opacity: 0.5
                                 dimmedAdditionalText = false,
    ...props
}) => {

    return (
        <CardBase title={title} {...props} className="cardGrade">
            <Layout space_between={true}>
                <Layout orientation="vertical" gap="5px">
                    <span className="cardGrade_Tip" style={{ opacity: dimmedTip ? 0.5 : 1 }}>{tip}</span>
                    <span className="cardGrade_AdditionalText" style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}>{additionalText}</span>
                </Layout>
                {element}
            </Layout>
        </CardBase>
    )
}


export const CardGrade = ({ grade = '', subject, tip, ...props }) => {
    const gradeMap = {
        '5': { title: 'Отлично', color: 'green' },
        '4': { title: 'Хорошо', color: 'orange' },
        '3': { title: 'Тройка', color: 'yellow' },
        '2': { title: 'Плохо', color: 'red' },
        'н': { title: 'Не был', color: 'red' },
        '': { title: 'Нет оценки', color: 'default' },
        'з': { title: 'Зачёт', color: 'green' },
        'нз': { title: 'Незачёт', color: 'red' },
        'б': { title: 'Болеет', color: 'blue' },
        'у': { title: 'Отсуствует', color: 'purple' }
    };

    const gradeInfo = gradeMap[grade] || { title: grade, color: 'default' };

    return (

        <CardStandart title={gradeInfo.title} additionalText={subject} tip={tip} colorScheme={gradeInfo.color} { ...props }></CardStandart>
    )
}