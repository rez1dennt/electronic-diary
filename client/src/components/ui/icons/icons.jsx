import "./icons.scss";
import {useId} from "react";
import UIComponent from "../UIComponent/UIComponent";

// Base Object for Icon
/*
color => (from scss)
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

size => 
	small
	medium
	large
	xlarge

*/

export const IconBase = ({
	children,
	viewBox = "0 0 24 24",
	color = "black",
	size = "medium",
	className = "",
	colored=false,
	...props
}) => {
	return (
		<UIComponent
			as="svg"
			viewBox={viewBox}
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={`icon icon__${color} icon__${size} ${colored ? "colored" : ""} ${className}`}
			{...props}
		>
			{children}

		</UIComponent>
	);
};

export const TelegramLogo = (props) => {
	return (
		<IconBase className="telegram" color="" viewBox="0 0 21 19" {...props}>
			<path fill-rule="evenodd" clip-rule="evenodd" d="M1.40927 7.78687C6.91218 5.2342 10.5817 3.55133 12.4177 2.73824C17.6599 0.41673 18.7492 0.0134583 19.4592 0.000141981C19.6154 -0.00278679 19.9645 0.038417 20.1907 0.233809C20.3816 0.398794 20.4342 0.621665 20.4593 0.778089C20.4845 0.934512 20.5158 1.29085 20.4909 1.56928C20.2068 4.74726 18.9776 12.4594 18.3523 16.0188C18.0876 17.5249 17.5666 18.0299 17.0622 18.0793C15.966 18.1867 15.1336 17.308 14.0719 16.5669C12.4105 15.4074 11.4719 14.6856 9.85926 13.5541C7.99555 12.2465 9.20371 11.5278 10.2658 10.3532C10.5438 10.0459 15.3737 5.36845 15.4672 4.94413C15.4789 4.89107 15.4897 4.69325 15.3793 4.5888C15.269 4.48435 15.1061 4.52007 14.9885 4.54848C14.8219 4.58874 12.1678 6.45651 7.02624 10.1518C6.27288 10.7026 5.59052 10.9709 4.97914 10.9569C4.30515 10.9413 3.00866 10.5511 2.04485 10.2175C0.862701 9.8084 -0.0768473 9.59209 0.00496632 8.89725C0.0475799 8.53534 0.51568 8.16521 1.40927 7.78687Z" fill="black" />
		</IconBase>
	)
}

export const VKLogo = (props) => {
	return (
		<IconBase className="vk" color="" viewBox="0 0 22 22" {...props}>
			<path fill-rule="evenodd" clip-rule="evenodd" d="M1.54648 1.54648C0 3.09295 0 5.58197 0 10.56V11.44C0 16.418 0 18.907 1.54648 20.4535C3.09295 22 5.58197 22 10.56 22H11.44C16.418 22 18.907 22 20.4535 20.4535C22 18.907 22 16.418 22 11.44V10.56C22 5.58197 22 3.09295 20.4535 1.54648C18.907 0 16.418 0 11.44 0H10.56C5.58197 0 3.09295 0 1.54648 1.54648ZM3.71253 6.69171C3.8317 12.4117 6.69167 15.8492 11.7058 15.8492H11.9901V12.5767C13.8326 12.76 15.2258 14.1075 15.785 15.8492H18.3884C17.6734 13.2459 15.7941 11.8067 14.6208 11.2567C15.7941 10.5784 17.4441 8.92838 17.8383 6.69171H15.4732C14.9599 8.50671 13.4384 10.1567 11.9901 10.3125V6.69171H9.62499V13.035C8.15832 12.6684 6.30669 10.89 6.22419 6.69171H3.71253Z" fill="black" />
		</IconBase>
	)
}

