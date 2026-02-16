import React from "react";

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className = "", ...props }: DivProps) {
  return (
    <div
      className={
        "rounded-2xl border border-white/10 bg-white/5 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)] backdrop-blur " +
        className
      }
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }: DivProps) {
  return <div className={"px-6 pt-6 " + className} {...props} />;
}

export function CardContent({ className = "", ...props }: DivProps) {
  return <div className={"px-6 pb-6 " + className} {...props} />;
}
