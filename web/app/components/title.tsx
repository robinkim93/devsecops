import type { PropsWithChildren } from "react";

export const Title: React.FC<PropsWithChildren> = ({ children }) => (
  <h1 className="bg-gradient-to-t from-zinc-100/60 to-white text-balance bg-clip-text py-4 text-center text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
    {children}
  </h1>
);
