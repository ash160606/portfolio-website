"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { mergeClassName } from "../lib/cn";

// Parts keep Base UI's names. Wrappers only add classes and pass everything else through.

export const Root = BaseDialog.Root;
export const Trigger = BaseDialog.Trigger;
export const Portal = BaseDialog.Portal;
export const Close = BaseDialog.Close;

export function Backdrop({ className, ...props }: ComponentProps<typeof BaseDialog.Backdrop>) {
  return (
    <BaseDialog.Backdrop
      className={mergeClassName(
        "fixed inset-0 bg-text/40 transition-opacity duration-base ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

export const popupVariants = cva(
  "outline-none transition-[opacity,transform] duration-base ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
  {
    variants: {
      variant: {
        // A centred embossed tile; full screen on small viewports.
        modal: [
          "fixed inset-0 overflow-y-auto bg-surface-raised p-6 text-text",
          "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-[min(40rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2",
          "sm:rounded-card sm:shadow-emboss",
          "data-[starting-style]:scale-95",
        ],
        // Takes the whole viewport; the caller decides what fills it.
        fullscreen: "fixed inset-0 overflow-hidden",
      },
    },
    defaultVariants: { variant: "modal" },
  },
);

export type PopupProps = ComponentProps<typeof BaseDialog.Popup> &
  VariantProps<typeof popupVariants>;

export function Popup({ variant, className, ...props }: PopupProps) {
  return (
    <BaseDialog.Popup
      className={mergeClassName(popupVariants({ variant }), className)}
      {...props}
    />
  );
}

export function Title({ className, ...props }: ComponentProps<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={mergeClassName("font-display text-xl text-text", className)}
      {...props}
    />
  );
}

export function Description({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={mergeClassName("font-prose text-md text-muted", className)}
      {...props}
    />
  );
}
