import Link from "next/link";
import HeroCarousel from "../components/HeroCarousel";
import {
  ArrowRightIcon,
  AwardIcon,
  BoltIcon,
  CheckIcon,
  CloudIcon,
  CpuIcon,
  LayersIcon,
  PhoneFilledIcon,
  ShieldLockIcon,
  SparkIcon,
  TargetIcon,
  WrenchIcon,
} from "../components/Icons";
import Reveal from "../components/Reveal";

const benefits = [
  {
    num: "01",
    title: "Hands-on Azure learning",
    text: "Build practical skills through demonstrations and guided cloud labs.",
    icon: WrenchIcon,
  },
  {
    num: "02",
    title: "Comprehensive path",
    text: "Follow a structured 14-week journey from data center basics to Azure operations.",
    icon: LayersIcon,
  },
  {
    num: "03",
    title: "Career-ready outcomes",
    text: "Prepare for Azure administrator, support, migration and operations roles.",
    icon: TargetIcon,
  },
];

const courses = [
  {
    href: "/courses",
    title: "Microsoft Azure",
    subtitle: "Cloud Computing",
    detail: "Complete end-to-end training across compute, storage, networking, databases and identity.",
    badge: "AZ",
  },
  {
    href: "/courses?course=az900",
    title: "AZ-900",
    subtitle: "Azure Fundamentals",
    detail: "Clear foundation in cloud concepts, core Azure services, security and governance.",
    badge: "900",
  },
  {
    href: "/courses?course=az104",
    title: "AZ-104",
    subtitle: "Azure Administrator",
    detail: "Hands-on administration for identities, compute, storage, virtual networks and monitoring.",
    badge: "104",
  },
];

const roadmap = [
  ["Week 1", "Data center foundations"],
  ["Weeks 2–4", "Cloud basics & compute"],
  ["Weeks 5–8", "Storage & networking"],
  ["Weeks 9–11", "Identity, security & monitoring"],
  ["Weeks 12–14", "Cost, database & migration"],
];

const outcomes = [
  ["Virtual machines", "Deploy Windows and Linux VMs and host a web server."],
  ["Networking", "Explain subnets, security groups and VNet peering."],
  ["Storage & backup", "Configure storage, SAS access and recovery."],
  ["Identity & governance", "Apply users, groups, RBAC roles, MFA and Azure Policy."],
  ["Monitoring & cost", "Work through alerts, logs, budgets and rightsizing."],
  ["Database & migration", "Create Azure SQL Database and review a migration assessment."],
];

const nextPaths = [
  { title: "DevOps", desc: "Automate CI/CD releases to cloud services.", icon: BoltIcon },
  { title: "Agentic AI", desc: "Build AI agents calling cloud-hosted models.", icon: SparkIcon },
  { title: "Kubernetes", desc: "Deploy and scale containerized workloads.", icon: CloudIcon },
  { title: "Cyber Security", desc: "Protect cloud identities, networks and data.", icon: ShieldLockIcon },
];

export default function Home() {
  return (
    <>
      <HeroCarousel />

      <Reveal>
        <section className="benefit-strip">
          <div className="container benefit-grid">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.num} className="benefit-item">
                  <span className="rose-icon">
                    <Icon size={22} strokeWidth={2} />
                  </span>
                  <div>
                    <span className="benefit-num">Step {item.num}</span>
                    <h2>{item.title}</h2>
                    <p>{item.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section course-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Training programs</span>
                <h2 className="title-accent">Azure courses built for practical learning</h2>
              </div>
              <Link href="/courses" className="text-link">
                <span>View all courses</span>
                <ArrowRightIcon size={16} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="course-grid">
              {courses.map((course, index) => (
                <Link href={course.href} className="course-card" key={course.title}>
                  <div className="course-card-top">
                    <span className="course-card-badge">{course.badge}</span>
                    <span className="course-card-index">0{index + 1}</span>
                  </div>
                  <div className="course-card-body">
                    <h3>{course.title}</h3>
                    <h4>{course.subtitle}</h4>
                    <p>{course.detail}</p>
                    <span className="course-link">
                      <span>View program</span>
                      <ArrowRightIcon size={15} strokeWidth={2.4} />
                    </span>
                  </div>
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
              <h2 className="title-accent">One clear path from basics to cloud ops.</h2>
              <p>
                A practical progression through data center concepts, Microsoft Azure services and real-world operations.
              </p>
              <Link href="/roadmap" className="btn btn-primary">
                <span>Explore roadmap</span>
                <ArrowRightIcon size={16} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="roadmap-track">
              {roadmap.map(([time, title], index) => (
                <div className="roadmap-row" key={title}>
                  <span className="roadmap-step-circle">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <small>{time}</small>
                    <h3>{title}</h3>
                  </div>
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
              <div>
                <span className="eyebrow">Practical outcomes</span>
                <h2>Skills you can demonstrate</h2>
              </div>
              <Link href="/roadmap" className="btn btn-yellow">
                <span>See full syllabus</span>
                <ArrowRightIcon size={15} strokeWidth={2.4} />
              </Link>
            </div>

            <div className="outcome-grid">
              {outcomes.map(([title, text]) => (
                <article className="outcome-card" key={title}>
                  <span className="outcome-check">
                    <CheckIcon size={18} strokeWidth={2.8} />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section proof-section">
          <div className="container">
            <div className="proof-card">
              <div className="trainer-panel">
                <span className="proof-number">20</span>
                <small>YEARS</small>
                <h2>Industry Experience</h2>
              </div>
              <div className="proof-copy">
                <span className="eyebrow">Expert mentorship</span>
                <h2 className="title-accent">Learn from real Azure architecture experience.</h2>
                <p>
                  Mentored by a Microsoft Azure Solution Architect and Cloud Migration Strategist with 20 years in the industry.
                </p>
                <div className="pill-list">
                  <span className="info-pill">
                    <AwardIcon size={15} />
                    <span>Solution Architect</span>
                  </span>
                  <span className="info-pill">
                    <CpuIcon size={15} />
                    <span>Cloud Migration Strategist</span>
                  </span>
                  <span className="info-pill">
                    <WrenchIcon size={15} />
                    <span>Guided Hands-On Labs</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section future-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Next skills</span>
                <h2 className="title-accent">Continue beyond Azure</h2>
              </div>
              <p>Choose a specialization path that builds smoothly on your cloud foundation.</p>
            </div>
            <div className="future-grid">
              {nextPaths.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Link href="/careers" className="future-card" key={item.title}>
                    <div className="future-card-head">
                      <span className="rose-icon">
                        <Icon size={21} strokeWidth={2.1} />
                      </span>
                      <span className="future-card-num">0{index + 1}</span>
                    </div>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      <section className="cta-strip-section">
        <div className="container">
          <div className="home-cta-card">
            <div className="home-cta-copy">
              <span>Join the next batch</span>
              <h2>Start your Azure learning journey today.</h2>
            </div>
            <div className="home-cta-action">
              <a href="tel:+919611215099" className="home-cta-phone">
                <PhoneFilledIcon size={20} />
                <span>+91 96112 15099</span>
              </a>
              <Link href="/contact" className="btn btn-yellow">
                <span>Apply now</span>
                <ArrowRightIcon size={16} strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
