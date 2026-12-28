import Link from "next/link";
import {
  ArrowRightIcon,
  AwardIcon,
  BookOpenIcon,
  CheckIcon,
  CpuIcon,
  EyeIcon,
  GlobeIcon,
  WrenchIcon,
} from "../../components/Icons";
import PageHeroBanner from "../../components/PageHeroBanner";

const approaches = [
  {
    title: "Learn",
    desc: "Understand every concept from first principles without confusing jargon.",
    icon: BookOpenIcon,
  },
  {
    title: "Visualize",
    desc: "Connect cloud services directly to real-world data center operations.",
    icon: EyeIcon,
  },
  {
    title: "Implement",
    desc: "Apply knowledge confidently through guided hands-on Microsoft Azure labs.",
    icon: WrenchIcon,
  },
];

const reasons = [
  {
    title: "Practical, guided labs",
    desc: "Every session emphasizes live demonstrations and real deployment practice.",
    icon: WrenchIcon,
  },
  {
    title: "AZ-900 & AZ-104 syllabus",
    desc: "Structured around Microsoft’s industry-recognized cloud certifications.",
    icon: CheckIcon,
  },
  {
    title: "Online & offline flexibility",
    desc: "Join live interactive classes online or in person at Salem & Namakkal.",
    icon: GlobeIcon,
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeroBanner
        eyebrow="About Us"
        title={
          <>
            From fundamentals to
            <br />
            <span>cloud confidence.</span>
          </>
        }
        subtitle="ByteTheBasics teaches learners to visualize, implement and explain real cloud systems."
        theme="about"
      />

      <section className="section">
        <div className="container grid-2" style={{ alignItems: "stretch" }}>
          <div className="ui-card ui-card-pad" style={{ display: "grid", alignContent: "center" }}>
            <span className="eyebrow">Who we are</span>
            <h2 className="section-title title-accent">About ByteTheBasics</h2>
            <p className="section-lead" style={{ marginTop: 14 }}>
              We make complex infrastructure approachable through clear explanations, visual learning and hands-on practice — helping learners move from theory to practical cloud fluency.
            </p>
          </div>

          <div className="ui-card corner-wave">
            <div className="ui-card-header">
              <h2>Vision &amp; Mission</h2>
            </div>
            <div className="ui-card-pad" style={{ paddingBottom: 38 }}>
              <p className="section-lead">
                To prepare learners for cloud careers with practical knowledge they can demonstrate confidently in interviews and on the job.
              </p>
              <div className="pill-list" style={{ marginTop: 20 }}>
                <span className="info-pill">
                  <CheckIcon size={14} strokeWidth={2.6} />
                  <span>First-principles clarity</span>
                </span>
                <span className="info-pill">
                  <CheckIcon size={14} strokeWidth={2.6} />
                  <span>Job-ready labs</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm" style={{ background: "white" }}>
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Methodology</span>
              <h2 className="title-accent">Our teaching approach</h2>
            </div>
            <p>Three deliberate steps designed so every topic sticks for interviews and daily cloud work.</p>
          </div>
          <div className="grid-3">
            {approaches.map((item) => {
              const Icon = item.icon;
              return (
                <article className="ui-card ui-card-pad ui-card-hover approach-card" key={item.title}>
                  <span className="rose-icon">
                    <Icon size={22} strokeWidth={2.1} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="proof-card">
            <div className="trainer-panel">
              <span className="proof-number">20</span>
              <small>YEARS</small>
              <h2>Industry Experience</h2>
            </div>
            <div className="proof-copy">
              <span className="eyebrow">Trainer profile</span>
              <h2 className="title-accent">Mentored by real-world expertise</h2>
              <p>
                Learn from an industry expert with 20 years of experience, including work as a Microsoft Azure Solution Architect and Cloud Migration Strategist.
              </p>
              <div className="pill-list">
                <span className="info-pill">
                  <AwardIcon size={15} />
                  <span>Azure Solution Architect</span>
                </span>
                <span className="info-pill">
                  <CpuIcon size={15} />
                  <span>Cloud Migration Strategist</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="why-choose-section">
        <div className="container">
          <div className="section-heading light">
            <div>
              <span className="eyebrow">Why ByteTheBasics</span>
              <h2>Why choose us?</h2>
            </div>
            <Link href="/contact" className="btn btn-yellow">
              <span>Talk to us</span>
              <ArrowRightIcon size={15} strokeWidth={2.4} />
            </Link>
          </div>
          <div className="grid-3">
            {reasons.map((item) => {
              const Icon = item.icon;
              return (
                <article className="why-card" key={item.title}>
                  <span className="rose-icon">
                    <Icon size={22} strokeWidth={2.2} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
