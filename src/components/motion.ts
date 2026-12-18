import {motion} from "motion/react";
import TransitionLink from "@/components/ui/TransitionLink";
import Link from "next/link";

export const MotionTransitionLink = motion.create(TransitionLink);
export const MotionLink = motion.create(Link);