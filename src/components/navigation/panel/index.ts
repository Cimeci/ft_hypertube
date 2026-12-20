import { JSX } from "react";
import {PanelSearch} from "@/components/navigation/panel/PanelSearch";
import {PanelActivity} from "@/components/navigation/panel/PanelActivity";

export type PanelId = "search" | "activity";

export const PANEL_LINK: Record<PanelId, () => JSX.Element> = {
    "search": PanelSearch,
    "activity": PanelActivity,
}