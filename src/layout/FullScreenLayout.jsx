import React from "react";

export default function FullScreenLayout({ children }) {
  return (
    <div className="min-h-screen h-screen w-screen overflow-hidden bg-white flex flex-col">
      <main className="flex-1 h-0 w-full">{children}</main>
    </div>
  );
}
