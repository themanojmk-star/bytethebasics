import Link from "next/link";
import {
  ArrowRightIcon,
  BoltIcon,
  BriefcaseIcon,
  CloudIcon,
  CpuIcon,
  NetworkIcon,
  PhoneFilledIcon,
  ShieldLockIcon,
  SparkIcon,
  WrenchIcon,
} from "../../components/Icons";
import PageHeroBanner from "../../components/PageHeroBanner";

const roles = [
  {
    title: "Microsoft Azure Administrator",
    desc: "Manage VMs, virtual networks, storage accounts, backups and identity governance in production.",
    tags: ["AZ-104", "Compute & Storage", "RBAC"],
    icon: CpuIcon,
  },
  {
    title: "Cloud Support Engineer",
    desc: "Monitor cloud services, diagnose alerts and troubleshoot connectivity or workload incidents.",
    tags: ["Azure Monitor", "Networking", "Logs"],
    icon: WrenchIcon,
  },
  {
    title: "Cloud Migration Associate",
    desc: "Assess existing data center servers, plan landing zones and assist workload transitions to Azure.",
    tags: ["Azure Migrate", "Architecture", "SQL"],
    icon: NetworkIcon,
  },
  {
    title: "Cloud Operations Engineer",
    desc: "Maintain governance policies, access security, backup recovery and monthly cost optimization.",
    tags: ["Policy & MFA", "Cost Control", "Backup"],
    icon: BriefcaseIcon,
  },
];

const nextSkills = [
  { title: "DevOps", desc: "Automate releases and deployments.", icon: BoltIcon },
  { title: "Agentic AI", desc: "Build AI agents using cloud-hosted tools.", icon: SparkIcon },
  { title: "Kubernetes", desc: "Run and scale container workloads.", icon: CloudIcon },
  { title: "Cyber Security", desc: "Protect cloud identities, networks and data.", icon: ShieldLockIcon },
];

export default function CareersPage() {
  return (
    <>
      <PageHeroBanner
        eyebrow="Career Paths"
        title={
          <>
            Build toward the
            <br />
            <span>cloud role</span> you want.
          </>
        }
        subtitle="Your Azure foundation can open paths across operations, automation and security."
        theme="careers"
      />

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Opportunities</span>
              <h2 className="title-accent">Cloud career roles</h2>
            </div>
            <p>Target roles aligned with our 14-week hands-on Azure curriculum and lab outcomes.</p>
          </div>

          <div className="grid-2">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <article className="career-role-card" key={role.title}>
                  <div className="career-role-head">
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.16)",
                        color: "var(--yellow)",
                        display: "grid",
                        placeItems: "center",
                        flex: "0 0 auto",
                      }}
                    >
                      <Icon size={20} strokeWidth={2.1} />
                    </span>
                    <h3>{role.title}</h3>
                  </div>
                  <div className="career-role-body">
                    <p>{role.desc}</p>
                    <div className="pill-list">
                      {role.tags.map((tag) => (
                        <span className="info-pill" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-sm" style={{ background: "white" }}>
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Future specialization</span>
              <h2 className="title-accent">Next skills after cloud</h2>
            </div>
          </div>

          <div className="future-grid">
            {nextSkills.map((item, idx) => {
              const Icon = item.icon;
              return (
                <article className="future-card" key={item.title}>
                  <div className="future-card-head">
                    <span className="rose-icon">
                      <Icon size={21} strokeWidth={2.1} />
                    </span>
                    <span className="future-card-num">0{idx + 1}</span>
                  </div>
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

      <section className="cta-strip-section" style={{ background: "white", paddingTop: 28 }}>
        <div className="container">
          <div className="home-cta-card">
            <div className="home-cta-copy">
              <span>Career guidance</span>
              <h2>Not sure which cloud path fits you best?</h2>
            </div>
            <div className="home-cta-action">
              <a href="tel:+919611215099" className="home-cta-phone">
                <PhoneFilledIcon size={20} />
                <span>+91 96112 15099</span>
              </a>
              <Link href="/contact" className="btn btn-yellow">
                <span>Discuss career options</span>
                <ArrowRightIcon size={16} strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
