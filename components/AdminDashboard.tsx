"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import type {
  AdminPublicRecord,
  AdminRole,
  EnquiryRecord,
  EnquiryStats,
  EnquiryStatus,
} from "../lib/db";
import { downloadEnquiriesPdf } from "../lib/export-pdf";
import {
  ArrowRightIcon,
  AwardIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  LayersIcon,
  MailIcon,
  MessageBubbleIcon,
  PhoneFilledIcon,
  ShieldLockIcon,
  UserFilledIcon,
  UsersIcon,
  WhatsAppIcon,
} from "./Icons";

type AdminModule = "overview" | "enquiries" | "trainers" | "password";

type AdminDashboardProps = {
  currentUserId: number;
  username: string;
  displayName: string | null;
  trainerCode: string | null;
  role: AdminRole;
  initialEnquiries: EnquiryRecord[];
  initialStats: EnquiryStats;
  initialTrainers: AdminPublicRecord[];
};

const COURSE_OPTIONS = [
  "Microsoft Azure Cloud Computing",
  "AZ-900 · Azure Fundamentals",
  "AZ-104 · Azure Administrator",
];

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  enrolled: "Enrolled",
  closed: "Closed",
};

function formatDateTime(raw: string): string {
  const normalized = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWaReplyUrl(row: EnquiryRecord, senderName?: string | null): string {
  const digits = row.phone.replace(/\D/g, "");
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const intro = senderName ? `${senderName} from ByteTheBasics` : "ByteTheBasics";
  const greeting = `Hi ${row.name}, this is ${intro} regarding your ${row.course} enquiry. How can we help you with the upcoming batch?`;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(greeting)}`;
}

function formatTrainerCredentialsWaUrl(
  phone: string,
  name: string,
  code: string,
  password: string
): string {
  const digits = phone.replace(/\D/g, "");
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const message = [
    `Hi ${name}, your ByteTheBasics Trainer Portal account is ready!`,
    `Login URL: ${origin}/admin`,
    `Role: Trainer`,
    `Unique Trainer Code: ${code}`,
    `Password: ${password}`,
  ].join("\n");
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export default function AdminDashboard({
  username,
  displayName,
  trainerCode,
  role,
  initialEnquiries,
  initialStats,
  initialTrainers,
}: AdminDashboardProps) {
  const router = useRouter();
  const isSuperAdmin = role === "superadmin";

  const [activeModule, setActiveModule] = useState<AdminModule>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Enquiries / Students state
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(initialEnquiries);
  const [stats, setStats] = useState<EnquiryStats>(initialStats);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [trainerFilter, setTrainerFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<EnquiryRecord | null>(null);
  const [modalBatch, setModalBatch] = useState("");
  const [modalNotes, setModalNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Trainers state (Super Admin only)
  const [trainers, setTrainers] = useState<AdminPublicRecord[]>(initialTrainers);
  const [newTrainer, setNewTrainer] = useState({
    displayName: "",
    phone: "",
    email: "",
    specialization: "",
    trainerCode: "",
    password: "",
  });
  const [addBusy, setAddBusy] = useState(false);
  const [addFeedback, setAddFeedback] = useState<{ text: string; tone: "ok" | "err" } | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<{
    name: string;
    code: string;
    password: string;
    phone: string | null;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteTrainerId, setConfirmDeleteTrainerId] = useState<number | null>(null);
  const [addTrainerOpen, setAddTrainerOpen] = useState(false);
  const [viewTrainer, setViewTrainer] = useState<AdminPublicRecord | null>(null);
  const [editTrainer, setEditTrainer] = useState<AdminPublicRecord | null>(null);
  const [editForm, setEditForm] = useState({
    displayName: "",
    phone: "",
    email: "",
    specialization: "",
    trainerCode: "",
    isActive: true,
    newPassword: "",
  });
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState("");

  // Change own password state
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPw, setShowPw] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{ text: string; tone: "ok" | "err" } | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const [toast, setToast] = useState<{ text: string; tone: "ok" | "err" } | null>(null);

  function showToast(text: string, tone: "ok" | "err" = "ok") {
    setToast({ text, tone });
  }

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  function selectModule(mod: AdminModule) {
    setActiveModule(mod);
    setSidebarOpen(false);
  }

  function openStudentModal(row: EnquiryRecord) {
    setSelectedRow(row);
    setModalBatch(row.batch_name ?? "");
    setModalNotes(row.trainer_notes ?? "");
  }

  async function copyText(text: string, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(text);
      showToast(label);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      showToast("Could not copy automatically.", "err");
    }
  }

  async function fetchEnquiries(
    nextSearch = search,
    nextStatus = statusFilter,
    nextCourse = courseFilter,
    nextTrainer = trainerFilter
  ) {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (nextSearch.trim()) qs.set("search", nextSearch.trim());
      if (nextStatus !== "all") qs.set("status", nextStatus);
      if (nextCourse !== "all") qs.set("course", nextCourse);
      if (isSuperAdmin && nextTrainer !== "all") qs.set("trainer", nextTrainer);

      const response = await fetch(`/api/admin/enquiries?${qs.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        enquiries?: EnquiryRecord[];
        stats?: EnquiryStats;
      };

      if (response.ok && data.ok) {
        setEnquiries(data.enquiries ?? []);
        if (data.stats) setStats(data.stats);
      } else {
        showToast("Failed to refresh enquiries.", "err");
      }
    } catch {
      showToast("Network error while loading enquiries.", "err");
    } finally {
      setLoading(false);
    }
  }

  async function refreshTrainers() {
    if (!isSuperAdmin) return;
    try {
      const response = await fetch("/api/admin/trainers", { cache: "no-store" });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const data = (await response.json()) as { ok?: boolean; trainers?: AdminPublicRecord[] };
      if (response.ok && data.ok && data.trainers) {
        setTrainers(data.trainers);
      }
    } catch {
      // ignore background refresh error
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchEnquiries(search, statusFilter, courseFilter, trainerFilter);
    }, 220);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, courseFilter, trainerFilter]);

  async function patchEnquiry(
    id: number,
    payload: {
      status?: EnquiryStatus;
      assignedTrainerId?: number | null;
      trainerNotes?: string | null;
      batchName?: string | null;
    },
    successMsg: string
  ) {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.refresh();
        return false;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        enquiry?: EnquiryRecord;
        stats?: EnquiryStats;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        showToast(data.error || "Could not update enquiry.", "err");
        return false;
      }

      if (data.enquiry) {
        setEnquiries((prev) =>
          prev.map((row) => (row.id === id ? data.enquiry! : row))
        );
        if (selectedRow?.id === id) {
          setSelectedRow(data.enquiry);
        }
      }
      if (data.stats) setStats(data.stats);
      if (payload.assignedTrainerId !== undefined) {
        void refreshTrainers();
      }
      showToast(successMsg);
      return true;
    } catch {
      showToast("Network error while updating enquiry.", "err");
      return false;
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSaveStudentDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRow) return;
    setSavingNotes(true);
    await patchEnquiry(
      selectedRow.id,
      { batchName: modalBatch, trainerNotes: modalNotes },
      `Saved notes for #${selectedRow.id}.`
    );
    setSavingNotes(false);
  }

  async function handleDelete(id: number) {
    if (!isSuperAdmin) return;
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const data = (await response.json()) as { ok?: boolean; stats?: EnquiryStats; error?: string };
      if (!response.ok || !data.ok) {
        showToast(data.error || "Could not delete enquiry.", "err");
        return;
      }

      setEnquiries((prev) => prev.filter((row) => row.id !== id));
      if (data.stats) setStats(data.stats);
      if (selectedRow?.id === id) setSelectedRow(null);
      setConfirmDeleteId(null);
      void refreshTrainers();
      showToast(`Enquiry #${id} deleted.`);
    } catch {
      showToast("Network error while deleting enquiry.", "err");
    } finally {
      setUpdatingId(null);
    }
  }

  function openAddTrainerModal() {
    setNewTrainer({
      displayName: "",
      phone: "",
      email: "",
      specialization: "",
      trainerCode: "",
      password: "",
    });
    setAddFeedback(null);
    setAddTrainerOpen(true);
  }

  function openEditTrainerModal(t: AdminPublicRecord) {
    setEditTrainer(t);
    setEditForm({
      displayName: t.display_name || "",
      phone: t.phone || "",
      email: t.email || "",
      specialization: t.specialization || "",
      trainerCode: t.trainer_code || t.username,
      isActive: t.is_active === 1,
      newPassword: "",
    });
    setEditError("");
  }

  async function handleCreateTrainer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddFeedback(null);
    setIssuedCredentials(null);
    setAddBusy(true);

    const submittedPassword = newTrainer.password;

    try {
      const response = await fetch("/api/admin/trainers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTrainer),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        trainer?: AdminPublicRecord;
        trainers?: AdminPublicRecord[];
        stats?: EnquiryStats;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.trainer) {
        setAddFeedback({ text: data.error || "Could not create trainer.", tone: "err" });
        return;
      }

      if (data.trainers) setTrainers(data.trainers);
      if (data.stats) setStats(data.stats);

      setIssuedCredentials({
        name: data.trainer.display_name || data.trainer.username,
        code: data.trainer.trainer_code || data.trainer.username,
        password: submittedPassword,
        phone: data.trainer.phone,
      });

      setNewTrainer({
        displayName: "",
        phone: "",
        email: "",
        specialization: "",
        trainerCode: "",
        password: "",
      });
      setAddTrainerOpen(false);
      showToast(`Trainer ${data.trainer.trainer_code} created.`);
    } catch {
      setAddFeedback({ text: "Network error while creating trainer.", tone: "err" });
    } finally {
      setAddBusy(false);
    }
  }

  async function handleUpdateTrainer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTrainer) return;
    setEditError("");
    setEditBusy(true);

    const nextPassword = editForm.newPassword;

    try {
      const response = await fetch(`/api/admin/trainers/${editTrainer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editForm.displayName,
          phone: editForm.phone,
          email: editForm.email,
          specialization: editForm.specialization,
          trainerCode: editForm.trainerCode,
          isActive: editForm.isActive,
          ...(nextPassword ? { newPassword: nextPassword } : {}),
        }),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        trainer?: AdminPublicRecord;
        trainers?: AdminPublicRecord[];
        stats?: EnquiryStats;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.trainer) {
        setEditError(data.error || "Could not update trainer.");
        return;
      }

      if (data.trainers) setTrainers(data.trainers);
      if (data.stats) setStats(data.stats);
      if (viewTrainer?.id === data.trainer.id) {
        setViewTrainer(data.trainer);
      }

      if (nextPassword) {
        setIssuedCredentials({
          name: data.trainer.display_name || data.trainer.username,
          code: data.trainer.trainer_code || data.trainer.username,
          password: nextPassword,
          phone: data.trainer.phone,
        });
      }

      setEditTrainer(null);
      void fetchEnquiries();
      showToast(`Updated ${data.trainer.display_name || data.trainer.trainer_code}.`);
    } catch {
      setEditError("Network error while updating trainer.");
    } finally {
      setEditBusy(false);
    }
  }

  async function handleToggleTrainerActive(trainer: AdminPublicRecord) {
    try {
      const response = await fetch(`/api/admin/trainers/${trainer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !trainer.is_active }),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        trainer?: AdminPublicRecord;
        trainers?: AdminPublicRecord[];
        error?: string;
      };

      if (!response.ok || !data.ok) {
        showToast(data.error || "Could not update trainer status.", "err");
        return;
      }

      if (data.trainers) setTrainers(data.trainers);
      if (data.trainer && viewTrainer?.id === data.trainer.id) {
        setViewTrainer(data.trainer);
      }
      showToast(
        `${trainer.display_name || trainer.trainer_code} ${trainer.is_active ? "deactivated" : "activated"}.`
      );
    } catch {
      showToast("Network error updating trainer.", "err");
    }
  }

  async function handleDeleteTrainer(id: number) {
    try {
      const response = await fetch(`/api/admin/trainers/${id}`, { method: "DELETE" });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        trainers?: AdminPublicRecord[];
        stats?: EnquiryStats;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        showToast(data.error || "Could not delete trainer.", "err");
        return;
      }

      if (data.trainers) setTrainers(data.trainers);
      if (data.stats) setStats(data.stats);
      setConfirmDeleteTrainerId(null);
      void fetchEnquiries();
      showToast("Trainer removed and their students unassigned.");
    } catch {
      showToast("Network error removing trainer.", "err");
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPwFeedback(null);

    if (pwForm.newPassword.length < 6) {
      setPwFeedback({ text: "New password must be at least 6 characters.", tone: "err" });
      return;
    }

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwFeedback({ text: "New password and confirmation do not match.", tone: "err" });
      return;
    }

    setPwBusy(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setPwFeedback({ text: data.error || "Could not change password.", tone: "err" });
        return;
      }

      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwFeedback({ text: "Password updated successfully!", tone: "ok" });
      showToast("Your password has been updated.");
    } catch {
      setPwFeedback({ text: "Network error while updating password.", tone: "err" });
    } finally {
      setPwBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function handleExportPdf() {
    setExportingPdf(true);
    try {
      const filterParts: string[] = [];
      if (search.trim()) filterParts.push(`Search: "${search.trim()}"`);
      if (statusFilter !== "all") filterParts.push(`Status: ${statusFilter}`);
      if (courseFilter !== "all") filterParts.push(`Course: ${courseFilter}`);
      if (isSuperAdmin && trainerFilter !== "all") {
        if (trainerFilter === "unassigned") {
          filterParts.push("Trainer: Unassigned");
        } else {
          const matched = trainers.find((t) => String(t.id) === trainerFilter);
          filterParts.push(
            matched ? `Trainer: ${matched.display_name || matched.trainer_code}` : `Trainer #${trainerFilter}`
          );
        }
      }

      const filename = downloadEnquiriesPdf(enquiries, {
        role,
        generatedBy: isSuperAdmin
          ? username
          : `${displayName || username} (${trainerCode || username})`,
        filterSummary: filterParts.length > 0 ? filterParts.join(" | ") : undefined,
      });
      showToast(`Downloaded ${filename}`);
    } catch {
      showToast("Could not generate PDF.", "err");
    } finally {
      setExportingPdf(false);
    }
  }

  const activeTrainersCount = trainers.filter((t) => t.is_active === 1).length;
  const maxCourseCount = Math.max(1, ...stats.byCourse.map((c) => c.count));
  const maxTrainerCount = Math.max(1, ...stats.byTrainer.map((t) => t.count));
  const recentEnquiries = enquiries.slice(0, 5);

  const headerMeta: Record<AdminModule, { eyebrow: string; title: string; subtitle: string }> = {
    overview: isSuperAdmin
      ? {
          eyebrow: "Super Admin · Owner",
          title: "Dashboard Overview",
          subtitle: "Monitor student enquiries, trainer assignments, and batch demand.",
        }
      : {
          eyebrow: `Trainer Portal · ${trainerCode || username}`,
          title: "My Dashboard",
          subtitle: `Welcome back, ${displayName || username}. View students assigned to you.`,
        },
    enquiries: isSuperAdmin
      ? {
          eyebrow: "Lead & Assignment Management",
          title: "All Enquiries",
          subtitle: "Filter leads, assign trainers, update statuses, or download PDF.",
        }
      : {
          eyebrow: `Assigned Students · ${trainerCode || username}`,
          title: "My Assigned Students",
          subtitle: "View student details, update training status, and save follow-up notes.",
        },
    trainers: {
      eyebrow: "Trainer Management",
      title: "Trainers & Login Codes",
      subtitle: "Create trainer accounts with unique login codes and track assigned students.",
    },
    password: {
      eyebrow: "Account Security",
      title: "Change Password",
      subtitle: `Update password for ${isSuperAdmin ? username : trainerCode || username}.`,
    },
  };

  const meta = headerMeta[activeModule];

  return (
    <div className="admin-shell">
      {sidebarOpen ? (
        <div
          className="admin-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Left Sidebar Navigation */}
      <aside className={sidebarOpen ? "admin-sidebar open" : "admin-sidebar"} aria-label="Portal modules">
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark" aria-hidden="true">BTB</span>
          <div>
            <strong>{isSuperAdmin ? "Super Admin" : "Trainer Portal"}</strong>
            <small>{isSuperAdmin ? "Owner Workspace" : trainerCode || "Trainer"}</small>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          <span className="admin-nav-group-label">Workspace</span>

          <button
            type="button"
            className={activeModule === "overview" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => selectModule("overview")}
          >
            <span className="admin-nav-icon"><LayersIcon size={18} /></span>
            <span className="admin-nav-text">{isSuperAdmin ? "Dashboard" : "My Dashboard"}</span>
          </button>

          <button
            type="button"
            className={activeModule === "enquiries" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => selectModule("enquiries")}
          >
            <span className="admin-nav-icon"><UsersIcon size={18} /></span>
            <span className="admin-nav-text">{isSuperAdmin ? "Enquiries" : "My Students"}</span>
            <span className="admin-nav-badge">{stats.total}</span>
          </button>

          {isSuperAdmin ? (
            <button
              type="button"
              className={activeModule === "trainers" ? "admin-nav-item active" : "admin-nav-item"}
              onClick={() => selectModule("trainers")}
            >
              <span className="admin-nav-icon"><AwardIcon size={18} /></span>
              <span className="admin-nav-text">Trainers</span>
              <span className="admin-nav-badge subtle">{trainers.length}</span>
            </button>
          ) : null}

          <span className="admin-nav-group-label" style={{ marginTop: 14 }}>Security</span>

          <button
            type="button"
            className={activeModule === "password" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => selectModule("password")}
          >
            <span className="admin-nav-icon"><ShieldLockIcon size={18} /></span>
            <span className="admin-nav-text">Change Password</span>
          </button>

          <Link href="/" target="_blank" className="admin-nav-item external">
            <span className="admin-nav-icon"><ExternalLinkIcon size={17} /></span>
            <span className="admin-nav-text">View Website</span>
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-profile-card">
            <span className="admin-profile-avatar">
              {(displayName || username).slice(0, 2).toUpperCase()}
            </span>
            <div className="admin-profile-meta">
              <strong title={displayName || username}>{displayName || username}</strong>
              <small title={isSuperAdmin ? username : trainerCode || "Trainer"}>
                {isSuperAdmin ? username : trainerCode || "Trainer"}
              </small>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="admin-sidebar-logout">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <header className="admin-workspace-header">
          <div className="admin-workspace-title">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
            <div>
              <span className="eyebrow">{meta.eyebrow}</span>
              <h1>{meta.title}</h1>
              <p>{meta.subtitle}</p>
            </div>
          </div>

          <div className="admin-topbar-actions">
            {activeModule === "overview" || activeModule === "enquiries" ? (
              <>
                <button
                  type="button"
                  onClick={() => void fetchEnquiries()}
                  className="btn btn-outline-dark"
                  disabled={loading}
                >
                  <span>{loading ? "Refreshing..." : "Refresh"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportPdf()}
                  className="btn btn-yellow"
                  disabled={exportingPdf}
                >
                  <span>
                    {exportingPdf
                      ? "Generating PDF..."
                      : isSuperAdmin
                        ? "Export PDF"
                        : "Download PDF"}
                  </span>
                </button>
              </>
            ) : null}
            {activeModule === "trainers" && isSuperAdmin ? (
              <button
                type="button"
                onClick={openAddTrainerModal}
                className="btn btn-primary"
              >
                <span>+ Add Trainer</span>
              </button>
            ) : null}
          </div>
        </header>

        <div className="admin-content-body">
          {/* ============ MODULE 1: OVERVIEW ============ */}
          {activeModule === "overview" ? (
            <div className="admin-stack">
              <div className="admin-kpi-grid">
                <article className="admin-kpi-card">
                  <span className="rose-icon"><UsersIcon size={21} /></span>
                  <div>
                    <small>{isSuperAdmin ? "Total Enquiries" : "Assigned Students"}</small>
                    <strong>{stats.total}</strong>
                  </div>
                </article>
                {isSuperAdmin ? (
                  <article className="admin-kpi-card">
                    <span className="rose-icon kpi-new"><ClockIcon size={21} /></span>
                    <div>
                      <small>Unassigned</small>
                      <strong>{stats.unassignedCount}</strong>
                    </div>
                  </article>
                ) : (
                  <article className="admin-kpi-card">
                    <span className="rose-icon kpi-new"><ClockIcon size={21} /></span>
                    <div>
                      <small>New Assigned</small>
                      <strong>{stats.newCount}</strong>
                    </div>
                  </article>
                )}
                <article className="admin-kpi-card">
                  <span className="rose-icon kpi-contacted"><PhoneFilledIcon size={19} /></span>
                  <div>
                    <small>Contacted</small>
                    <strong>{stats.contactedCount}</strong>
                  </div>
                </article>
                <article className="admin-kpi-card">
                  <span className="rose-icon kpi-enrolled"><AwardIcon size={21} /></span>
                  <div>
                    <small>Enrolled</small>
                    <strong>{stats.enrolledCount}</strong>
                  </div>
                </article>
                {isSuperAdmin ? (
                  <article className="admin-kpi-card">
                    <span className="rose-icon kpi-wa"><AwardIcon size={20} /></span>
                    <div>
                      <small>Active Trainers</small>
                      <strong>{activeTrainersCount}</strong>
                    </div>
                  </article>
                ) : (
                  <article className="admin-kpi-card">
                    <span className="rose-icon kpi-wa"><CheckIcon size={20} /></span>
                    <div>
                      <small>Closed</small>
                      <strong>{stats.closedCount}</strong>
                    </div>
                  </article>
                )}
              </div>

              <div className="admin-overview-split">
                <div className="admin-breakdown-card" style={{ margin: 0 }}>
                  <h3>{isSuperAdmin ? "Enquiries by Course" : "My Students by Course"}</h3>
                  {stats.byCourse.length === 0 ? (
                    <p className="muted" style={{ margin: 0 }}>
                      {isSuperAdmin ? "No enquiries yet." : "No students assigned to you yet."}
                    </p>
                  ) : (
                    <div className="admin-breakdown-list">
                      {stats.byCourse.map((item) => {
                        const pct = Math.round((item.count / maxCourseCount) * 100);
                        return (
                          <div className="admin-breakdown-row" key={item.course}>
                            <div className="admin-breakdown-meta">
                              <span>{item.course}</span>
                              <strong>{item.count}</strong>
                            </div>
                            <div className="admin-bar-track">
                              <span className="admin-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {isSuperAdmin ? (
                  <div className="admin-breakdown-card" style={{ margin: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                      <h3 style={{ margin: 0 }}>Students per Trainer</h3>
                      <button
                        type="button"
                        className="mini-link-pill"
                        onClick={() => selectModule("trainers")}
                      >
                        Manage Trainers →
                      </button>
                    </div>
                    {stats.byTrainer.length === 0 ? (
                      <div className="trainer-empty-hint">
                        <p className="muted" style={{ margin: "0 0 10px" }}>
                          No trainers added yet.
                        </p>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => selectModule("trainers")}
                        >
                          Add First Trainer
                        </button>
                      </div>
                    ) : (
                      <div className="admin-breakdown-list">
                        {stats.byTrainer.map((t) => {
                          const pct = Math.round((t.count / maxTrainerCount) * 100);
                          return (
                            <div className="admin-breakdown-row" key={t.trainerId ?? t.trainerName}>
                              <div className="admin-breakdown-meta">
                                <span>
                                  {t.trainerName}{" "}
                                  {t.trainerCode ? (
                                    <code className="inline-code-pill">{t.trainerCode}</code>
                                  ) : null}
                                </span>
                                <strong>{t.count}</strong>
                              </div>
                              <div className="admin-bar-track">
                                <span className="admin-bar-fill" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="admin-quick-card">
                    <h3>Trainer Profile</h3>
                    <div className="trainer-id-box">
                      <span>Unique Login Code</span>
                      <strong>{trainerCode || username}</strong>
                    </div>
                    <div className="admin-quick-list" style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="admin-quick-btn"
                        onClick={() => selectModule("enquiries")}
                      >
                        <span>View my assigned students ({stats.total})</span>
                        <ArrowRightIcon size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-quick-btn"
                        onClick={() => selectModule("password")}
                      >
                        <span>Change my password</span>
                        <ArrowRightIcon size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Enquiries / Students Table */}
              <div className="admin-table-card">
                <div className="admin-table-card-head">
                  <h3>{isSuperAdmin ? "Recent Enquiries" : "Recently Assigned Students"}</h3>
                  <button
                    type="button"
                    className="mini-link-pill"
                    onClick={() => selectModule("enquiries")}
                  >
                    See all →
                  </button>
                </div>
                {recentEnquiries.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="rose-icon"><MessageBubbleIcon size={24} /></span>
                    <h3>{isSuperAdmin ? "No enquiries yet" : "No students assigned yet"}</h3>
                    <p>
                      {isSuperAdmin
                        ? "Enquiries submitted on the Contact page will show up here immediately."
                        : "When the Super Admin assigns students to your Trainer Code, their details will appear here."}
                    </p>
                  </div>
                ) : (
                  <div className="admin-table-scroll">
                    <table className="admin-table compact">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Student</th>
                          <th>Phone</th>
                          <th>Course</th>
                          {isSuperAdmin ? <th>Assigned Trainer</th> : <th>Batch</th>}
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentEnquiries.map((row) => (
                          <tr key={row.id}>
                            <td className="col-id">#{row.id}</td>
                            <td><strong>{row.name}</strong></td>
                            <td>
                              <a href={`tel:${row.phone}`} className="phone-link">{row.phone}</a>
                            </td>
                            <td><span className="course-pill">{row.course}</span></td>
                            {isSuperAdmin ? (
                              <td>
                                {row.assigned_trainer_name ? (
                                  <span className="assigned-pill">
                                    {row.assigned_trainer_name}
                                  </span>
                                ) : (
                                  <span className="unassigned-pill">Unassigned</span>
                                )}
                              </td>
                            ) : (
                              <td>{row.batch_name || <span className="muted">—</span>}</td>
                            )}
                            <td>
                              <span className={`status-chip status-${row.status}`}>
                                {STATUS_LABELS[row.status]}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="mini-link-pill"
                                onClick={() => openStudentModal(row)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* ============ MODULE 2: ENQUIRIES / MY STUDENTS ============ */}
          {activeModule === "enquiries" ? (
            <div className="admin-stack">
              <div className="admin-filters-card" style={{ margin: 0 }}>
                <div className="admin-search-wrap">
                  <input
                    type="search"
                    placeholder="Search by name, phone, email, course, batch or message..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search enquiries"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="enrolled">Enrolled</option>
                  <option value="closed">Closed</option>
                </select>

                <select
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  aria-label="Filter by course"
                >
                  <option value="all">All Courses</option>
                  {COURSE_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {isSuperAdmin ? (
                  <select
                    value={trainerFilter}
                    onChange={(e) => setTrainerFilter(e.target.value)}
                    aria-label="Filter by assigned trainer"
                  >
                    <option value="all">All Trainers</option>
                    <option value="unassigned">Unassigned Only</option>
                    {trainers.map((t) => (
                      <option key={t.id} value={String(t.id)}>
                        {t.display_name || t.username} ({t.trainer_code})
                      </option>
                    ))}
                  </select>
                ) : null}

                {search || statusFilter !== "all" || courseFilter !== "all" || trainerFilter !== "all" ? (
                  <button
                    type="button"
                    className="mini-link-pill"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                      setCourseFilter("all");
                      setTrainerFilter("all");
                    }}
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              <div className="admin-table-card">
                {enquiries.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="rose-icon"><MessageBubbleIcon size={24} /></span>
                    <h3>{isSuperAdmin ? "No enquiries found" : "No students assigned"}</h3>
                    <p>
                      {isSuperAdmin
                        ? stats.total === 0
                          ? "Student enquiries submitted on the Contact page will appear here automatically."
                          : "Try clearing your search or filter selections."
                        : "Ask the Super Admin to assign students to your Trainer Code."}
                    </p>
                  </div>
                ) : (
                  <div className="admin-table-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Student</th>
                          <th>Phone</th>
                          <th>Course</th>
                          {isSuperAdmin ? <th>Assign Trainer</th> : <th>Batch / Notes</th>}
                          <th>Status</th>
                          {isSuperAdmin ? <th>WhatsApp</th> : null}
                          <th>Submitted</th>
                          <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enquiries.map((row) => (
                          <tr key={row.id}>
                            <td className="col-id">#{row.id}</td>
                            <td>
                              <div className="student-cell">
                                <strong>{row.name}</strong>
                                {row.email ? (
                                  <a href={`mailto:${row.email}`} className="student-email">
                                    <MailIcon size={12} />
                                    <span>{row.email}</span>
                                  </a>
                                ) : (
                                  <span className="student-email muted">No email</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="phone-cell">
                                <a href={`tel:${row.phone}`} className="phone-link">
                                  {row.phone}
                                </a>
                                <a
                                  href={formatWaReplyUrl(row, isSuperAdmin ? null : displayName)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="wa-reply-chip"
                                  title="Reply on WhatsApp"
                                >
                                  <WhatsAppIcon size={13} />
                                  <span>Chat</span>
                                </a>
                              </div>
                            </td>
                            <td>
                              <span className="course-pill">{row.course}</span>
                            </td>
                            {isSuperAdmin ? (
                              <td>
                                <select
                                  className={
                                    row.assigned_trainer_id
                                      ? "trainer-assign-select assigned"
                                      : "trainer-assign-select"
                                  }
                                  value={row.assigned_trainer_id ? String(row.assigned_trainer_id) : ""}
                                  disabled={updatingId === row.id}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    void patchEnquiry(
                                      row.id,
                                      { assignedTrainerId: val ? Number(val) : null },
                                      val
                                        ? `Assigned #${row.id} to trainer.`
                                        : `Unassigned trainer from #${row.id}.`
                                    );
                                  }}
                                  aria-label={`Assign trainer for enquiry ${row.id}`}
                                >
                                  <option value="">Unassigned</option>
                                  {trainers.map((t) => (
                                    <option key={t.id} value={String(t.id)}>
                                      {t.display_name || t.username} ({t.trainer_code})
                                      {!t.is_active ? " [Inactive]" : ""}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            ) : (
                              <td>
                                <div className="student-cell">
                                  <strong>{row.batch_name || "No batch set"}</strong>
                                  <span className="student-email muted">
                                    {row.trainer_notes
                                      ? row.trainer_notes.slice(0, 36) +
                                        (row.trainer_notes.length > 36 ? "…" : "")
                                      : "Click View to add notes"}
                                  </span>
                                </div>
                              </td>
                            )}
                            <td>
                              <select
                                className={`status-select status-${row.status}`}
                                value={row.status}
                                disabled={updatingId === row.id}
                                onChange={(e) =>
                                  void patchEnquiry(
                                    row.id,
                                    { status: e.target.value as EnquiryStatus },
                                    `Enquiry #${row.id} marked as ${STATUS_LABELS[e.target.value as EnquiryStatus]}.`
                                  )
                                }
                                aria-label={`Status for enquiry ${row.id}`}
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="enrolled">Enrolled</option>
                                <option value="closed">Closed</option>
                              </select>
                            </td>
                            {isSuperAdmin ? (
                              <td>
                                <span
                                  className={`wa-badge wa-${row.whatsapp_status}`}
                                  title={row.whatsapp_error || row.whatsapp_message_id || row.whatsapp_status}
                                >
                                  {row.whatsapp_status}
                                </span>
                              </td>
                            ) : null}
                            <td className="col-date">{formatDateTime(row.created_at)}</td>
                            <td>
                              <div className="row-actions end">
                                <button
                                  type="button"
                                  className="mini-link-pill"
                                  onClick={() => openStudentModal(row)}
                                >
                                  View
                                </button>
                                {isSuperAdmin ? (
                                  confirmDeleteId === row.id ? (
                                    <button
                                      type="button"
                                      className="mini-delete-btn confirm"
                                      disabled={updatingId === row.id}
                                      onClick={() => void handleDelete(row.id)}
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="mini-delete-btn"
                                      onClick={() => setConfirmDeleteId(row.id)}
                                    >
                                      Delete
                                    </button>
                                  )
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* ============ MODULE 3: TRAINERS (SUPER ADMIN ONLY) ============ */}
          {activeModule === "trainers" && isSuperAdmin ? (
            <div className="admin-stack">
              {/* Trainer Summary Strip */}
              <div className="trainer-kpi-strip">
                <article className="admin-kpi-card">
                  <span className="rose-icon"><AwardIcon size={21} /></span>
                  <div>
                    <small>Total Trainers</small>
                    <strong>{trainers.length}</strong>
                  </div>
                </article>
                <article className="admin-kpi-card">
                  <span className="rose-icon kpi-enrolled"><CheckIcon size={21} /></span>
                  <div>
                    <small>Active Trainers</small>
                    <strong>{activeTrainersCount}</strong>
                  </div>
                </article>
                <article className="admin-kpi-card">
                  <span className="rose-icon kpi-contacted"><UsersIcon size={21} /></span>
                  <div>
                    <small>Assigned Students</small>
                    <strong>{stats.total - stats.unassignedCount}</strong>
                  </div>
                </article>
                <article className="admin-kpi-card">
                  <span className="rose-icon kpi-new"><ClockIcon size={21} /></span>
                  <div>
                    <small>Unassigned Leads</small>
                    <strong>{stats.unassignedCount}</strong>
                  </div>
                </article>
              </div>

              {/* Issued Credentials Banner */}
              {issuedCredentials ? (
                <div className="credentials-banner" role="status">
                  <div>
                    <span className="eyebrow">Share Trainer Login Credentials</span>
                    <h3>
                      {issuedCredentials.name} ·{" "}
                      <code className="inline-code-pill large">{issuedCredentials.code}</code>
                    </h3>
                    <p>
                      Login URL: <strong>/admin</strong> (Trainer tab) · Code:{" "}
                      <strong>{issuedCredentials.code}</strong> · Password:{" "}
                      <strong>{issuedCredentials.password}</strong>
                    </p>
                  </div>
                  <div className="credentials-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        void copyText(
                          `ByteTheBasics Trainer Login\nTrainer Code: ${issuedCredentials.code}\nPassword: ${issuedCredentials.password}`,
                          "Credentials copied!"
                        )
                      }
                    >
                      <CopyIcon size={15} />
                      <span>Copy Credentials</span>
                    </button>
                    {issuedCredentials.phone ? (
                      <a
                        href={formatTrainerCredentialsWaUrl(
                          issuedCredentials.phone,
                          issuedCredentials.name,
                          issuedCredentials.code,
                          issuedCredentials.password
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-yellow"
                      >
                        <WhatsAppIcon size={16} />
                        <span>Send via WhatsApp</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="mini-link-pill"
                      onClick={() => setIssuedCredentials(null)}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Trainers Directory Table (List First) */}
              <div className="admin-table-card">
                <div className="admin-table-card-head">
                  <h3>All Trainers ({trainers.length})</h3>
                  <button
                    type="button"
                    className="mini-link-pill"
                    onClick={() => void refreshTrainers()}
                  >
                    Refresh List
                  </button>
                </div>
                {trainers.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="rose-icon"><AwardIcon size={24} /></span>
                    <h3>No trainers created yet</h3>
                    <p>
                      Click <strong>+ Add Trainer</strong> in the top right to create a trainer and generate their unique login code.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ marginTop: 6 }}
                      onClick={openAddTrainerModal}
                    >
                      <span>+ Add First Trainer</span>
                    </button>
                  </div>
                ) : (
                  <div className="admin-table-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Unique Code</th>
                          <th>Trainer</th>
                          <th>Specialization</th>
                          <th>Assigned Students</th>
                          <th>Status</th>
                          <th>Created</th>
                          <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trainers.map((t) => {
                          const code = t.trainer_code || t.username;
                          return (
                            <tr key={t.id}>
                              <td>
                                <div className="code-copy-cell">
                                  <code className="inline-code-pill">{code}</code>
                                  <button
                                    type="button"
                                    className="mini-link-pill"
                                    onClick={() => void copyText(code, `Copied ${code}`)}
                                  >
                                    {copiedCode === code ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                                    <span>{copiedCode === code ? "Copied" : "Copy"}</span>
                                  </button>
                                </div>
                              </td>
                              <td>
                                <div className="student-cell">
                                  <strong>{t.display_name || t.username}</strong>
                                  <span className="student-email muted">
                                    {t.phone || t.email || "No contact info"}
                                  </span>
                                </div>
                              </td>
                              <td>{t.specialization || <span className="muted">General Azure</span>}</td>
                              <td>
                                <button
                                  type="button"
                                  className="assigned-count-btn"
                                  onClick={() => {
                                    setTrainerFilter(String(t.id));
                                    selectModule("enquiries");
                                  }}
                                >
                                  {t.assigned_count} student{t.assigned_count === 1 ? "" : "s"} →
                                </button>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className={t.is_active ? "active-toggle on" : "active-toggle off"}
                                  onClick={() => void handleToggleTrainerActive(t)}
                                >
                                  {t.is_active ? "Active" : "Inactive"}
                                </button>
                              </td>
                              <td className="col-date">{formatDateTime(t.created_at)}</td>
                              <td>
                                <div className="row-actions end">
                                  <button
                                    type="button"
                                    className="mini-link-pill"
                                    onClick={() => setViewTrainer(t)}
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    className="mini-link-pill"
                                    onClick={() => openEditTrainerModal(t)}
                                  >
                                    Edit
                                  </button>
                                  {confirmDeleteTrainerId === t.id ? (
                                    <button
                                      type="button"
                                      className="mini-delete-btn confirm"
                                      onClick={() => void handleDeleteTrainer(t.id)}
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="mini-delete-btn"
                                      onClick={() => setConfirmDeleteTrainerId(t.id)}
                                    >
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* ============ MODULE 4: CHANGE OWN PASSWORD ============ */}
          {activeModule === "password" ? (
            <div className="admin-single-module">
              <div className="admin-manage-card corner-wave">
                <div className="ui-card-header">
                  <h2>Update My Password</h2>
                </div>
                <form className="admin-manage-form" onSubmit={handlePasswordChange}>
                  <div className="admin-field-group">
                    <label htmlFor="pw-current">Current Password</label>
                    <div className="input-field">
                      <span className="input-field-icon">
                        <ShieldLockIcon size={17} />
                      </span>
                      <input
                        id="pw-current"
                        type={showPw ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter current password"
                        value={pwForm.currentPassword}
                        onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                        style={{ paddingRight: 44 }}
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label={showPw ? "Hide passwords" : "Show passwords"}
                        onClick={() => setShowPw((prev) => !prev)}
                      >
                        <EyeIcon size={17} />
                      </button>
                    </div>
                  </div>
                  <div className="admin-field-group">
                    <label htmlFor="pw-new">New Password</label>
                    <div className="input-field">
                      <span className="input-field-icon">
                        <ShieldLockIcon size={17} />
                      </span>
                      <input
                        id="pw-new"
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Minimum 6 characters"
                        value={pwForm.newPassword}
                        onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                  <div className="admin-field-group">
                    <label htmlFor="pw-confirm">Confirm New Password</label>
                    <div className="input-field">
                      <span className="input-field-icon">
                        <CheckIcon size={17} />
                      </span>
                      <input
                        id="pw-confirm"
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        value={pwForm.confirmPassword}
                        onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  {pwFeedback ? (
                    <div
                      className={pwFeedback.tone === "ok" ? "admin-inline-ok" : "enquiry-error-box"}
                      role="status"
                    >
                      <p>{pwFeedback.text}</p>
                    </div>
                  ) : null}

                  <button className="whatsapp-button" type="submit" disabled={pwBusy}>
                    <span>{pwBusy ? "Updating password..." : "Update Password"}</span>
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Student / Enquiry Detail Modal */}
      {selectedRow ? (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Student #${selectedRow.id} details`}
          onClick={() => setSelectedRow(null)}
        >
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ui-card-header admin-modal-head">
              <div>
                <small>Student Enquiry #{selectedRow.id}</small>
                <h3>{selectedRow.name}</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close details"
                onClick={() => setSelectedRow(null)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="modal-info-grid">
                <div>
                  <span>Phone</span>
                  <a href={`tel:${selectedRow.phone}`}>{selectedRow.phone}</a>
                </div>
                <div>
                  <span>Email</span>
                  <span>{selectedRow.email || "Not provided"}</span>
                </div>
                <div>
                  <span>Course</span>
                  <strong>{selectedRow.course}</strong>
                </div>
                <div>
                  <span>Submitted</span>
                  <span>{formatDateTime(selectedRow.created_at)}</span>
                </div>
                <div>
                  <span>Lead Status</span>
                  <span className={`status-chip status-${selectedRow.status}`}>
                    {STATUS_LABELS[selectedRow.status]}
                  </span>
                </div>
                <div>
                  <span>Assigned Trainer</span>
                  <span>
                    {selectedRow.assigned_trainer_name
                      ? `${selectedRow.assigned_trainer_name} (${selectedRow.assigned_trainer_code})`
                      : "Unassigned"}
                  </span>
                </div>
              </div>

              <div className="modal-message-box">
                <span>Student Message</span>
                <p>{selectedRow.message || "No message provided."}</p>
              </div>

              <form onSubmit={handleSaveStudentDetails} className="modal-notes-form">
                <div className="admin-field-group">
                  <label htmlFor="modal-batch">Batch Name</label>
                  <input
                    id="modal-batch"
                    type="text"
                    placeholder="e.g. Morning Batch · Jan 2027"
                    value={modalBatch}
                    onChange={(e) => setModalBatch(e.target.value)}
                  />
                </div>
                <div className="admin-field-group">
                  <label htmlFor="modal-notes">Trainer / Follow-up Notes</label>
                  <textarea
                    id="modal-notes"
                    placeholder="Add session progress, follow-up date, or student notes..."
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                  />
                </div>
                <div className="modal-actions">
                  <button type="submit" className="btn btn-yellow" disabled={savingNotes}>
                    <span>{savingNotes ? "Saving..." : "Save Notes & Batch"}</span>
                  </button>
                  <a
                    href={formatWaReplyUrl(selectedRow, isSuperAdmin ? null : displayName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <WhatsAppIcon size={17} />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <a href={`tel:${selectedRow.phone}`} className="btn btn-outline-dark">
                    <PhoneFilledIcon size={16} />
                    <span>Call</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add New Trainer Modal */}
      {addTrainerOpen ? (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Add new trainer"
          onClick={() => setAddTrainerOpen(false)}
        >
          <div className="admin-modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="ui-card-header admin-modal-head">
              <div>
                <small>New Trainer Account</small>
                <h3>Add New Trainer</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close"
                onClick={() => setAddTrainerOpen(false)}
              >
                ×
              </button>
            </div>
            <form className="admin-manage-form" onSubmit={handleCreateTrainer}>
              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="trn-name">Trainer Full Name *</label>
                  <div className="input-field">
                    <span className="input-field-icon"><UserFilledIcon size={17} /></span>
                    <input
                      id="trn-name"
                      type="text"
                      placeholder="e.g. Suresh Kumar"
                      value={newTrainer.displayName}
                      onChange={(e) => setNewTrainer((p) => ({ ...p, displayName: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="trn-phone">Phone / WhatsApp</label>
                  <div className="input-field">
                    <span className="input-field-icon"><PhoneFilledIcon size={17} /></span>
                    <input
                      id="trn-phone"
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={newTrainer.phone}
                      onChange={(e) => setNewTrainer((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="trn-email">Email Address</label>
                  <div className="input-field">
                    <span className="input-field-icon"><MailIcon size={17} /></span>
                    <input
                      id="trn-email"
                      type="email"
                      placeholder="trainer@example.com"
                      value={newTrainer.email}
                      onChange={(e) => setNewTrainer((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="trn-spec">Specialization</label>
                  <div className="input-field">
                    <span className="input-field-icon"><AwardIcon size={17} /></span>
                    <input
                      id="trn-spec"
                      type="text"
                      placeholder="e.g. AZ-104 & Networking"
                      value={newTrainer.specialization}
                      onChange={(e) => setNewTrainer((p) => ({ ...p, specialization: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="trn-code">Unique Code (auto if blank)</label>
                  <div className="input-field">
                    <span className="input-field-icon"><LayersIcon size={17} /></span>
                    <input
                      id="trn-code"
                      type="text"
                      placeholder="Auto (e.g. BTB-TRN-102)"
                      value={newTrainer.trainerCode}
                      onChange={(e) =>
                        setNewTrainer((p) => ({ ...p, trainerCode: e.target.value.toUpperCase() }))
                      }
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="trn-pass">Login Password *</label>
                  <div className="input-field">
                    <span className="input-field-icon"><ShieldLockIcon size={17} /></span>
                    <input
                      id="trn-pass"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Min 6 characters"
                      value={newTrainer.password}
                      onChange={(e) => setNewTrainer((p) => ({ ...p, password: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              </div>

              {addFeedback ? (
                <div
                  className={addFeedback.tone === "ok" ? "admin-inline-ok" : "enquiry-error-box"}
                  role="alert"
                >
                  <p>{addFeedback.text}</p>
                </div>
              ) : null}

              <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => setAddTrainerOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={addBusy}>
                  <span>{addBusy ? "Creating..." : "Create Trainer & Generate Code"}</span>
                  <ArrowRightIcon size={15} strokeWidth={2.4} />
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* View Trainer Details Modal */}
      {viewTrainer ? (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Trainer details"
          onClick={() => setViewTrainer(null)}
        >
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ui-card-header admin-modal-head">
              <div>
                <small>{viewTrainer.trainer_code || viewTrainer.username}</small>
                <h3>{viewTrainer.display_name || viewTrainer.username}</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close"
                onClick={() => setViewTrainer(null)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="modal-info-grid">
                <div>
                  <span>Unique Trainer Code</span>
                  <div className="code-copy-cell">
                    <code className="inline-code-pill large">
                      {viewTrainer.trainer_code || viewTrainer.username}
                    </code>
                    <button
                      type="button"
                      className="mini-link-pill"
                      onClick={() =>
                        void copyText(
                          viewTrainer.trainer_code || viewTrainer.username,
                          "Trainer code copied"
                        )
                      }
                    >
                      <CopyIcon size={12} />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
                <div>
                  <span>Status</span>
                  <span className={viewTrainer.is_active ? "active-toggle on" : "active-toggle off"}>
                    {viewTrainer.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div>
                  <span>Phone</span>
                  {viewTrainer.phone ? (
                    <a href={`tel:${viewTrainer.phone}`}>{viewTrainer.phone}</a>
                  ) : (
                    <span className="muted">Not provided</span>
                  )}
                </div>
                <div>
                  <span>Email</span>
                  {viewTrainer.email ? (
                    <a href={`mailto:${viewTrainer.email}`}>{viewTrainer.email}</a>
                  ) : (
                    <span className="muted">Not provided</span>
                  )}
                </div>
                <div>
                  <span>Specialization</span>
                  <strong>{viewTrainer.specialization || "General Azure"}</strong>
                </div>
                <div>
                  <span>Assigned Students</span>
                  <button
                    type="button"
                    className="assigned-count-btn"
                    onClick={() => {
                      setTrainerFilter(String(viewTrainer.id));
                      setViewTrainer(null);
                      selectModule("enquiries");
                    }}
                  >
                    {viewTrainer.assigned_count} student{viewTrainer.assigned_count === 1 ? "" : "s"} →
                  </button>
                </div>
                <div>
                  <span>Created</span>
                  <span>{formatDateTime(viewTrainer.created_at)}</span>
                </div>
                <div>
                  <span>Last Updated</span>
                  <span>{formatDateTime(viewTrainer.updated_at)}</span>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const target = viewTrainer;
                    setViewTrainer(null);
                    openEditTrainerModal(target);
                  }}
                >
                  <span>Edit Trainer</span>
                </button>
                <button
                  type="button"
                  className="btn btn-yellow"
                  onClick={() => {
                    setTrainerFilter(String(viewTrainer.id));
                    setViewTrainer(null);
                    selectModule("enquiries");
                  }}
                >
                  <span>View Assigned Students</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Edit Trainer Modal */}
      {editTrainer ? (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Edit trainer"
          onClick={() => setEditTrainer(null)}
        >
          <div className="admin-modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="ui-card-header admin-modal-head">
              <div>
                <small>Edit Trainer · #{editTrainer.id}</small>
                <h3>{editTrainer.display_name || editTrainer.username}</h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close"
                onClick={() => setEditTrainer(null)}
              >
                ×
              </button>
            </div>
            <form className="admin-manage-form" onSubmit={handleUpdateTrainer}>
              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-name">Trainer Full Name *</label>
                  <div className="input-field">
                    <span className="input-field-icon"><UserFilledIcon size={17} /></span>
                    <input
                      id="edit-trn-name"
                      type="text"
                      value={editForm.displayName}
                      onChange={(e) => setEditForm((p) => ({ ...p, displayName: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-phone">Phone / WhatsApp</label>
                  <div className="input-field">
                    <span className="input-field-icon"><PhoneFilledIcon size={17} /></span>
                    <input
                      id="edit-trn-phone"
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-email">Email Address</label>
                  <div className="input-field">
                    <span className="input-field-icon"><MailIcon size={17} /></span>
                    <input
                      id="edit-trn-email"
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-spec">Specialization</label>
                  <div className="input-field">
                    <span className="input-field-icon"><AwardIcon size={17} /></span>
                    <input
                      id="edit-trn-spec"
                      type="text"
                      value={editForm.specialization}
                      onChange={(e) => setEditForm((p) => ({ ...p, specialization: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-code">Unique Trainer Code *</label>
                  <div className="input-field">
                    <span className="input-field-icon"><LayersIcon size={17} /></span>
                    <input
                      id="edit-trn-code"
                      type="text"
                      value={editForm.trainerCode}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, trainerCode: e.target.value.toUpperCase() }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="admin-field-group">
                  <label htmlFor="edit-trn-status">Account Status</label>
                  <div className="input-field">
                    <span className="input-field-icon"><CheckIcon size={17} /></span>
                    <select
                      id="edit-trn-status"
                      value={editForm.isActive ? "active" : "inactive"}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, isActive: e.target.value === "active" }))
                      }
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="admin-field-group">
                <label htmlFor="edit-trn-pass">New Password (leave blank to keep current)</label>
                <div className="input-field">
                  <span className="input-field-icon"><ShieldLockIcon size={17} /></span>
                  <input
                    id="edit-trn-pass"
                    type="text"
                    autoComplete="new-password"
                    placeholder="Optional — min 6 characters"
                    value={editForm.newPassword}
                    onChange={(e) => setEditForm((p) => ({ ...p, newPassword: e.target.value }))}
                  />
                </div>
              </div>

              {editError ? (
                <div className="enquiry-error-box" role="alert">
                  <p>{editError}</p>
                </div>
              ) : null}

              <div className="modal-actions" style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => setEditTrainer(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={editBusy}>
                  <span>{editBusy ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className={`admin-toast ${toast.tone}`} role="status" aria-live="polite">
          <CheckIcon size={15} strokeWidth={2.8} />
          <span>{toast.text}</span>
        </div>
      ) : null}
    </div>
  );
}
