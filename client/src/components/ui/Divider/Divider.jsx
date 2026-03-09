
import React from "react";
import "./Divider.scss"

export const Divider = React.memo(({
    className,
}) => {

    return (
        <hr className={`divider ${className}`}/>
    )
})
