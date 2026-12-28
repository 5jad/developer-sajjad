import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-sm px-6 text-base font-normal whitespace-nowrap transition-colors cursor-pointer disabled:cursor-default disabled:opacity-60 [&_svg]:size-4.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-lapis-deep",
        gold: "bg-gold text-lapis-deep hover:bg-quartz",
        outline: "border border-lapis-mist/50 text-quartz hover:border-gold hover:text-gold",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
