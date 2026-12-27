import Link from "next/link";
import { Suspense } from "react";

const programs = {
  azure: {
    label: "Microsoft Azure",
    title: "Cloud Computing",
    intro: "Build practical Azure skills through structured learning, demonstrations and guided labs.",
    overview: "A connected learning program covering compute, storage, networking, databases, identity and governance.",
    points: ["Virtual machines", "Storage and backup", "Networking", "Identity and governance"],
  },
  az900: {
    label: "AZ-900",
    title: "Azure Fundamentals",
    intro: "Create a clear foundation in cloud concepts and Microsoft Azure services.",
    overview: "Ideal for learners beginning with cloud concepts, Azure architecture, services, security and governance.",
    points: ["Cloud concepts", "Azure architecture and services", "Security and governance", "Azure management and costs"],
  },
  az104: {
    label: "AZ-104",
    title: "Azure Administrator",
    intro: "Develop the practical administration skills used to operate Azure workloads.",
    overview: "A focused administrator pathway covering identities, compute, storage, virtual networks and monitoring.",
    points: ["Manage identities and governance", "Implement storage and compute", "Configure virtual networks", "Monitor Azure resources"],
  },
};

type CourseKey = keyof typeof programs;

async function CourseContent({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const params = await searchParams;
  const requested = params.course?.toLowerCase();
  const selected: CourseKey =
    requested === "az900" ? "az900" : requested === "az104" ? "az104" : "azure";
  const program = programs[selected];

  return (
    <>
      <section className="courses-hero">
        <div className="container courses-hero-grid">
          <div>
            <div className="eyebrow">Explore training</div>
            <h1>{program.label}<span>{program.title}</span></h1>
            <p>{program.intro}</p>
          </div>
          <div className="course-program-number" aria-hidden="true">
            {selected === "az900" ? "900" : selected === "az104" ? "104" : "AZ"}
          </div>
        </div>
      </section>

      <section className="course-selector-section">
        <div className="container">
          <div className="course-selector-label">
            <span>Choose a program</span>
            <span>Structured · Practical · 14 weeks</span>
          </div>
          <div className="course-selector">
            {Object.entries(programs).map(([key, item]) => (
              <Link
                href={key === "azure" ? "/courses" : `/courses?course=${key}`}
                className={selected === key ? "course-selector-item active" : "course-selector-item"}
                key={key}
              >
                <small>{item.label}</small>
                <strong>{item.title}</strong>
                <span>View program →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section course-detail-section">
        <div className="container course-detail-layout">
          <div className="course-detail-copy">
            <div className="eyebrow">Selected program</div>
            <h2>{program.label} · {program.title}</h2>
            <p>{program.overview}</p>
            <Link href="/contact" className="btn btn-primary">Enquire about this course</Link>
          </div>
          <div className="course-outcomes">
            <span className="course-outcomes-label">What you will cover</span>
            {program.points.map((point, index) => (
              <div className="course-outcome" key={point}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{point}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="course-meta">
        <div className="container course-meta-grid">
          <div><small>Duration</small><strong>14 weeks · 3.5 months</strong></div>
          <div><small>Training format</small><strong>Online &amp; offline</strong></div>
          <div><small>Locations</small><strong>Salem &amp; Namakkal</strong></div>
        </div>
      </section>
    </>
  );
}

export default function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <Suspense fallback={<section className="courses-hero"><div className="container courses-hero-grid"><h1>Microsoft Azure Training</h1></div></section>}>
      <CourseContent searchParams={searchParams} />
    </Suspense>
  );
}
