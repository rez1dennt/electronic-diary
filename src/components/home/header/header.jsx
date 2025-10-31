import "./header.scss";
import { NavLink } from "react-router-dom";

const Header = ({ theme }) => {
	return (
		<header className={`header header__${theme}`}>
			<div className="container">
				<div className="header__content">
					<div className="header__left">``
						<NavLink to="/" className="header__home">
							<svg width="27" height="23" viewBox="0 0 27 23" fill="none" xmlns="http://www.w3.org/2000/svg">
								<path d="M0.643555 11.8057L13.1436 1.30566L25.6436 11.8057" stroke="currentColor" strokeWidth="2"/>
								<path d="M5.64355 7.80566V21.3057H20.6436V2.30566" stroke="currentColor" strokeWidth="2"/>
								<rect x="10.6436" y="12.3057" width="5" height="8" fill="currentColor"/>
							</svg>
							Главная
						</NavLink>
						
						<NavLink to="/listOfSubjects" className="header__settings">
							<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
								<circle cx="11" cy="11" r="3" stroke="currentColor" strokeWidth="2"/>
								<path d="M2.75 19.0928L5.34272 16.5" stroke="currentColor" strokeWidth="2"/>
								<circle cx="10.9997" cy="10.9997" r="8.16667" stroke="currentColor" strokeWidth="2"/>
								<path d="M11 0V3.66667" stroke="currentColor" strokeWidth="2"/>
								<path d="M2.75 2.75L5.34272 5.34272" stroke="currentColor" strokeWidth="2"/>
								<path d="M19.0928 2.75L16.5 5.34272" stroke="currentColor" strokeWidth="2"/>
								<path d="M19.0928 19.0928L16.5 16.5" stroke="currentColor" strokeWidth="2"/>
								<path d="M22 11L19.25 11" stroke="currentColor" strokeWidth="2"/>
								<path d="M2.75 11L0 11" stroke="currentColor" strokeWidth="2"/>
								<path d="M11 19.25V22" stroke="currentColor" strokeWidth="2"/>
							</svg>
							Настройки
						</NavLink>
						
						<button className="header__journal">
							<svg width="25" height="29" viewBox="0 0 25 29" fill="none" xmlns="http://www.w3.org/2000/svg">
								<path d="M17.5 20.0522L3.5 23.8032V5.05451L17.5 1.30322V20.0522Z" stroke="currentColor"
								      strokeWidth="2"/>
								<path d="M7.5 27.3032L21.5 23.5522V4.80322" stroke="currentColor" strokeWidth="2"/>
								<path d="M6.5 9.80322L14.5 7.80322" stroke="currentColor" strokeWidth="2"/>
								<path d="M6.5 13.8032L14.5 11.8032" stroke="currentColor" strokeWidth="2"/>
								<path d="M6.5 17.8032L14.5 15.8032" stroke="currentColor" strokeWidth="2"/>
							</svg>
						</button>
					</div>
					
					<div className="header__right">
						<button className="header__search">
							<svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
								<circle cx="8.5" cy="8.5" r="7.5" stroke="currentColor" strokeWidth="2"/>
								<path d="M20 20L14 14" stroke="currentColor" strokeWidth="2"/>
							</svg>
							Найти оценки
						</button>
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;