export const MaxLogo = ({ className = "", ...props }) => {
	return (
		// <IconBase className="max" color="" viewBox="0 0 22 22" {...props}>
		// 	<path fill-rule="evenodd" clip-rule="evenodd" d="M11.2373 21.9372C9.07526 21.9372 8.07335 21.6207 6.33317 20.3544C5.22579 21.7789 1.7349 22.8922 1.58725 20.9876C1.58725 19.5578 1.26558 18.3496 0.912272 17.0306C0.479866 15.4056 0 13.596 0 10.9739C0 4.71139 5.11505 0 11.1793 0C17.2435 0 22 4.9488 22 11.0372C22 17.1256 17.0959 21.9425 11.2373 21.9425M11.3269 5.41836C8.37392 5.26535 6.06951 7.31768 5.56328 10.536C5.14142 13.2003 5.89022 16.445 6.52828 16.6138C6.82886 16.6877 7.59875 16.0651 8.07335 15.585C8.85379 16.0968 9.75024 16.4872 10.7469 16.54C13.7737 16.6982 16.4578 14.3241 16.6213 11.2799C16.6792 9.80503 16.1574 8.36615 15.1678 7.27151C14.1782 6.17687 12.7995 5.51354 11.3269 5.42363" fill="black" />
		// </IconBase>
		<div className={`icon max colored image-icon ${className}`.trim()} {...props}>

		</div>
	)
}

export const LoadIcon = (props) => {
	return (
		<IconBase color="loading" viewBox="0 0 17 18" {...props}>
			<path d="M14.9869 13.8648C14.0711 14.9919 12.8557 15.8376 11.4805 16.3046C10.1054 16.7716 8.6263 16.8409 7.21349 16.5046C5.80068 16.1682 4.51151 15.4399 3.49426 14.4034C2.47701 13.3669 1.77301 12.0643 1.46324 10.6454C1.15347 9.22658 1.25051 7.74909 1.7432 6.38292C2.23589 5.01676 3.10422 3.81742 4.2483 2.92287C5.39238 2.02831 6.76574 1.47488 8.2104 1.32623C9.65506 1.17758 11.1123 1.43975 12.4146 2.08258" stroke="#292D32" stroke-width="2.57143" stroke-linecap="round" />
		</IconBase>
	)
}

export const MetkaLogoInverted = (props) => {
	return (
		<IconBase viewBox="0 0 27 27" className="logo" {...props}>
			<path d="M27 27H0V24.1554L9.84939 14.3061V21.9598L16.3711 24.5621L13.6294 21.9598C16.2942 24.4889 16.369 24.5601 16.3711 24.5621L16.3713 24.5617C16.3715 24.5615 16.3719 24.5613 16.3723 24.561C16.373 24.5602 16.374 24.5591 16.3754 24.5576C16.3781 24.5547 16.3822 24.5504 16.3876 24.5447C16.3984 24.5333 16.4145 24.5162 16.4356 24.4939C16.4778 24.4494 16.5402 24.3837 16.6208 24.2987C16.782 24.1288 17.0162 23.8817 17.3083 23.5734C17.8925 22.9568 18.7088 22.0947 19.6371 21.1124C21.492 19.1494 23.8004 16.6996 25.599 14.7697C25.9489 14.3942 26.426 13.8907 27 13.2897V27Z" fill="#292D32"/>
			<path d="M27 2.40136C24.03 5.46295 21.311 8.28212 20.0683 9.61561C19.2585 10.4846 18.3421 11.4619 17.4095 12.4539V5.18018L10.9566 2.50736L0 13.464V0H27V2.40136Z" fill="#292D32"/>
		</IconBase>

	);
}

// ICONS

