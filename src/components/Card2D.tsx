import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Card2DProps = {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  as?: "div" | "article" | "figure";
};

const Card2D = ({ children, className, onClick, as: Tag = "div" }: Card2DProps) => (
  <Tag
    onClick={onClick}
    className={cn(
      "relative transition-all duration-300 ease-out",
      "hover:-translate-y-1 hover:shadow-[0_24px_55px_-28px_rgba(0,0,0,0.5)]",
      "active:translate-y-0 active:scale-[0.99] active:shadow-[0_10px_30px_-22px_rgba(0,0,0,0.45)]",
      "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
      className,
    )}
  >
    {children}
  </Tag>
);

export default Card2D;
