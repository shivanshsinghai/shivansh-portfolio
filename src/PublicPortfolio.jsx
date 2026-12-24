import PublicSettingsProvider from "./context/PublicSettingsProvider";
import { MotionConfig } from "motion/react";

import PublicPortfolioProvider from "./context/PublicPortfolioProvider";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollProgress from "./components/ScrollProgress";
import BackToTop from "./components/BackToTop";

import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Projects from "./sections/Projects";
import Education from "./sections/Education";
import Certifications from "./sections/Certifications";
import Publications from "./sections/Publications";
import Contact from "./sections/Contact";

import "./refinements.css";

function PublicPortfolio() {
  return (
    <PublicSettingsProvider>
    <PublicPortfolioProvider>
      <MotionConfig reducedMotion="user">

        <ScrollProgress />

        <Navbar />

        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Education />
          <Certifications />
          <Publications />
          <Contact />
        </main>

        <Footer />

        <BackToTop />

      </MotionConfig>
    </PublicPortfolioProvider>
    </PublicSettingsProvider>
  );
}

export default PublicPortfolio;
