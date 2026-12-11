import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f5132] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0f5132] text-white shadow-sm hover:bg-[#0b3b24] active:scale-[0.99]",
        gold:
          "bg-[#c59b27] text-[#14261c] shadow-sm hover:bg-[#b58c1f] active:scale-[0.99]",
        outline:
          "border border-[#e2dac4] bg-white text-[#14261c] hover:bg-[#f4efe2]",
        secondary:
          "bg-[#f4efe2] text-[#14261c] hover:bg-[#e9e0ca]",
        ghost:
          "text-[#14261c] hover:bg-[#f4efe2]",
        destructive:
          "bg-[#dc2626] text-white hover:bg-[#b91c1c]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
