import {PanelId} from "@/components/navigation/panel/index";
import {PanelSearch} from "@/components/navigation/panel/PanelSearch";
import {PanelActivity} from "@/components/navigation/panel/PanelActivity";
import {KeyboardShortcut} from "@/components/KeyboardShortcut";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export function Panel({ panelId }: { panelId: PanelId }) {
    const { closePanel } = useNavigation();

    return (
        <KeyboardShortcut keyboardKey={"Escape"} onShortcut={closePanel}>
            {panelId === "search" && <PanelSearch/>}
            {panelId === "activity" && <PanelActivity/>}
        </KeyboardShortcut>
    )
}