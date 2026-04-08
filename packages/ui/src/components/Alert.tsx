import React from "react";

interface AlertProps {
  type?: "error" | "warning" | "success" | "info";
  children: React.ReactNode;
}

const styles: Record<string, string> = {
  error: "bg-red-50 border-red-300 text-red-700",
  warning: "bg-yellow-50 border-yellow-300 text-yellow-700",
  success: "bg-green-50 border-green-300 text-green-700",
  info: "bg-blue-50 border-blue-300 text-blue-700",
};

export function Alert({ type = "info", children }: AlertProps) {
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
