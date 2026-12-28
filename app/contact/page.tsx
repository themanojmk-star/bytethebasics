import { Suspense } from "react";
import ContactContent from "../../components/ContactContent";
import PageHeroBanner from "../../components/PageHeroBanner";

export default function ContactPage() {
  return (
    <>
      <PageHeroBanner
        eyebrow="Contact Us"
        title={
          <>
            Let&apos;s start your
            <br />
            <span>Azure</span> journey.
          </>
        }
        subtitle="Ask about the next batch, course format or enrollment process."
        theme="azure"
      />
      <Suspense fallback={<section className="contact-section"><div className="container"><p>Loading enquiry form...</p></div></section>}>
        <ContactContent />
      </Suspense>
    </>
  );
}
