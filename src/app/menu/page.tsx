import { Suspense } from "react";
import { MenuBrowser } from "@/components/public/menu-browser";

export const metadata = {
  title: "Menu",
  description: "Browse, filter, customize, and order the DUPZ RESTAURANT menu.",
};

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="px-4 py-24 text-center font-bold">Loading menu...</div>}>
      <MenuBrowser />
    </Suspense>
  );
}
