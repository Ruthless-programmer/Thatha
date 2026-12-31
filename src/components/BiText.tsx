import React from "react";
import { useLanguage } from "../context/LanguageContext";

interface BiTextProps {
  te: React.ReactNode;
  en: React.ReactNode;
  className?: string;
  teClassName?: string;
  enClassName?: string;
  align?: "left" | "center" | "right";
  inline?: boolean;
}

export function BiText({
  te,
  en,
  className = "",
  teClassName = "",
  align = "left",
  inline = false,
}: BiTextProps) {
  const { language } = useLanguage();
  const isTelugu = language === "te";

  const alignClass =
    align === "center"
      ? "text-center"
      : align === "right"
        ? "text-right"
        : "text-left";

  const displayClass = inline ? "inline" : "block";
  const fontClass = isTelugu ? "font-telugu" : "font-en";

  return (
    <span className={`${displayClass} ${fontClass} ${alignClass} ${teClassName} ${className}`}>
      {isTelugu ? te : en}
    </span>
  );
}
