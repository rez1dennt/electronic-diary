
import React, { useMemo } from "react";
import "./Divider.scss"

export const Divider = React.memo(({
    children,
    className,
    ...props
}) => {

    return (
        <hr className={`divider ${className}`}/>
    )
})