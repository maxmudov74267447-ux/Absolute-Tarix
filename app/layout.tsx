import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Absolute Tarix | Milliy sertifikat", description:"Tarix fanidan milliy sertifikatga tayyorlanish platformasi"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="uz"><body>{children}</body></html>}
