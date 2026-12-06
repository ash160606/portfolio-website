"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { mergeClassName } from "../lib/cn";
import { type ButtonVariantProps, buttonVariants } from "./button-variants";

export type ButtonProps = ComponentProps<typeof BaseButton> & ButtonVariantProps;

/**
 * Base UI Button with the portfolio's variants. Renders a native `<button>`.
 * Use `render` to swap the element while keeping button semantics. For
 * navigation, use a real `<a>` with `buttonVariants()`: Base UI gives a
 * rendered anchor role="button", which screen readers announce as a button.
 */
export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <BaseButton
      className={mergeClassName(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
