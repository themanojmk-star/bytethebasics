import { io } from "next/cache";
import { Suspense } from "react";
import AdminDashboard from "../../components/AdminDashboard";
import AdminLoginForm from "../../components/AdminLoginForm";
import PageHeroBanner from "../../components/PageHeroBanner";
import { getAdminSession } from "../../lib/admin-auth";
import { getEnquiryStats, listEnquiries, listTrainers } from "../../lib/db";

async function AdminPortalContent() {
  await io();
  const session = await getAdminSession();

  if (!session) {
    return (
      <>
        <PageHeroBanner
          eyebrow="Role-Based Portal"
          title={
            <>
              Owner &amp; Trainer <span>Login</span>
            </>
          }
          subtitle="Super Admin manages enquiries and trainers; Trainers view their assigned students using their unique code."
          theme="azure"
          centerBadge="BTB"
        />
        <AdminLoginForm />
      </>
    );
  }

  if (session.role === "trainer") {
    const initialEnquiries = listEnquiries({ assignedTrainerId: session.id, limit: 500 });
    const initialStats = getEnquiryStats(session.id);

    return (
      <AdminDashboard
        currentUserId={session.id}
        username={session.user}
        displayName={session.displayName}
        trainerCode={session.trainerCode}
        role="trainer"
        initialEnquiries={initialEnquiries}
        initialStats={initialStats}
        initialTrainers={[]}
      />
    );
  }

  const initialEnquiries = listEnquiries({ limit: 500 });
  const initialStats = getEnquiryStats();
  const initialTrainers = listTrainers();

  return (
    <AdminDashboard
      currentUserId={session.id}
      username={session.user}
      displayName={session.displayName}
      trainerCode={null}
      role="superadmin"
      initialEnquiries={initialEnquiries}
      initialStats={initialStats}
      initialTrainers={initialTrainers}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <section className="admin-login-section">
          <div className="container admin-login-wrap">
            <p>Loading portal...</p>
          </div>
        </section>
      }
    >
      <AdminPortalContent />
    </Suspense>
  );
}
