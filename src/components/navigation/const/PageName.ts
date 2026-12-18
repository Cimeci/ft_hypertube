export const PAGE_NAME: Record<string, string> = {
    "/profile/*": "Profile",
    "/explore": "Explore",
}

function patternToRegex(pattern: string): RegExp {
    const escaped = pattern
        .split("*")
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^/]+");
    return new RegExp(`^${escaped}/?$`); // accepte aussi un "/" final
}

const PAGE_MATCHERS = Object.entries(PAGE_NAME).map(([pattern, name]) => ({
    regex: patternToRegex(pattern),
    name,
}));

export function getPageName(pathname: string): string | undefined {
    return PAGE_MATCHERS.find(({ regex }) => regex.test(pathname))?.name;
}