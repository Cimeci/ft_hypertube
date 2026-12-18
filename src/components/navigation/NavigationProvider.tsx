"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const NavContext = createContext(false);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const firstPath = useRef<string | null>(null);
    const [hasInternalHistory, setHasInternalHistory] = useState(false);

    useEffect(() => {
        if (firstPath.current === null) {
            firstPath.current = pathname;
            try {
                if (document.referrer && new URL(document.referrer).origin === location.origin)
                    setHasInternalHistory(true);
            } catch {}
            return;
        }
        if (pathname !== firstPath.current) setHasInternalHistory(true);
    }, [pathname]);

    return <NavContext.Provider value={hasInternalHistory}>{children}</NavContext.Provider>;
}

export const useCanGoBack = () => useContext(NavContext);