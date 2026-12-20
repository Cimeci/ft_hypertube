import {PANEL_LINK, PanelId} from "@/components/navigation/panel/index";

export function Panel({ panelId }: { panelId: PanelId }) {
    return PANEL_LINK[panelId]();
}