import AboutLibrary from "@/pages/AboutLibrary";
import AboutPlayground from "@/pages/AboutPlayground";
import Footer from "@/pages/Footer";
import { Hero } from "@/pages/Hero";
import HowToContribute from "@/pages/HowToContribute";
import HowToUse from "@/pages/HowToUse";
import { Navbar } from "@/components/Navbar";
import Sponsors from "@/pages/Sponsors";

export default function Page() {
  return (
    <main className="flex-1 overflow-x-clip">
      <Navbar />
      <Hero />
      <HowToUse />
      <AboutLibrary />
      <AboutPlayground />
      {/* <HowToContribute /> */}
      <Sponsors />
      <Footer />
    </main>
  );
}
