import "./icons.scss";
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
	...props
}) => {
	return (
		<UIComponent
			as="svg"
			viewBox={viewBox}
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={`icon icon__${color} icon__${size} ${className}`}
			{...props}
		>
			{children}

		</UIComponent>
	);
};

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

export const ArrowUpIcon = (props) => (
	<ArrowRightIcon className="arrow-icon-up"></ArrowRightIcon>
);

export const ArrowDownIcon = (props) => (
	<ArrowRightIcon className="arrow-icon-down"></ArrowRightIcon>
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
