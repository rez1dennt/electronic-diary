import { useLocation } from "react-router-dom";
import "./App.scss";

import { NotificationsRenderer } from "./components/ui/NotificationView/NotificationRender.jsx";
import { ContextMenuProvider } from "./context/ContextMenuContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import { ScrollProvider } from "./context/ScrollContext.jsx";

import { useScrollRestoration } from "./hook/useScrollRestoration.jsx";

import NavigationDesktop from "./components/ui/NavigationDesktop/NavigationDesktop";
import { useMedia } from './hook/useMedia.jsx';

import { FabContextProvider } from "./context/fabContext.jsx";

import Router from "./components/utils/router.jsx";

import { NavbarProvider } from "./context/NavigationContext.jsx";
import { GroupNavigationProvider } from "./context/GroupNavigationContext.jsx";
import { Navbar } from "./components/ui/NavigationMobile/NavigationMobile.jsx";


// import { NavigationRouterPlugin } from "./components/utils/navigation/navigationRouterPlugin.jsx";
// import "./components/utils/navigation/nrp.config.jsx";
 

const HIDE_NAV_PATHS = [
	"/login",
];

const AppContent = () => {
	// Если скролл внутри контейнера с overflow, передай селектор, например '#page-container'
	useScrollRestoration(); // или useScrollRestorationFull("#page-container");
	const location = useLocation();

	const isMobile = useMedia('(max-width: 1023px)');

	const hideNavigation = HIDE_NAV_PATHS.some((path) =>
		location.pathname.startsWith(path)
	);
	
	return (
			<NotificationProvider>
				<NotificationsRenderer/>
					<GroupNavigationProvider>
					<NavbarProvider>
						<ContextMenuProvider>
							<FabContextProvider>
								{!hideNavigation && (
									isMobile ? <Navbar /> : <NavigationDesktop />
								)}


								<Router />
							</FabContextProvider>
						</ContextMenuProvider>
					</NavbarProvider>
					</GroupNavigationProvider>
			</NotificationProvider>
	);
};

const App = () => (
	
			<ScrollProvider>
				<AppContent />
			</ScrollProvider>
);

export default App;
