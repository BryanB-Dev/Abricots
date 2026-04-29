"use client";

import { Toaster } from "sonner";

export default function ToasterProvider() {
  return <Toaster richColors closeButton position="bottom-right" offset="24px" />;
}
