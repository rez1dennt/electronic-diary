import { ScrollContext } from "../context/ScrollContext";
import { useContext } from "react";

export const useScroll = () => useContext(ScrollContext);