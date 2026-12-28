import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRightIcon,
  ClockIcon,
  GlobeIcon,
  MapPinFilledIcon,
} from "../../components/Icons";
import PageHeroBanner from "../../components/PageHeroBanner";

const programs = {
  azure: {
    label: "Microsoft Azure",
    title: "Cloud Computing",
    badge: "AZ",
    intro: "Build practical Azure skills through structured learning, demonstrations and guided labs.",
    overview:
      "A connected learning program covering compute, storage, networking, databases, identity and governance — built to take learners from fundamentals to real cloud operations.",
    points: [
      "Virtual machines & web hosting",
      "Storage accounts and backup recovery",
      "Virtual networking & security groups",
      "Identity, RBAC, MFA and governance",
    ],
  },
  az900: {
    label: "AZ-900",
    title: "Azure Fundamentals",
    badge: "900",
    intro: "Create a clear foundation in cloud concepts and Microsoft Azure services.",
    overview:
      "Ideal for beginners and career switchers starting with cloud concepts, Azure core architecture, services, security, compliance and cost management.",
    points: [
      "Cloud concepts & service models",
      "Azure architecture and core services",
      "Security, privacy and governance",
      "Azure management, SLAs and costs",
    ],
  },
  az104: {
    label: "AZ-104",
    title: "Azure Administrator",
    badge: "104",
    intro: "Develop the practical administration skills used to operate Azure workloads.",
    overview:
      "A focused administrator pathway covering identities, compute, storage, virtual networks, backups and monitoring for day-to-day enterprise cloud operations.",
    points: [
      "Manage identities and governance",
      "Implement storage and compute workloads",
      "Configure and secure virtual networks",
      "Monitor, back up and optimize resources",
    ],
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
      <PageHeroBanner
        eyebrow="Explore Training"
        title={
          <>
            {program.label}
            <br />
            <span>{program.title}</span>
          </>
        }
        subtitle={program.intro}
        theme="courses"
        centerBadge={program.badge}
      />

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
                className={
                  selected === key
                    ? "course-selector-item active"
                    : "course-selector-item"
                }
                key={key}
              >
                <small>{item.label}</small>
                <strong>{item.title}</strong>
                <span className="course-selector-link">
                  <span>View program</span>
                  <ArrowRightIcon size={14} strokeWidth={2.5} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="course-detail-section">
        <div className="container">
          <div className="course-detail-layout">
            <div className="course-overview-card corner-wave">
              <div className="ui-card-header">
                <h2>Program overview</h2>
              </div>
              <div className="course-overview-body">
                <span className="eyebrow">{program.label}</span>
                <p style={{ marginTop: 10 }}>{program.overview}</p>
                <Link
                  href={selected === "azure" ? "/contact" : `/contact?course=${selected}`}
                  className="btn btn-primary"
                >
                  <span>Enquire about this course</span>
                  <ArrowRightIcon size={15} strokeWidth={2.4} />
                </Link>
              </div>
            </div>

            <div className="course-syllabus-card">
              <h2 className="title-accent">What you will cover</h2>
              <div className="course-outcomes" style={{ marginTop: 10 }}>
                {program.points.map((point, index) => (
                  <div className="course-outcome" key={point}>
                    <span className="course-outcome-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <strong>{point}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="course-meta-grid">
            <div className="highlight-card">
              <span className="rose-icon">
                <ClockIcon size={21} strokeWidth={2.1} />
              </span>
              <div>
                <h3>Duration</h3>
                <p>14 weeks · 3.5 months guided track</p>
              </div>
            </div>
            <div className="highlight-card">
              <span className="rose-icon">
                <GlobeIcon size={21} strokeWidth={2.1} />
              </span>
              <div>
                <h3>Training Format</h3>
                <p>Online live &amp; offline classroom labs</p>
              </div>
            </div>
            <div className="highlight-card">
              <span className="rose-icon">
                <MapPinFilledIcon size={21} />
              </span>
              <div>
                <h3>Locations</h3>
                <p>Salem &amp; Namakkal centers</p>
              </div>
            </div>
          </div>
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
    <Suspense
      fallback={
        <PageHeroBanner
          eyebrow="Explore Training"
          title={
            <>
              Microsoft <span>Azure</span> Training
            </>
          }
          subtitle="Loading program details..."
          theme="courses"
        />
      }
    >
      <CourseContent searchParams={searchParams} />
    </Suspense>
  );
}
