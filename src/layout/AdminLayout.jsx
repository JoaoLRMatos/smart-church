import React from "react";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#e9f4fa]">
      <main className="flex-1 p-4 md:p-10">{children}</main>
    </div>
  );
}
