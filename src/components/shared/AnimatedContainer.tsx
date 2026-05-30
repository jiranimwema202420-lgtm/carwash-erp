"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";

interface AnimatedContainerProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  type?: "fade" | "slide-up" | "slide-down" | "scale";
  className?: string;
}

export function AnimatedContainer({
  children,
  delay = 0,
  duration = 0.5,
  type = "slide-up",
  className,
  ...props
}: AnimatedContainerProps) {
  const variants = {
    fade: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 }
    },
    "slide-up": {
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    },
    "slide-down": {
      hidden: { opacity: 0, y: -20 },
      visible: { opacity: 1, y: 0 }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.96 },
      visible: { opacity: 1, scale: 1 }
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={variants[type]}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number] // Premium easeOutExpo transition
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default AnimatedContainer;
