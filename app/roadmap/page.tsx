import Link from "next/link";

const stages = [
  {
    number: "1",
    weeks: "Week 1",
    title: "Datacenter foundations",
    understand: "What servers, storage and networks do, and why teams move to cloud.",
    content: "Servers, storage, networks and how they work together.",
    milestone: "Explain how a data center runs.",
  },
  {
    number: "2",
    weeks: "Weeks 2–4",
    title: "Cloud basics & compute",
    understand: "How cloud services work and how to run VMs and web apps.",
    content: "Microsoft Azure compute, storage, networking and identity.",
    milestone: "Deploy and manage a workload.",
  },
  {
    number: "3",
    weeks: "Weeks 5–8",
    title: "Storage & networking",
    understand: "How cloud data is stored and protected, and how networks connect.",
    content: "Storage, backup, virtual networks and controlled connectivity.",
    milestone: "Explain how data is stored and protected.",
  },
  {
    number: "4",
    weeks: "Weeks 9–11",
    title: "Identity, security & monitoring",
    understand: "Who can access what, and how cloud is secured and watched.",
    content: "Users, groups, RBAC, MFA, security and monitoring.",
    milestone: "Control access and monitor a workload.",
  },
  {
    number: "5",
    weeks: "Weeks 12–14",
    title: "Cost, database & migration",
    understand: "How cloud is billed, runs databases and receives migrations.",
    content: "Costs, budgets, Azure SQL and migration assessments.",
    milestone: "Explain a migration and cost decision.",
  },
];

const nextSkills = [
  ["DevOps", "Automate releases. Pipelines deploy to cloud services.", "Ship an app through a pipeline."],
  ["Agentic AI", "AI agents call cloud-hosted models and tools.", "Build an agent that completes a task."],
  ["Kubernetes", "Run containers on cloud VMs, networks and storage.", "Deploy and scale an app."],
  ["Cyber Security", "Protect cloud identities, networks and data.", "Secure and monitor a workload."],
];

const practicalSkills = [
  ["Virtual machines", "Deploy Windows and Linux VMs, connect with RDP and SSH, and host a web server."],
  ["Networking", "Explain subnets, security groups and VNet peering, and how you controlled access."],
  ["Storage and backup", "Set up storage with SAS access, back up a VM and test its recovery."],
  ["Identity and governance", "Show users, groups, RBAC roles, MFA and a Microsoft Azure Policy you applied."],
  ["Monitoring and cost", "Walk through an alert, a log query, a budget and a rightsizing check."],
  ["Database and migration", "Create a Microsoft Azure SQL Database and explain an Azure Migrate assessment."],
];

export default function RoadmapPage() {
  return (
    <>
      <section className="roadmap-hero">
        <div className="container">
          <div className="eyebrow">Learning Roadmap</div>
          <h1>From data center<br />to next skills.</h1>
          <p>Online &amp; offline courses in Salem &amp; Namakkal · AZ-900 &amp; AZ-104 syllabus covered</p>
        </div>
      </section>

      <section className="roadmap-main">
        <div className="container">
          <div className="roadmap-heading">
            <div>
              <span className="eyebrow">5 stages · 14 weeks · 3.5 months</span>
              <h2>Visualize cloud data center operations</h2>
            </div>
            <span className="roadmap-goal">14-week learning journey</span>
          </div>

          <div className="roadmap-road" aria-label="14-week Azure learning roadmap">
            <div className="road-line"><span /></div>
            {stages.map((stage) => (
              <article className="road-stage" key={stage.number}>
                <div className="road-marker">{stage.number}</div>
                <small>{stage.weeks}</small>
                <h3>{stage.title}</h3>
                <p className="road-understand"><strong>You will understand</strong>{stage.understand}</p>
                <p className="road-content">{stage.content}</p>
                <p className="road-milestone">⚑ {stage.milestone}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="next-skills-section">
        <div className="container">
          <div className="next-roadmap-heading">
            <span>Next skill after the course · Choose your path</span>
            <h2>Start with cloud. Continue anywhere.</h2>
          </div>
          <div className="next-skills-grid">
            {nextSkills.map(([title, description, milestone]) => (
              <article className="next-skill-card" key={title}>
                <span className="next-skill-number">→</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <div>⚑ {milestone}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cloud-now-section">
        <div className="container">
          <div className="cloud-now-heading">
            <span className="eyebrow">Why it matters</span>
            <h2>Why is it important to learn cloud now?</h2>
          </div>
          <div className="cloud-now-grid">
            <article><h3>Companies are moving to cloud</h3><p>Data center workloads are shifting to platforms like Microsoft Azure, and teams need people to run them.</p></article>
            <article><h3>AI runs on the cloud</h3><p>Models, data and AI agents are commonly hosted on cloud services.</p></article>
            <article><h3>Job roles expect it</h3><p>Admin, support and operations work increasingly calls for hands-on cloud skills.</p></article>
            <article><h3>It opens the next door</h3><p>DevOps, Kubernetes, Agentic AI and Cyber Security are easier with a cloud base.</p></article>
          </div>
        </div>
      </section>

      <section className="interview-section">
        <div className="container">
          <div className="interview-heading">
            <span>In your interview, be ready to show</span>
            <h2>Practical proof beats theory.</h2>
          </div>
          <div className="interview-grid">
            {practicalSkills.map(([title, description]) => (
              <article key={title}>
                <span>✓</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="roadmap-cta">
        <div className="container">
          <h2>Ready to start the 14-week path?</h2>
          <p>Online &amp; offline classes · Salem &amp; Namakkal</p>
          <Link href="/contact" className="btn roadmap-cta-button">Apply for the next batch</Link>
        </div>
      </section>
    </>
  );
}
