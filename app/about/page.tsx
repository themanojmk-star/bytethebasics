import Link from "next/link";

export default function AboutPage() {
  return <>
    <section className="page-hero"><div className="container"><div className="eyebrow">About Us</div><h1>From fundamentals to cloud confidence.</h1><p>ByteTheBasics teaches learners to visualize, implement and explain real cloud systems.</p></div></section>
    <section className="section"><div className="container grid-2">
      <div><div className="eyebrow">Who we are</div><h2 className="section-title">About ByteTheBasics</h2><p className="section-lead">We make complex infrastructure approachable through clear explanations, visual learning and hands-on practice.</p></div>
      <div className="card"><h3>Vision & Mission</h3><p>To prepare learners for cloud careers with practical knowledge they can demonstrate in interviews and on the job.</p></div>
    </div></section>
    <section className="section-sm" style={{background:"white"}}><div className="container"><h2 className="section-title">Our teaching approach</h2><div className="grid-3">{[["Learn","Understand each concept from first principles."],["Visualize","Connect services to data center operations."],["Implement","Apply skills through guided Azure labs."]].map(([t,d])=> <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></div></section>
    <section className="section"><div className="container trainer"><div className="trainer-badge"><div>20<br/><small>YEARS</small></div></div><div><h2>Trainer profile</h2><p>Learn from an industry expert with 20 years of experience, including work as a Microsoft Azure Solution Architect and Cloud Migration Strategist.</p></div></div></section>
    <section className="section-sm" style={{background:"var(--orange)",color:"white"}}><div className="container"><h2 className="section-title" style={{color:"white"}}>Why choose us?</h2><div className="grid-3">{["Practical, guided labs","AZ-900 & AZ-104 syllabus","Online & offline flexibility"].map(x=> <div className="card" key={x}><h3>{x}</h3></div>)}</div><Link href="/contact" className="btn btn-yellow" style={{marginTop:24}}>Talk to us</Link></div></section>
  </>;
}
