import type { Metadata } from "next";
import "./globals.css";
import "./enhancements.css";
import "./admin.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MotionEnhancements from "../components/MotionEnhancements";

export const metadata: Metadata = {
  title: "ByteTheBasics | Microsoft Azure Training",
  description: "Hands-on Microsoft Azure cloud computing training in Salem and Namakkal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <MotionEnhancements />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
