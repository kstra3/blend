import { useEffect } from "react";
import About from "./components/About/About";
import Footer from "./components/Footer/Footer";
import Gallery from "./components/Gallery/Gallery";
import Hero from "./components/Hero/Hero";
import Menu from "./components/Menu/Menu";
import Navbar from "./components/Navbar/Navbar";
import Visit from "./components/Visit/Visit";
import Banner from "./components/Banner/Banner";
import Ticker from "./components/Ticker/Ticker";
import StickyBar from "./components/StickyBar/StickyBar";
import Consent from "./components/Consent/Consent";
import FoliageSprite from "./components/Foliage/FoliageSprite";
import { ReedLedge } from "./components/Foliage/Foliage";
import { bindTrackedClicks, initAnalytics } from "./lib/analytics";

function App() {
  useEffect(() => {
    initAnalytics();
    bindTrackedClicks();
  }, []);

  return (
    <div className="App">
      <FoliageSprite />
      <Navbar />
      <main>
        <Hero />
        <Ticker />
        <Gallery />
        <ReedLedge />
        <About />
        <Menu />
        <Banner />
        <ReedLedge />
        <Visit />
      </main>
      <Footer />
      <StickyBar />
      <Consent />
    </div>
  );
}

export default App;
