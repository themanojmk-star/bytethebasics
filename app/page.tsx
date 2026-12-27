import Link from "next/link";
import HeroCarousel from "../components/HeroCarousel";
import Reveal from "../components/Reveal";

const benefits = [
  ["01", "Hands-on Azure learning", "Build practical skills through demonstrations and guided cloud labs."],
  ["02", "Comprehensive learning", "Follow a structured 14-week path from data center basics to Azure operations."],
  ["03", "Career-ready outcomes", "Prepare for Azure administrator, support, migration and operations roles."],
];

const courses = [
  ["Microsoft Azure", "Cloud Computing", "Compute, storage, networking and identity"],
  ["AZ-900", "Azure Fundamentals", "Cloud concepts, services, security and governance"],
  ["AZ-104", "Azure Administrator", "Identity, compute, storage, networks and monitoring"],
];

const roadmap = [
  ["Week 1", "Data center foundations"],
  ["Weeks 2–4", "Cloud basics & compute"],
  ["Weeks 5–8", "Storage & networking"],
  ["Weeks 9–11", "Identity, security & monitoring"],
  ["Weeks 12–14", "Cost, database & migration"],
];

export default function Home() {
  return (
    <>
      <HeroCarousel />

      <Reveal>
        <section className="benefit-strip">
          <div className="container benefit-grid">
            {benefits.map(([num, title, text]) => (
              <article key={num} className="benefit-item">
                <span>{num}</span>
                <div><h2>{title}</h2><p>{text}</p></div>
              </article>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section course-section">
          <div className="container">
            <div className="section-heading">
              <div><span className="eyebrow">Training programs</span><h2>Azure courses built for practical learning</h2></div>
              <Link href="/courses" className="text-link">View all courses →</Link>
            </div>
            <div className="course-grid">
              {courses.map(([title, subtitle, detail], index) => (
                <Link href="/courses" className="course-card" key={title}>
                  <div className="course-index">0{index + 1}</div>
                  <div className="course-icon" aria-hidden="true">{index === 0 ? "☁" : index === 1 ? "A" : "⚙"}</div>
                  <h3>{title}</h3>
                  <h4>{subtitle}</h4>
                  <p>{detail}</p>
                  <span className="course-link">View program →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section roadmap-section">
          <div className="container roadmap-layout">
            <div className="roadmap-intro">
              <span className="eyebrow">14-week roadmap</span>
              <h2>One clear path from fundamentals to cloud operations.</h2>
              <p>A practical progression through data center concepts, Microsoft Azure services and real-world operations.</p>
              <Link href="/roadmap" className="btn btn-primary">Explore roadmap</Link>
            </div>
            <div className="roadmap-track">
              {roadmap.map(([time, title], index) => (
                <div className="roadmap-row" key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><small>{time}</small><h3>{title}</h3></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section outcomes-section">
          <div className="container">
            <div className="section-heading light">
              <div><span className="eyebrow">Practical outcomes</span><h2>Skills you can demonstrate</h2></div>
            </div>
            <div className="outcome-grid">
              {[
                ["Virtual machines", "Deploy Windows and Linux VMs and host a web server."],
                ["Networking", "Explain subnets, security groups and VNet peering."],
                ["Storage & backup", "Configure storage, SAS access and recovery."],
                ["Identity & governance", "Apply users, groups, RBAC roles, MFA and Azure Policy."],
                ["Monitoring & cost", "Work through alerts, logs, budgets and rightsizing."],
                ["Database & migration", "Create Azure SQL Database and review a migration assessment."],
              ].map(([title, text]) => (
                <article className="outcome-card" key={title}><span>✓</span><div><h3>{title}</h3><p>{text}</p></div></article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section proof-section">
          <div className="container proof-layout">
            <div className="trainer-panel">
              <span className="proof-number">20</span>
              <div><small>YEARS</small><h2>Industry experience</h2></div>
            </div>
            <div className="proof-copy">
              <span className="eyebrow">Expert mentorship</span>
              <h2>Learn from real Azure architecture and migration experience.</h2>
              <p>Mentored by a Microsoft Azure Solution Architect and Cloud Migration Strategist with 20 years in the industry.</p>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section future-section">
          <div className="container">
            <div className="section-heading">
              <div><span className="eyebrow">Next skills</span><h2>Continue beyond Azure</h2></div>
              <p>Choose a path that builds on your cloud foundation.</p>
            </div>
            <div className="future-grid">
              {["DevOps", "Agentic AI", "Kubernetes", "Cyber Security"].map((path, index) => (
                <div className="future-card" key={path}><span>0{index + 1}</span><h3>{path}</h3></div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <section className="home-cta">
        <div className="container home-cta-inner">
          <div><span>Join the next batch</span><h2>Start your Azure learning journey.</h2></div>
          <div className="home-cta-action"><strong>+91 96112 15099</strong><Link href="/contact" className="btn btn-yellow">Apply now</Link></div>
        </div>
      </section>
    </>
  );
}
