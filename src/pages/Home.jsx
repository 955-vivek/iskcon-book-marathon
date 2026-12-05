import { useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import Hero from '../components/Hero.jsx';
import Mission from '../components/Mission.jsx';
import SponsorshipSection from '../components/SponsorshipSection.jsx';
import SponsorFlow from '../components/SponsorFlow.jsx';
import Gallery from '../components/Gallery.jsx';
import SponsorsSection from '../components/SponsorsSection.jsx';
import ContactSection from '../components/ContactSection.jsx';

export default function Home() {
  const { pricing } = siteConfig.sponsorship;
  const [editionKey, setEditionKey] = useState('hindi');
  const [quantity, setQuantity] = useState(25);
  const [amountOverride, setAmountOverride] = useState(null);

  const selectedEdition = pricing[editionKey] || pricing.hindi;
  const calculatedAmount =
    Number.isInteger(quantity) && quantity > 0
      ? quantity * selectedEdition.price
      : 0;
  const displayAmount =
    amountOverride !== null && amountOverride > 0
      ? amountOverride
      : calculatedAmount;

  function handleSelectEdition(nextKey) {
    setEditionKey(nextKey);
    setAmountOverride(null);
  }

  function handleSelectQuantity(nextQuantity) {
    setQuantity(nextQuantity);
    setAmountOverride(null);
  }

  return (
    <>
      {/* Hero (Part 2). Its section id is "home". */}
      <Hero />

      {/* Mission (Part 2). Its section id is "mission". */}
      <Mission />

      {/* Top Sponsors ("Our Sponsors") between Mission and Sponsor Bhagavad Gitas */}
      <SponsorsSection />

      {/* Sponsorship information (Part 2), then payment and form (Part 3) */}
      <section id="sponsor" className="section">
        <div className="container">
          <SponsorshipSection
            editionKey={editionKey}
            onSelectEdition={handleSelectEdition}
            quantity={quantity}
            onSelectQuantity={handleSelectQuantity}
          />
          <SponsorFlow
            selectedEdition={selectedEdition}
            selectedQuantity={quantity}
            displayAmount={displayAmount}
            onQuantityChange={handleSelectQuantity}
            onAmountOverride={setAmountOverride}
          />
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