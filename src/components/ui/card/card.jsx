import { useTheme } from "../themeContext/themeContext";
import { useCardView } from "../cardView/cardView";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import "./card.scss";
import UIComponent from "../UIComponent/UIComponent";

// BASE

/*

variant =>
	fill
	gradient
	transparent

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
	                         theme,
	                         variant = "fill",
	                         ai = false,
	                         colorScheme = "default",
	                         orientation,
	                         size = "compact",
	                         active = false,
	                         className = "",
	                         ...props
                         }) => {
	const { globalTheme } = useTheme();
	const currentTheme = theme || globalTheme;
	const { orientation: parentOrientation } = useCardView();
	const finalOrientation = orientation || parentOrientation || "horizontal";
	
	return (
		<UIComponent
			as="button"
			className={`card card__${variant} card__${variant}__${colorScheme} card__${finalOrientation} ${active ? 'card__active' : ''} card__${size} ${className}`}
			{...props}
			data-theme={currentTheme}
			data-active={active} // ✅ Исправлено: используем data- атрибут вместо активного
		>
			{typeof title === "string" ? (
				<Text variant="display" className="card__title">
					{title}
				</Text>
			) : (
				title
			)}
			<div className="card__additionalBlock">{children}</div>
		</UIComponent>
	)
}

// VARIANTS

export const CardStandart = ({
	                             title,
	                             additionalText,
	                             tip,
	                             element,
	                             
	                             className = "",
	                             dimmedTip = true,           // ← true = opacity: 0.5
	                             dimmedAdditionalText = false,
	                             ...props
                             }) => {
	
	return (
		<CardBase title={title} {...props} className={`cardGrade ${className}`}>
			<Layout space_between={true}>
				<Layout orientation="vertical" gap="5px">
					<Text variant="caption" style={{ opacity: dimmedTip ? 0.5 : 1 }}>{tip}</Text>
					<Text variant="title" style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}>{additionalText}</Text>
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
		
		<CardStandart title={gradeInfo.title} additionalText={subject} tip={tip}
		              colorScheme={gradeInfo.color} {...props}></CardStandart>
	)
}