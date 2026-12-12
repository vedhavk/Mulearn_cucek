import { cva } from "class-variance-authority";
export const buttonVariants = cva("inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-2 text-sm font-bold transition-colors disabled:opacity-50", {
  variants: { variant: { primary: "bg-brand text-white hover:bg-brand-dark", secondary: "border border-line bg-white text-ink hover:bg-lavender", danger: "bg-danger text-white" } },
  defaultVariants: { variant: "primary" },
});