export const LockIcon = (props) => (
	<IconBase viewBox="0 0 14 19" {...props}>
		<rect y="7.86035" width="14" height="11" fill="#1C1C1C" />
		<rect x="3.45801" y="1" width="7" height="8" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const CheckIcon = (props) => (
	<IconBase viewBox="0 0 18 15" {...props}>
		<path d="M0.737305 7.16016L6.2373 13.1602L17.2373 0.660156" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const InfoIcon = (props) => (
	<IconBase viewBox="0 0 7 13" {...props}>
		<path d="M3.5 12.5V4" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M3 4V5.5H0V4H3Z" fill="#1C1C1C" />
		<path d="M3 11V12.5H0V11H3Z" fill="#1C1C1C" />
		<path d="M7 11V12.5H4V11H7Z" fill="#1C1C1C" />
		<circle cx="3.5" cy="1.5" r="1.5" fill="#1C1C1C" />
	</IconBase>
);

export const SelectIcon = (props) => (
	<IconBase viewBox="0 0 17 16" {...props}>
		<rect width="6" height="6" rx="3" fill="#1C1C1C" />
		<rect x="1" y="11" width="4" height="4" rx="2" stroke="#1C1C1C" strokeWidth="2" />
		<rect x="7.95801" y="1.97949" width="9" height="2" fill="#1C1C1C" />
		<rect x="7.95801" y="11.9795" width="9" height="2" fill="#1C1C1C" />
	</IconBase>
);

export const HamburgerIcon = (props) => (
	<IconBase viewBox="0 0 17 16" {...props}>
		<rect x="0.958008" y="2.5" width="15" height="2" fill="#1C1C1C" />
		<rect x="0.958008" y="12.5" width="15" height="2" fill="#1C1C1C" />
		<rect x="0.958008" y="7.5" width="15" height="2" fill="#1C1C1C" />
	</IconBase>
);

export const CrownIcon = (props) => (
	<IconBase viewBox="0 0 26 19" {...props}>
		<rect y="13.4121" width="25" height="5.58824" fill="#1C1C1C" />
		<rect y="5.58789" width="25" height="5.58824" fill="#1C1C1C" />
		<rect width="6" height="5.58824" fill="#1C1C1C" />
		<rect x="9" width="7" height="5.58824" fill="#1C1C1C" />
		<rect x="19" width="6" height="5.58824" fill="#1C1C1C" />
	</IconBase>
);

export const TrashIcon = (props) => (
	<IconBase viewBox="0 0 29 32" {...props}>
		<rect x="5" y="7.5" width="18" height="23" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M9 10.5V27.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M14 10.5V27.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M19 10.5V27.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M0 7L28 7" stroke="#1C1C1C" strokeWidth="2" />
		<rect x="9" y="1" width="10" height="6" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const HomeIcon = (props) => (
	<IconBase viewBox="0 0 27 25" {...props}>
		<path d="M0.643555 13L13.1436 2.5L25.6436 13" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M5.64355 9V22.5H20.6436V3.5" stroke="#1C1C1C" strokeWidth="2" />
		<rect x="10.6436" y="13.5" width="5" height="8" fill="#1C1C1C" />
	</IconBase>
);

export const UserIcon = (props) => (
	<IconBase viewBox="0 0 25 25" {...props}>
		<circle cx="12.458" cy="7.25" r="3.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M12.5 13.25C16.6421 13.25 20 16.6079 20 20.75V21.25H5V20.75C5 16.6079 8.35786 13.25 12.5 13.25Z"
			stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const JournalIcon = (props) => (
	<IconBase viewBox="0 0 25 25" {...props}>
		<path d="M14.0008 16.0417L2.80078 19.0425V4.04351L14.0008 1.04248V16.0417Z"
			stroke="#1C1C1C"
			strokeWidth="1.6" />
		<path d="M6 21.8423L17.2 18.8415V3.84229"
			stroke="#1C1C1C"
			strokeWidth="1.6" />
		<path d="M5.19922 7.84268L11.5992 6.24268"
			stroke="#1C1C1C"
			strokeWidth="1.6" />
		<path d="M5.19922 11.0424L11.5992 9.44238"
			stroke="#1C1C1C"
			strokeWidth="1.6" />
		<path d="M5.19922 14.2426L11.5992 12.6426"
			stroke="#1C1C1C"
			strokeWidth="1.6" />
	</IconBase>
);
export const SettingsIcon = (props) => (
	<IconBase viewBox="0 0 25 25" {...props}>
		<circle cx="12.5" cy="12.5" r="3" stroke="#191919" strokeWidth="2" />
		<path d="M4.25 20.5928L6.84272 18" stroke="#1C1C1C" strokeWidth="2" />
		<circle cx="12.4997" cy="12.4997" r="8.16667" stroke="#191919" strokeWidth="2" />
		<path d="M12.5 1.5V5.16667" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M4.25 4.25L6.84272 6.84272" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M20.5928 4.25L18 6.84272" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M20.5928 20.5928L18 18" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M23.5 12.5L20.75 12.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M4.25 12.5L1.5 12.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M12.5 20.75V23.5" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const SearchIcon = (props) => (
	<IconBase viewBox="0 0 25 25" {...props}>
		<circle cx="11" cy="11" r="7.5" stroke="#1C1C1C" strokeWidth="2" />
		<path d="M22.5 22.5L16.5 16.5" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const InfoCircleIcon = (props) => (
	<IconBase viewBox="0 0 17 17" {...props}>
		<path
			d="M8.5 0C13.1944 0 17 3.80558 17 8.5C17 13.1944 13.1944 17 8.5 17C3.80558 17 0 13.1944 0 8.5C0 3.80558 3.80558 0 8.5 0ZM5.70801 7.46582H7.73828V11.9307H5.70801V13.1484H7.73828V13.1494H9.36133V13.1484H11.3916V11.9307H9.36133V6.24805H5.70801V7.46582ZM8.5498 3C7.87723 3 7.33208 3.54521 7.33203 4.21777C7.33203 4.89038 7.8772 5.43555 8.5498 5.43555C9.22235 5.43548 9.76758 4.89033 9.76758 4.21777C9.76753 3.54525 9.22232 3.00007 8.5498 3Z"
			fill="#1C1C1C" />
	</IconBase>
);

export const ChevronDownIcon = (props) => (
	<IconBase viewBox="0 0 13 9" {...props}>
		<path d="M0.737305 0.675781L6.2373 6.67578L11.7373 0.675781" stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const ArrowLeftIcon = (props) => (
	<IconBase viewBox="0 0 21 17" {...props}>
		<path d="M9.46191 0.729492L1.46191 8.22949M1.46191 8.22949L9.46191 15.7295M1.46191 8.22949H20.9619" stroke="#1C1C1C"
			strokeWidth="2" />
	</IconBase>
);

export const ArrowRightIcon = (props) => (
	<IconBase viewBox="0 0 23 18" {...props}>
		<path d="M12.42 16.9883L21.06 8.88828M21.06 8.88828L12.42 0.788281M21.06 8.88828L0 8.88828" stroke="#1C1C1C"
			strokeWidth="2.16" />
	</IconBase>
);

export const ArrowUpIcon = ({ className = "", ...props }) => (
	<ArrowRightIcon className={`arrow-icon-up ${className}`.trim()} {...props}></ArrowRightIcon>
);

export const ArrowDownIcon = ({ className = "", ...props }) => (
	<ArrowRightIcon className={`arrow-icon-down ${className}`.trim()} {...props}></ArrowRightIcon>
);

export const PlusIcon = (props) => (
	<IconBase viewBox="0 0 25 25" {...props}>
		<path
			d="M1.97967 11.9998L11.9994 11.9999M11.9994 11.9999L11.9998 1.97979M11.9994 11.9999L11.9998 22.0203M11.9994 11.9999L22.0191 11.9997"
			stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const CrossIcon = (props) => (
	<IconBase viewBox="0 0 18 18" {...props}>
		<path
			d="M0.707322 0.707031L8.70681 8.70673M8.70681 8.70673L16.707 0.707136M8.70681 8.70673L0.707031 16.707M8.70681 8.70673L16.7065 16.7061"
			stroke="#1C1C1C" strokeWidth="2" />
	</IconBase>
);

export const FileIcon = (props) => (
	<IconBase viewBox="0 0 14 18" {...props}>
		<path d="M6.50098 1L9.2002 4.59961L9.20898 4.6123L9.21875 4.625L13 9.35156V17H1V1H6.50098Z" stroke="#1C1C1C"
			strokeWidth="2" />
	</IconBase>
);

export const TelegramIcon = (props) => (
  <IconBase viewBox="0 0 21 19" {...props}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.40927 7.78687C6.91218 5.2342 10.5817 3.55133 12.4177 2.73824C17.6599 0.41673 18.7492 0.0134583 19.4592 0.000141981C19.6154 -0.00278679 19.9645 0.038417 20.1907 0.233809C20.3816 0.398794 20.4342 0.621665 20.4593 0.778089C20.4845 0.934512 20.5158 1.29085 20.4909 1.56928C20.2068 4.74726 18.9776 12.4594 18.3523 16.0188C18.0876 17.5249 17.5666 18.0299 17.0622 18.0793C15.966 18.1867 15.1336 17.308 14.0719 16.5669C12.4105 15.4074 11.4719 14.6856 9.85926 13.5541C7.99555 12.2465 9.20371 11.5278 10.2658 10.3532C10.5438 10.0459 15.3737 5.36845 15.4672 4.94413C15.4789 4.89107 15.4897 4.69325 15.3793 4.5888C15.269 4.48435 15.1061 4.52007 14.9885 4.54848C14.8219 4.58874 12.1678 6.45651 7.02624 10.1518C6.27288 10.7026 5.59052 10.9709 4.97914 10.9569C4.30515 10.9413 3.00866 10.5511 2.04485 10.2175C0.862701 9.8084 -0.0768473 9.59209 0.00496632 8.89725C0.0475799 8.53534 0.51568 8.16521 1.40927 7.78687Z"
      fill="#2BABEE"
    />
  </IconBase>
);

export const VkIcon = (props) => (
  <IconBase viewBox="0 0 22 22" {...props}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.54648 1.54648C0 3.09295 0 5.58197 0 10.56V11.44C0 16.418 0 18.907 1.54648 20.4535C3.09295 22 5.58197 22 10.56 22H11.44C16.418 22 18.907 22 20.4535 20.4535C22 18.907 22 16.418 22 11.44V10.56C22 5.58197 22 3.09295 20.4535 1.54648C18.907 0 16.418 0 11.44 0H10.56C5.58197 0 3.09295 0 1.54648 1.54648ZM3.71253 6.69171C3.8317 12.4117 6.69167 15.8492 11.7058 15.8492H11.9901V12.5767C13.8326 12.76 15.2258 14.1075 15.785 15.8492H18.3884C17.6734 13.2459 15.7941 11.8067 14.6208 11.2567C15.7941 10.5784 17.4441 8.92838 17.8383 6.69171H15.4732C14.9599 8.50671 13.4384 10.1567 11.9901 10.3125V6.69171H9.62499V13.035C8.15832 12.6684 6.30669 10.89 6.22419 6.69171H3.71253Z"
      fill="#0077FF"
    />
  </IconBase>
);


export const MaxIcon = (props) => {
  const uid = useId();
  
  const filterId = `filter0_${uid}`;
  const paint0Id = `paint0_${uid}`;
  const paint1Id = `paint1_${uid}`;
  const paint2Id = `paint2_${uid}`;
  
  return (
    <IconBase viewBox="0 0 22 22" {...props}>
      <g filter={`url(#${filterId})`}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.2373 21.9372C9.07526 21.9372 8.07335 21.6207 6.33317 20.3544C5.22579 21.7789 1.7349 22.8922 1.58725 20.9876C1.58725 19.5578 1.26558 18.3496 0.912272 17.0306C0.479866 15.4056 0 13.596 0 10.9739C0 4.71139 5.11505 0 11.1793 0C17.2435 0 22 4.9488 22 11.0372C22 17.1256 17.0959 21.9425 11.2373 21.9425M11.3269 5.41836C8.37392 5.26535 6.06951 7.31768 5.56328 10.536C5.14142 13.2003 5.89022 16.445 6.52828 16.6138C6.82886 16.6877 7.59875 16.0651 8.07335 15.585C8.85379 16.0968 9.75024 16.4872 10.7469 16.54C13.7737 16.6982 16.4578 14.3241 16.6213 11.2799C16.6792 9.80503 16.1574 8.36615 15.1678 7.27151C14.1782 6.17687 12.7995 5.51354 11.3269 5.42363"
          fill="#22BBFE"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.2373 21.9372C9.07526 21.9372 8.07335 21.6207 6.33317 20.3544C5.22579 21.7789 1.7349 22.8922 1.58725 20.9876C1.58725 19.5578 1.26558 18.3496 0.912272 17.0306C0.479866 15.4056 0 13.596 0 10.9739C0 4.71139 5.11505 0 11.1793 0C17.2435 0 22 4.9488 22 11.0372C22 17.1256 17.0959 21.9425 11.2373 21.9425M11.3269 5.41836C8.37392 5.26535 6.06951 7.31768 5.56328 10.536C5.14142 13.2003 5.89022 16.445 6.52828 16.6138C6.82886 16.6877 7.59875 16.0651 8.07335 15.585C8.85379 16.0968 9.75024 16.4872 10.7469 16.54C13.7737 16.6982 16.4578 14.3241 16.6213 11.2799C16.6792 9.80503 16.1574 8.36615 15.1678 7.27151C14.1782 6.17687 12.7995 5.51354 11.3269 5.42363"
          fill={`url(#${paint0Id})`}
          fillOpacity="0.8"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.2373 21.9372C9.07526 21.9372 8.07335 21.6207 6.33317 20.3544C5.22579 21.7789 1.7349 22.8922 1.58725 20.9876C1.58725 19.5578 1.26558 18.3496 0.912272 17.0306C0.479866 15.4056 0 13.596 0 10.9739C0 4.71139 5.11505 0 11.1793 0C17.2435 0 22 4.9488 22 11.0372C22 17.1256 17.0959 21.9425 11.2373 21.9425M11.3269 5.41836C8.37392 5.26535 6.06951 7.31768 5.56328 10.536C5.14142 13.2003 5.89022 16.445 6.52828 16.6138C6.82886 16.6877 7.59875 16.0651 8.07335 15.585C8.85379 16.0968 9.75024 16.4872 10.7469 16.54C13.7737 16.6982 16.4578 14.3241 16.6213 11.2799C16.6792 9.80503 16.1574 8.36615 15.1678 7.27151C14.1782 6.17687 12.7995 5.51354 11.3269 5.42363"
          fill={`url(#${paint1Id})`}
          fillOpacity="0.8"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.2373 21.9372C9.07526 21.9372 8.07335 21.6207 6.33317 20.3544C5.22579 21.7789 1.7349 22.8922 1.58725 20.9876C1.58725 19.5578 1.26558 18.3496 0.912272 17.0306C0.479866 15.4056 0 13.596 0 10.9739C0 4.71139 5.11505 0 11.1793 0C17.2435 0 22 4.9488 22 11.0372C22 17.1256 17.0959 21.9425 11.2373 21.9425M11.3269 5.41836C8.37392 5.26535 6.06951 7.31768 5.56328 10.536C5.14142 13.2003 5.89022 16.445 6.52828 16.6138C6.82886 16.6877 7.59875 16.0651 8.07335 15.585C8.85379 16.0968 9.75024 16.4872 10.7469 16.54C13.7737 16.6982 16.4578 14.3241 16.6213 11.2799C16.6792 9.80503 16.1574 8.36615 15.1678 7.27151C14.1782 6.17687 12.7995 5.51354 11.3269 5.42363"
          fill={`url(#${paint2Id})`}
          fillOpacity="0.8"
        />
      </g>
      
      <defs>
        <filter
          id={filterId}
          x="0"
          y="0"
          width="22"
          height="23.7"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="0.85" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.8 0" />
          <feBlend mode="overlay" in2="shape" result="effect1_innerShadow" />
        </filter>
        
        <linearGradient
          id={paint0Id}
          x1="20.5"
          y1="4.5"
          x2="2.5"
          y2="17.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#682CCD" />
          <stop offset="1" stopColor="#682CCD" stopOpacity="0" />
        </linearGradient>
        
        <radialGradient
          id={paint1Id}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(19 20.5) rotate(-124.38) scale(23.0217 12.9395)"
        >
          <stop stopColor="#9B2EBB" />
          <stop offset="1" stopColor="#9B2EBB" stopOpacity="0" />
        </radialGradient>
        
        <radialGradient
          id={paint2Id}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(7.5 -2.5) rotate(84.9204) scale(22.5887 14.7201)"
        >
          <stop stopColor="#282BEB" />
          <stop offset="1" stopColor="#282BEB" stopOpacity="0" />
        </radialGradient>
      </defs>
    </IconBase>
  );
};






