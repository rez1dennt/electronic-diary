// ModalAutorizationIntoApp.jsx
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import CreateSubgroups from "./CreateSubgroups.jsx";
import MainPage from "./MainPage.jsx";
import WhoAreYou from "./WhoAreYou.jsx";
import YourCollege from "./yourCollege.jsx";
import YourGroup from "./yourGroup.jsx";
import SetGroupPassword from "./setGroupPassword.jsx";
import {ConfirmPasswordGroup} from "./ConfirmPasswordGroup.jsx";
import {SaveFile} from "./SaveFile.jsx";
import { GroupSize } from "./GroupSize.jsx";
import EnterLastNames from "./EnterLastNames.jsx";
import GetStarted from "./GetStarted.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../ui/icons/icons.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import React, { useMemo, useState, useRef, useCallback } from 'react';

import "./styles.scss"

const ModalAutorizationIntoApp = ({ open, onClose }) => {
	// Храним все данные форм
	const [formData, setFormData] = useState({
		college: '',
		group: '',
		password: '',
		groupSize: '',
		subgroups: [],
		lastNames: [],
	});
	
	const updateFormData = (field, value) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};
	
	// Ref для хранения функции применения фона
	const applyBackgroundRef = useRef(() => {});
	
	// Функция для применения/очистки фона
	const applyModalBackground = useCallback((backgroundStyle = '') => {
		const modalElement = document.querySelector('.ui-component.layout.layout__vertical.modal__content.modalAutorization.modal--with-navigation');
		if (modalElement) {
			modalElement.style.background = backgroundStyle;
			modalElement.style.minHeight = backgroundStyle ? '50vh' : 'auto';
		}
	}, []);
	
	// Сохраняем функцию в ref
	React.useEffect(() => {
		applyBackgroundRef.current = applyModalBackground;
	}, [applyModalBackground]);
	
	// Очищаем фон при закрытии модалки
	React.useEffect(() => {
		if (!open) {
			applyModalBackground('');
		}
	}, [open, applyModalBackground]);
	
	// Создаем компоненты с переданными данными
	const memoizedPages = useMemo(() => ({
		main: <MainPage />,
		whoAreYou: <WhoAreYou />,
		yourCollege: <YourCollege
			college={formData.college}
			onCollegeChange={(value) => updateFormData('college', value)}
		/>,
		yourGroup: <YourGroup
			group={formData.group}
			onGroupChange={(value) => updateFormData('group', value)}
		/>,
		setGroupPassword: <SetGroupPassword
			password={formData.password}
			onPasswordChange={(value) => updateFormData('password', value)}
		/>,
		ConfirmPasswordGroup: <ConfirmPasswordGroup
			password={formData.password}
		/>,
		groupSize: <GroupSize
			groupSize={formData.groupSize}
			onGroupSizeChange={(value) => updateFormData('groupSize', value)}
		/>,
		CreateSubgroups: <CreateSubgroups
			groupSize={formData.groupSize}
			subgroups={formData.subgroups}
			onSubgroupsChange={(value) => updateFormData('subgroups', value)}
		/>,
		EnterLastNames: <EnterLastNames
			groupSize={formData.groupSize}
			subgroups={formData.subgroups}
			onLastNamesChange={(value) => updateFormData('lastNames', value)}
		/>,
		saveFile: <SaveFile
			formData={formData}
			onSave={() => {
				// Логика сохранения файла
				const fileContent = JSON.stringify(formData, null, 2);
				const blob = new Blob([fileContent], { type: 'application/json' });
				const url = URL.createObjectURL(blob);
				
				const a = document.createElement('a');
				a.href = url;
				a.download = `backup_${formData.group || 'data'}_${new Date().toISOString().split('T')[0]}.json`;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				URL.revokeObjectURL(url);
				
			
			}}
			applyModalBackground={applyModalBackground}
		/>,
		getStarted: <GetStarted
			onStart={() => {
				onClose()
				
			}}
		/>
		
	}), [formData, applyModalBackground]);
	
	return (
		<Modal
			open={open}
			onClose={onClose}
			navigation={true}
			initialView="main"
			className="modalAutorization"
		>
			{({ navigateTo, navigateBack, currentView, canGoBack }) => {
				
				const renderWithNavigation = (content, showSave = false, showBack = true) => (
					<ContentView orientation="vertical" gap="40px">
						<Layout space_between={true}>
							{showBack && canGoBack ? (
								<Button
									onClick={navigateBack}
									borderRadiusVariant="capsule"
									variant="border"
									isFloating={true}
									isNavigation={true}
									icon={<ArrowLeftIcon />}
								>
									Назад
								</Button>
							) : (
								<Button
									onClick={onClose}
									borderRadiusVariant="capsule"
									variant="border"
									isFloating={true}
									isNavigation={true}
									icon={<CrossIcon />}
								>
									Отмена
								</Button>
							)}
							{showSave && (
								<Button
									borderRadiusVariant="capsule"
									variant="border"
									isFloating={true}
									disabled={false}
									icon={<CheckIcon />}
								>
									Сохранить
								</Button>
							)}
						</Layout>
						
						{content}
					</ContentView>
				);
				
				const views = {
					main: renderWithNavigation(
						React.cloneElement(memoizedPages.main, { navigateTo }),
						false,
						false
					),
					whoAreYou: renderWithNavigation(
						React.cloneElement(memoizedPages.whoAreYou, { navigateTo, navigateBack })
					),
					yourCollege: renderWithNavigation(
						React.cloneElement(memoizedPages.yourCollege, { navigateTo, navigateBack })
					),
					yourGroup: renderWithNavigation(
						React.cloneElement(memoizedPages.yourGroup, { navigateTo, navigateBack })
					),
					setGroupPassword: renderWithNavigation(
						React.cloneElement(memoizedPages.setGroupPassword, { navigateTo, navigateBack })
					),
					ConfirmPasswordGroup: renderWithNavigation(
						React.cloneElement(memoizedPages.ConfirmPasswordGroup, { navigateTo, navigateBack })
					),
					groupSize: renderWithNavigation(
						React.cloneElement(memoizedPages.groupSize, {navigateTo,navigateBack})
					),
					CreateSubgroups: renderWithNavigation(
						React.cloneElement(memoizedPages.CreateSubgroups, {navigateTo, navigateBack})
					),
					EnterLastNames: renderWithNavigation(
						React.cloneElement(memoizedPages.EnterLastNames, { navigateTo, navigateBack })
					),
					saveFile: renderWithNavigation(
						React.cloneElement(memoizedPages.saveFile, { navigateTo, navigateBack })
					),
					getStarted: renderWithNavigation(
						React.cloneElement(memoizedPages.getStarted, { navigateTo, navigateBack }),
						false,
						false // На финальном экране не показываем "Назад"
					)
				};
				
				return views[currentView] || null;
			}}
		</Modal>
	);
}

export default ModalAutorizationIntoApp;