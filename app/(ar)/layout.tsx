import "../globals.css";
import { Document } from "@/components/document";
import { pageMetadata } from "@/lib/site";

export { viewport } from "@/lib/site";
export const metadata = pageMetadata("ar");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale="ar">{children}</Document>;
}
