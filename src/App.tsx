import { useEffect } from "react";
import About from "./components/About/About";
import Footer from "./components/Footer/Footer";
import Gallery from "./components/Gallery/Gallery";
import Hero from "./components/Hero/Hero";
import Menu from "./components/Menu/Menu";
import Navbar from "./components/Navbar/Navbar";
import Visit from "./components/Visit/Visit";
import Banner from "./components/Banner/Banner";
import FoliageSprite from "./components/Foliage/FoliageSprite";
import "./components/Foliage/foliage.css";
import Consent from "./components/Consent/Consent";
import ActionBar from "./components/ActionBar/ActionBar";
import { bindTrackedClicks, initAnalytics } from "./lib/analytics";

function App() {
  useEffect(() => {
    initAnalytics();
    bindTrackedClicks();
  }, []);

  return (
    <div className="App">
      <FoliageSprite />
      <a className="skip-link" href="#main">Μετάβαση στο περιεχόμενο</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Gallery />
        <About />
        <Menu />
        <Banner />
        <Visit />
      </main>
      <Footer />
      <ActionBar />
      <Consent />
    </div>
  );
}

export default App;
