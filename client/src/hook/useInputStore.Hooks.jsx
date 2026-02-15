import { useContext, useState, useEffect } from "react";
import { InputStoreContext } from "../context/InputStoreContext";

export const useInputStore = () => useContext(InputStoreContext);

export const useInputValue = (id) => {
    const store = useInputStore();
    const [value, setValue] = useState(() => store.getValue(id));

    useEffect(() => store.subscribe(id, setValue), [id, store]);

    return value;
};