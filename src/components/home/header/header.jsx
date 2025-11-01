import "./header.scss";
import { HomeIcon, LockIcon, SettingsIcon, UserIcon } from "/src/components/ui/icons/icons.jsx";
import { NavLink } from "react-router-dom";

const Header = ({ theme = "light" }) => {
	const currentTheme = theme.toString().includes('dark') ? 'dark' : 'light';
	
	return (
		<header className={`header header__${currentTheme}`}>
			<div className="container">
				<div className="header__content">
					<div className="header__left">
						<NavLink to="/" className="header__home">
							<HomeIcon size="xlarge"/>
							Главная
						</NavLink>
						
						<NavLink to="/listOfSubjects" className="header__settings">
							<SettingsIcon size="xlarge" />
							Настройки
						</NavLink>
						
						<NavLink to="/PersonalAccount" className="header__journal">
							<LockIcon/>
						</NavLink>
						
						<NavLink to="/AdminPanel" className="header__journal">
							<UserIcon size="xlarge" />
						</NavLink>
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;