import type { ElementType, ReactNode } from "react";

interface CardProps {
  as?: ElementType;
  children: ReactNode;
  className?: string;
}

function Card({ as: Component = "section", children, className = "" }: CardProps) {
  return (
    <Component className={`rounded-card bg-white px-5 py-5 ${className}`}>
      {children}
    </Component>
  );
}

export default Card;
