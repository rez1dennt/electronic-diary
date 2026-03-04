import { useState, useCallback, useEffect } from "react";

import Grades from "../components/home/grades/grades.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import MyDocuments from "../components/home/MyDocuments/MyDocuments.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";

import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";

import { useNavbar } from "../context/NavigationContext.jsx";
import { useMedia } from "../hook/useMedia.jsx";

const Home = () => {
	const isMobile = useMedia("(max-width: 768px)");
	const [isGradesFocus, setIsGradesFocus] = useState(false);

	const openGradesFocus = useCallback(() => {
		setIsGradesFocus(true);
	}, []);

	const closeGradesFocus = useCallback(() => {
		setIsGradesFocus(false);
	}, []);

	const { registerAction, unregisterAction, setMode } = useNavbar();

	// =========================
	// 🔹 Navbar actions
	// =========================
	useEffect(() => {
		registerAction("home.closeGradeView", () => {
			closeGradesFocus();
			setMode("default");
		});

		return () => {
			unregisterAction("home.closeGradeView");
		};
	}, [registerAction, unregisterAction, closeGradesFocus, setMode]);

	const handleGrade = useCallback(() => {
		setMode("gradeView");
		openGradesFocus();
	}, [setMode, openGradesFocus]);

	return (
		<ContentView orientation="vertical" gap="60px" hasBlur={false} isPage>
			<Layout orientation="vertical" className="no-content-view" gap="60px">
				<Grades
					onFocusOpen={isMobile ? handleGrade : () => { }}
					onFocusClose={closeGradesFocus}
					isFocus={isGradesFocus}
				/>

				<HomeTimeTable className={isGradesFocus ? "hidden" : ""} />
				<MyDocuments className={isGradesFocus ? "hidden" : ""} />
				<HomeWork className={isGradesFocus ? "hidden" : ""} />
				<Notifications className={isGradesFocus ? "hidden" : ""} />
			</Layout>
		</ContentView>
	);
};

export default Home;