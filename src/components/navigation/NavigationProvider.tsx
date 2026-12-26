"use client";
import {createContext, ReactNode, useContext, useEffect, useRef, useState, useSyncExternalStore} from "react";
import { usePathname } from "next/navigation";
import {useWindowSize} from "usehooks-ts";
import {PanelId} from "@/components/navigation/panel";

export interface NavigationContextType {
    isMobile: boolean | null;
    canGoBack: boolean;
    expanded: boolean;
    canExpand: boolean;
    panelOpened: boolean;
    panel: PanelId | undefined;
    setExpanded: (expanded: boolean) => void;
    toggleExpanded: () => void;
    openPanel: (panel: PanelId) => void;
    closePanel: () => void;
}

const NavigationContext = createContext<NavigationContextType>({
    isMobile: null,
    canGoBack: false,
    expanded: false,
    canExpand: false,
    panelOpened: false,
    panel: undefined,
    setExpanded: () => {},
    toggleExpanded: () => {},
    openPanel: () => {},
    closePanel: () => {},
});

const query = "(max-width: 600px)";

function useIsMobile() {
    return useSyncExternalStore(
        (cb) => {
            const mql = window.matchMedia(query);
            mql.addEventListener("change", cb);
            return () => mql.removeEventListener("change", cb);
        },
        () => window.matchMedia(query).matches,
        () => null,
    );
}


export function NavigationProvider({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { width } = useWindowSize();
    const isMobile = useIsMobile();

    const firstPath = useRef<string | null>(null);

    const [hasInternalHistory, setHasInternalHistory] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [canExpand, setCanExpand] = useState(true);

    const [panelOpened, setPanelOpened] = useState(false);
    const [panelId, setPanelId] = useState<PanelId | undefined>(undefined);

    const toggleExpanded = () => {
        if (canExpand) {
            setExpanded(!expanded);
            setPanelOpened(false);
        }
    }

    const openPanel = (id: PanelId) => {
        setExpanded(false);
        if (panelId === id && panelOpened) {
            setPanelOpened(false);
            return;
        }
        setPanelId(id);
        setPanelOpened(true);
    }

    const closePanel = () => {
        setPanelOpened(false);
    }

    useEffect(() => {
        if (firstPath.current === null) {
            firstPath.current = pathname;
            try {
                if (document.referrer && new URL(document.referrer).origin === location.origin)
                    // eslint-disable-next-line react-hooks/set-state-in-effect
                    setHasInternalHistory(true);
            } catch {}
            return;
        }
        if (pathname !== firstPath.current) setHasInternalHistory(true);
    }, [pathname]);

    useEffect(() => {
        if (width < 1200) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setExpanded(false);
            setCanExpand(false);
        } else {
            setCanExpand(true);
        }
    }, [width]);

    return (
        <NavigationContext.Provider
            value={{
                isMobile,
                canGoBack: hasInternalHistory,
                expanded,
                canExpand,
                panelOpened,
                closePanel,
                panel: panelId,
                openPanel,
                setExpanded,
                toggleExpanded
            }}
        >
            {children}
        </NavigationContext.Provider>
    );
}

export const useNavigation = () => useContext(NavigationContext);