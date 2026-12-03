"use client";

import React from "react";
import { BlurFade } from "@/components/magicui/blur-fade";

export interface PageEntranceAnimationProps {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
}

export default function PageEntranceAnimation({
  children,
  className,
  delay = 0,
}: PageEntranceAnimationProps) {
  if (!children) return null;

  return (
    <BlurFade
      duration={0.2}
      delay={Math.min(delay, 0.25)}
      yOffset={6}
      blur="4px"
      inView={false}
      className={className}
    >
      {children}
    </BlurFade>
  );
}
