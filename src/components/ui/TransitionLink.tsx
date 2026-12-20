"use client";
import {AnchorHTMLAttributes, ReactNode} from "react";
import Link from "next/link";
import usePageTransition from "@/components/ui/PageTransition";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export interface TransitionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    children: ReactNode;
}

export default function TransitionLink(props: TransitionLinkProps) {
    const { navigate } = usePageTransition();
    const { closePanel } = useNavigation();

    return <Link
        {...props}
        onClick={(e) => {
            e.preventDefault();
            closePanel();
            navigate(props.href)
        }}
    />
}