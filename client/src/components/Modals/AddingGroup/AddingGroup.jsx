import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../../ui/icons/icons.jsx";

import WhoAreYou from "./WhoAreYou.jsx";
import YourCollege from "./yourCollege.jsx";
import YourGroup from "./yourGroup.jsx";
import SetGroupPassword from "./SetGroupPassword.jsx";
import { ConfirmPasswordGroup } from "./ConfirmPasswordGroup.jsx";
import { SaveFile } from "./SaveFile.jsx";
import CreateSubgroups from "./CreateSubgroups.jsx";
import EnterLastNames from "./EnterLastNames.jsx";
import GetStarted from "./GetStarted.jsx";
import OwnerChoose from "./AddingGroup.OwnerChoose.jsx";

import "./styles.scss";

const AddingGroup = ({ open, onClose }) => {
	// ----------------------
	// State для всей формы
	// ----------------------
	const [formData, setFormData] = useState({
		college: "",
		group: "",
		password: "",
		owner_uid: "",
		groupSize: 1,
		subgroups: [],
		lastNames: [],
	});

	const updateFormData = useCallback((field, value) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	}, []);

	// ----------------------
	// Фон модалки
	// ----------------------
	const applyModalBackground = useCallback((backgroundStyle = "") => {
		const modalElement = document.querySelector(
			".ui-component.layout.layout__vertical.modal__content.modalAutorization.modal--with-navigation"
		);
		if (modalElement) {
			modalElement.style.background = backgroundStyle;
			modalElement.style.minHeight = backgroundStyle ? "50vh" : "auto";
		}
	}, []);

	useEffect(() => {
		if (!open) {
			applyModalBackground("");
		}
	}, [open, applyModalBackground]);

	// ----------------------
	// Компоненты страниц с useMemo
	// ----------------------
	const memoizedPages = useMemo(() => ({
		main: WhoAreYou,
		yourCollege: YourCollege,
		yourGroup: YourGroup,
		setGroupPassword: SetGroupPassword,
		ConfirmPasswordGroup: ConfirmPasswordGroup,
		CreateSubgroups: CreateSubgroups,
		EnterLastNames: EnterLastNames,
		whoOwner: OwnerChoose,
		saveFile: SaveFile,
		getStarted: GetStarted,
	}), []);

	// ----------------------
	// Пропсы для каждого компонента
	// ----------------------
	const getPageProps = useCallback((pageName) => {
		const baseProps = {
			main: {},
			yourCollege: {
				college: formData.college,
				onCollegeChange: (value) => updateFormData("college", value)
			},
			yourGroup: {
				group: formData.group,
				onGroupChange: (value) => updateFormData("group", value)
			},
			setGroupPassword: {
				password: formData.password,
				onPasswordChange: (value) => updateFormData("password", value)
			},
			ConfirmPasswordGroup: {
				password: formData.password
			},
			CreateSubgroups: {
				subgroups: formData.subgroups,
				onSubgroupsChange: (value) => updateFormData("subgroups", value)
			},
			EnterLastNames: {
				groupSize: formData.groupSize,
				subgroups: formData.subgroups,
				lastNames: formData.lastNames,
				onLastNamesChange: (value) => updateFormData("lastNames", value),
				onGroupSize: (value) => updateFormData("groupSize", value)
			},
			whoOwner: {
				ownerUid: formData.owner_uid,
				lastNames: formData.lastNames,
				onLastNamesChange: (value) => updateFormData("lastNames", value),
				onOwnerUidChange: (value) => updateFormData("owner_uid", value)
			},
			saveFile: {
				formData,
				onSave: () => {
					const content = JSON.stringify(formData, null, 2);
					const blob = new Blob([content], { type: "application/json" });
					const url = URL.createObjectURL(blob);
					const a = document.createElement("a");
					a.href = url;
					a.download = `backup_${formData.group || "data"}_${new Date().toISOString().split("T")[0]}.json`;
					document.body.appendChild(a);
					a.click();
					document.body.removeChild(a);
					URL.revokeObjectURL(url);
				},
				applyModalBackground
			},
			getStarted: {
				onStart: onClose
			}
		};
		
		return baseProps[pageName] || {};
	}, [formData, updateFormData, applyModalBackground, onClose]);

	// ----------------------
	// Рендер с навигацией
	// ----------------------
	const renderWithNavigation = useCallback((PageComponent, pageProps, navigateTo, navigateBack, showSave = false, showBack = true, canGoBack) => {
		// Объединяем базовые пропсы с навигацией
		const finalProps = {
			...pageProps,
			navigateTo,
			navigateBack
		};
		
		return (
			<ContentView orientation="vertical" gap="40px">
				<Layout space_between={true}>
					{showBack && canGoBack ? (
						<Button
							onClick={navigateBack}
							borderRadiusVariant="capsule"
							variant="border"
							isFloating
							isNavigation
							icon={<ArrowLeftIcon />}
						>
							Назад
						</Button>
					) : (
						<Button
							onClick={onClose}
							borderRadiusVariant="capsule"
							variant="border"
							isFloating
							isNavigation
							icon={<CrossIcon />}
						>
							Отмена
						</Button>
					)}

					{showSave && (
						<Button
							borderRadiusVariant="capsule"
							variant="border"
							isFloating
							icon={<CheckIcon />}
						>
							Сохранить
						</Button>
					)}
				</Layout>
				<PageComponent {...finalProps} />
			</ContentView>
		);
	}, [onClose]);

	return (
		<Modal open={open} onClose={onClose} navigation initialView="main" className="modalAutorization">
			{({ navigateTo, navigateBack, currentView, canGoBack }) => {
				// Получаем нужный компонент и его пропсы
				const PageComponent = memoizedPages[currentView];
				if (!PageComponent) return null;
				
				const pageProps = getPageProps(currentView);
				
				// Настройки для каждого вида
				const viewConfigs = {
					main: { showSave: false, showBack: false },
					yourCollege: { showSave: false, showBack: true },
					yourGroup: { showSave: false, showBack: true },
					setGroupPassword: { showSave: false, showBack: true },
					ConfirmPasswordGroup: { showSave: false, showBack: true },
					CreateSubgroups: { showSave: true, showBack: true },
					EnterLastNames: { showSave: true, showBack: true },
					whoOwner: { showSave: true, showBack: true },
					saveFile: { showSave: false, showBack: true },
					getStarted: { showSave: false, showBack: true },
				};
				
				const config = viewConfigs[currentView] || { showSave: false, showBack: true };
				
				return renderWithNavigation(
					PageComponent,
					pageProps,
					navigateTo,
					navigateBack,
					config.showSave,
					config.showBack,
					canGoBack
				);
			}}
		</Modal>
	);
};

export default AddingGroup;