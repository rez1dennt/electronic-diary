// ModalRegistration.jsx
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import React, { useState, useMemo } from "react";

import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { CrossIcon, ArrowLeftIcon } from "../../ui/icons/icons.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import ModalAlternativeSignIn from "../ModalSignIn/ModalAlternativeSignIn.jsx";
import ModalSign from "../ModalSignIn/ModalSign.jsx";

import RegisterEmail from "./RegisterEmail.jsx";
import RegisterPassword from "./RegisterPassword.jsx";
import RegisterPasswordConfirm from "./RegisterPasswordConfirm.jsx";
import RegisterCheckEmail from "./RegisterCheckEmail.jsx";

const ModalRegistration = ({ open, onClose }) => {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		role: "",
	});
	
	const [isEmailTaken, setIsEmailTaken] = useState(false);
	
	const updateFormData = (field, value) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};
	
	
	const checkEmail = (email) => {
		setIsEmailTaken(email === "test@test.com"); // только для теста
	};
	
	const memoizedPages = useMemo(() => ({
		main: (
			<ModalSign
				email={formData.email}
				password={formData.password}
				onEmailChange={value => updateFormData("email", value)}
				onPasswordChange={value => updateFormData("password", value)}
			/>
		),
		
		AlternativeSignIn: (
			<ModalAlternativeSignIn />
		),
		
		RegisterEmail: (
			<RegisterEmail
				email={formData.email}
				onEmailChange={value => {
					updateFormData("email", value);
					checkEmail(value);
				}}
				isEmailTaken={isEmailTaken}
			/>
		),
		
		RegisterPassword: (
			<RegisterPassword
				password={formData.password}
				onPasswordChange={value => updateFormData("password", value)}
			/>
		),
		
		RegisterPasswordConfirm: (
			<RegisterPasswordConfirm
				password={formData.password}
			/>
		),
		
		RegisterCheckEmail: (
			<RegisterCheckEmail
				email={formData.email}
			/>
		),
		
	}), [formData, isEmailTaken]);
	
	return (
		<Modal
			open={open}
			onClose={onClose}
			navigation={true}
			initialView="main"
			className="modalRegistration"
		>
			{({ navigateTo, navigateBack, currentView, canGoBack }) => {
				
				const renderWithNavigation = (content, showBack = true) => (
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
									Закрыть
								</Button>
							)}
						</Layout>
						
						{content}
					</ContentView>
				);
				
				const views = {
					main: renderWithNavigation(
						React.cloneElement(memoizedPages.main, { navigateTo })
					),
					AlternativeSignIn: renderWithNavigation(
						React.cloneElement(memoizedPages.AlternativeSignIn, { navigateTo })
					),
					RegisterEmail: renderWithNavigation(
						React.cloneElement(memoizedPages.RegisterEmail, { navigateTo })
					),
					
					RegisterPassword: renderWithNavigation(
						React.cloneElement(memoizedPages.RegisterPassword, { navigateTo })
					),
					
					RegisterPasswordConfirm: renderWithNavigation(
						React.cloneElement(memoizedPages.RegisterPasswordConfirm, { navigateTo })
					),
					
					RegisterCheckEmail: renderWithNavigation(
						memoizedPages.RegisterCheckEmail,
						false
					),
				};
				
				return views[currentView] || null;
			}}
		</Modal>
	);
};

export default ModalRegistration;
