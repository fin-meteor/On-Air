"use client";

import { Toaster as Sonner } from "sonner";
import type { ToasterProps } from "sonner";
import { useThemeStore } from "@/stores";

const Toaster = ({ ...props }: ToasterProps) => {
  const { mode } = useThemeStore();
  const theme = mode === 'dark' ? 'dark' : 'light';

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
