import React, { useState, useRef } from "react";
import ContextMenu from "./ContextMenu.jsx";
import { Layout } from "../layout/layout.jsx";
import { TrashIcon } from "../icons/icons.jsx";

export const DropDownExample = () => {
    const btnRef = useRef();
    const [menuPos, setMenuPos] = useState(null);

    const items = [
        { label: "Профиль", onClick: () => console.log("Profile") },
        { label: "Настройки", onClick: () => console.log("Settings"), children:
            [{ label: "test", onClick: () => console.log("Profile") },
                { label: "test2", onClick: () => console.log("Profile"), color:"blue",children:
                    [{label: "Профиль", onClick: () => console.log("Profile")}]
                 }
            ]
        },
        { label: "Выйти", onClick: () => console.log("Logout"), icon:<TrashIcon/>, color:"red", children:
            [{label: "Выйти", onClick: () => console.log("Logout")}]
         },
    ];

    const openMenu = () => {
        const rect = btnRef.current.getBoundingClientRect();
        setMenuPos({
            x: rect.left,
            y: rect.bottom + 4, // немного ниже кнопки
        });
    };

    return (
        <Layout>
            <Layout
                as="button"
                ref={btnRef}
                paddingX={16}
                paddingY={8}
                background="rgba(255,255,255,0.1)"
                borderRadius={6}
                onClick={openMenu}
            >
                Открыть меню
            </Layout>

            {menuPos && (
                <ContextMenu
                    x={menuPos.x}
                    y={menuPos.y}
                    items={items}
                    onClose={() => setMenuPos(null)}
                />
            )}
        </Layout>
    );
};
