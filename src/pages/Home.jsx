import Hero from '../components/Hero.jsx';
import Mission from '../components/Mission.jsx';
import SponsorshipSection from '../components/SponsorshipSection.jsx';
import SponsorFlow from '../components/SponsorFlow.jsx';
import Gallery from '../components/Gallery.jsx';
import ContactSection from '../components/ContactSection.jsx';

export default function Home() {
  return (
    <>
      {/* Hero (Part 2). Its section id is "home". */}
      <Hero />

      {/* Mission (Part 2). Its section id is "mission". */}
      <Mission />

      {/* Sponsorship information (Part 2), then payment and form (Part 3) */}
      <section id="sponsor" className="section">
        <div className="container">
          <SponsorshipSection />
          <SponsorFlow />
        </div>
      </section>

      {/* Distribution gallery (Part 5) */}
      <section id="gallery" className="section section-alt">
        <div className="container">
          <Gallery limit={3} />
        </div>
      </section>

      {/* Contact (Part 2) */}
      <section id="contact" className="section">
        <div className="container">
          <ContactSection />
        </div>
      </section>
    </>
  );
}