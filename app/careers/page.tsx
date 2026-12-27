import Link from "next/link";

export default function CareersPage() {
  const roles = [
    ["Microsoft Azure Administrator","Manage VMs, networks, storage and identity."],
    ["Cloud Support Engineer","Monitor services and troubleshoot cloud incidents."],
    ["Cloud Migration Associate","Assess, plan and move workloads."],
    ["Cloud Operations Engineer","Manage governance, access and cost control."],
  ];
  return <>
    <section className="page-hero"><div className="container"><div className="eyebrow">Career Paths</div><h1>Build toward the cloud role you want.</h1><p>Your Azure foundation can open paths across operations, automation and security.</p></div></section>
    <section className="section"><div className="container"><h2 className="section-title">Cloud career roles</h2><div className="grid-2">{roles.map(([t,d])=> <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></div></section>
    <section className="section-sm" style={{background:"white"}}><div className="container"><h2 className="section-title">Next skills after cloud</h2><div className="grid-4">{[["DevOps","Automate releases and deployments."],["Agentic AI","Build AI agents using cloud-hosted tools."],["Kubernetes","Run and scale container workloads."],["Cyber Security","Protect cloud identities, networks and data."]].map(([t,d])=> <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div><Link href="/contact" className="btn btn-primary" style={{marginTop:24}}>Discuss career options</Link></div></section>
  </>;
}
