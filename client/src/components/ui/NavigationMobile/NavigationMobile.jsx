import React, { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { navbarConfig } from "../../../config/navigation";
import { useNavbar } from "../../../context/NavigationContext";
import { useGroupNavigation } from "../../../context/GroupNavigationContext.jsx";
import { Text } from "../text/text";
import "./NavigationMobile.scss"

import { ButtonMicroPrefab } from "../Prefabs/prefab.buttons";

function getRouteName(pathname) {
    if (pathname.includes("/timetable")) return "timetable";
    if (pathname === "/account") return "account";
    if (pathname === "/settings") return "settings";
    if (pathname.match(/^\/group\/[^/]+\/group\/?$/)) return "groupModerator";
    if (pathname.match(/^\/group\/[^/]+\/?$/)) return "groupHome";

    return null;
}


export function Navbar() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const params = useParams();
    const groupNavigation = useGroupNavigation();

    const { mode, meta, runAction } = useNavbar();

    const routeName = getRouteName(pathname);

    const resolvedButtons = useMemo(
        () =>
            (
                navbarConfig[routeName]?.[mode] ||
                navbarConfig[routeName]?.default ||
                []
            )
                .map((btn) => ({
                    ...btn,
                    disabled: typeof btn.disabled === "function"
                        ? btn.disabled(meta)
                        : false,
                }))
                .filter((btn) => {
                    if (!params.groupId) return true;

                    const target =
                        typeof btn.to === "function"
                            ? btn.to(params)
                            : btn.to;

                    const isGroupNavigationTarget =
                        typeof target === "string" &&
                        target === `/group/${params.groupId}/group`;

                    if (!isGroupNavigationTarget) return true;

                    return (
                        groupNavigation?.isGroupReady(params.groupId) &&
                        groupNavigation?.isGroupModerator(params.groupId)
                    );
                }),
        [routeName, mode, meta, params, groupNavigation]
    );

    if (!routeName) return null;

    return (
        <nav className="navigationMobile">
            {resolvedButtons.map((btn, i) => (
                <ButtonMicroPrefab
                    key={i}
                    disabled={btn.disabled}
                    onClick={() => {
                        if (btn.to) {
                            const to =
                                typeof btn.to === "function"
                                    ? btn.to(params)
                                    : btn.to;
                            navigate(to);
                        } else if (btn.action) {
                            runAction(btn.action);
                        }
                    }}
                    variant="inverted"
                    isActive={btn.active || false}
                >
                    <Text weight="semibold">{btn.label}</Text>
                </ButtonMicroPrefab>
            ))}
        </nav>
    );
}
