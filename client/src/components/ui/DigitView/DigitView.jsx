import React, { useMemo } from "react";
import "./DigitView.scss";
import { Text } from "../text/text"
import { Layout } from "../layout/layout"

export const DigitView = ({ code = "", status = "idle" }) => {
    const digits = useMemo(() => {
        if (code) {
            const raw = String(code).replace(/\s+/g, "").slice(0, code.length);
            const arr = raw.split("");
            while (arr.length < code.length) arr.push("");
            return arr;
        }
        return [];
    }, [code]);

    const isLoading = status === "loading";

    return (
        <Layout className={`digitView ${isLoading ? "is-loading" : ""}`} gap="5px">
            {digits.map((d, i) => (
                <div
                    key={i}
                    className="digitView__cell"
                    style={{ "--i": i }}
                >
                    <Text size="header" weight="medium" as="span">{d || "•"}</Text>
                </div>
            ))}
        </Layout>
    );
}