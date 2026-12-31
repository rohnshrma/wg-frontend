"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Bell,
  BellOff,
  CalendarClock,
  Check,
  CheckCircle2,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  PauseCircle,
  Pencil,
  Phone,
  PlayCircle,
  RotateCcw,
  Smartphone,
  Trash2,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import api from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import InstallmentPlanModal from "@/components/admin/InstallmentPlanModal";
import ConfirmDeleteModal from "@/components/admin/ConfirmDeleteModal";
import PauseAccountModal from "@/components/admin/PauseAccountModal";
import ResumeAccountModal from "@/components/admin/ResumeAccountModal";
import CancelAdmissionModal from "@/components/admin/CancelAdmissionModal";
import StudentCommunications from "@/components/admin/StudentCommunications";
import TopicChecklist from "@/components/dashboard/TopicChecklist";
import EditableDate from "@/components/admin/EditableDate";
import type { Student } from "@/types/student";

const statusClass: Record<Student["status"], string> = {
  pending: "bg-warning-light text-warning",
  approved: "bg-success-light text-success",
  rejected: "bg-destructive-light text-destructive",
  cancelled: "bg-gray-200 text-text-secondary",
};

export default function AdminStudentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isActing, setIsActing] = useState(false);
  const [showInstallments, setShowInstallments] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [showCancelAdmission, setShowCancelAdmission] = useState(false);
  const [isTogglingMute, setIsTogglingMute] = useState(false);
  const [mandate, setMandate] = useState<{ status: string } | null>(null);
  const [isEditingFees, setIsEditingFees] = useState(false);
  const [feesInput, setFeesInput] = useState("");
  const [isSavingFees, setIsSavingFees] = useState(false);
  const [feesWarning, setFeesWarning] = useState("");

  const load = async () => {
    try {
      const res = await api.get(`/students/${params.id}`);
      setStudent(res.data.data);
      api
        .get(`/payments/mandate/student/${params.id}`)
        .then((mandateRes) => setMandate(mandateRes.data.data || null))
        .catch(() => setMandate(null));
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not load student");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const updateStatus = async (action: "approve" | "reject") => {
    const reason = action === "reject" ? window.prompt("Reason for rejection?") : "";
    if (action === "reject" && !reason?.trim()) return;

    setIsActing(true);
    setError("");
    try {
      await api.patch(`/students/${params.id}/${action}`, action === "reject" ? { reason } : undefined);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || `Could not ${action} student`);
    } finally {
      setIsActing(false);
    }
  };

  const toggleMuted = async () => {
    if (!student) return;
    setIsTogglingMute(true);
    setError("");
    try {
      await api.patch(`/students/${params.id}/notifications`, { muted: !student.notificationsMuted });
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not update Do Not Disturb");
    } finally {
      setIsTogglingMute(false);
    }
  };

  const reinstate = async () => {
    if (!window.confirm("Reinstate this admission? Classes resume. Do Not Disturb stays as it is.")) return;
    setIsActing(true);
    setError("");
    try {
      await api.patch(`/students/${params.id}/reinstate`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not reinstate admission");
    } finally {
      setIsActing(false);
    }
  };

  const saveJoiningDate = async (joiningDate: string) => {
    setError("");
    try {
      await api.put(`/students/${params.id}`, { joiningDate });
      await load();
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } }).response?.data?.message || "Could not update the joining date");
      throw err;
    }
  };

  const startEditingFees = () => {
    setFeesInput(String(student?.courseFees ?? 0));
    setIsEditingFees(true);
  };

  const saveFees = async () => {
    const value = Number(feesInput);
    if (!Number.isFinite(value) || value < 0) {
      setError("Enter a valid, non-negative fee amount");
      return;
    }
    setIsSavingFees(true);
    setError("");
    setFeesWarning("");
    try {
      const res = await api.put(`/students/${params.id}`, { courseFees: value });
      if (res.data.warning) setFeesWarning(res.data.warning);
      await load();
      setIsEditingFees(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not update course fees");
    } finally {
      setIsSavingFees(false);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-text-muted">Loading student...</p>;
  }

  if (!student) {
    return (
      <div className="space-y-4">
        {error && <div className="px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">{error}</div>}
        <Link href="/admin/students" className="text-sm text-primary font-semibold flex items-center gap-1 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/admin/students" className="text-sm text-text-secondary font-medium flex items-center gap-1 hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
        <div className="flex flex-wrap justify-end gap-2">
          {student.status === "approved" && (
            <button
              onClick={() => setShowInstallments(true)}
              className="px-3 py-1.5 rounded-lg border border-border text-text-secondary text-xs font-semibold flex items-center gap-1 hover:bg-gray-50"
            >
              <CalendarClock className="w-3.5 h-3.5" /> Installments
            </button>
          )}
          <button
            onClick={toggleMuted}
            disabled={isTogglingMute}
            title={student.notificationsMuted ? "Turn notifications back on" : "Stop all emails and WhatsApp messages to this student"}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 disabled:opacity-50 ${
              student.notificationsMuted
                ? "bg-gray-800 text-white"
                : "border border-border text-text-secondary hover:bg-gray-50"
            }`}
          >
            {student.notificationsMuted ? (
              <><BellOff className="w-3.5 h-3.5" /> DND On</>
            ) : (
              <><Bell className="w-3.5 h-3.5" /> DND</>
            )}
          </button>
          {student.status === "cancelled" ? (
            <button
              onClick={reinstate}
              disabled={isActing}
              className="px-3 py-1.5 rounded-lg bg-success text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reinstate
            </button>
          ) : (
            <button
              onClick={() => setShowCancelAdmission(true)}
              className="px-3 py-1.5 rounded-lg border border-destructive text-destructive text-xs font-semibold flex items-center gap-1 hover:bg-destructive-light"
            >
              <Ban className="w-3.5 h-3.5" /> Cancel Admission
            </button>
          )}
          {student.isPaused ? (
            <button
              onClick={() => setShowResume(true)}
              className="px-3 py-1.5 rounded-lg bg-success text-white text-xs font-semibold flex items-center gap-1"
            >
              <PlayCircle className="w-3.5 h-3.5" /> Resume Account
            </button>
          ) : (
            <button
              onClick={() => setShowPause(true)}
              className="px-3 py-1.5 rounded-lg border border-destructive text-destructive text-xs font-semibold flex items-center gap-1 hover:bg-destructive-light"
            >
              <PauseCircle className="w-3.5 h-3.5" /> Pause Account
            </button>
          )}
          <button
            onClick={() => setShowDelete(true)}
            className="px-3 py-1.5 rounded-lg border border-border text-destructive text-xs font-semibold flex items-center gap-1 hover:bg-destructive-light"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </div>

      {error && <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm"><AlertCircle className="w-4 h-4" /> {error}</div>}
      {student.status === "cancelled" && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-gray-100 text-text-primary text-sm">
          <Ban className="w-4 h-4 mt-0.5 shrink-0 text-destructive" />
          <div>
            <p className="font-semibold">Admission cancelled{student.cancelledAt ? ` on ${formatDate(student.cancelledAt)}` : ""}.</p>
            {student.cancellationReason && <p className="mt-0.5">Reason: {student.cancellationReason}</p>}
            <p className="mt-0.5 text-xs text-text-muted">
              Classes have stopped. All records below are kept unchanged. The reason is internal and isn&apos;t shown to the student.
            </p>
          </div>
        </div>
      )}
      {student.notificationsMuted && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-gray-100 text-text-secondary text-sm">
          <BellOff className="w-4 h-4 mt-0.5 shrink-0" />
          <p>
            <strong className="text-text-primary">Do Not Disturb is on</strong>
            {student.notificationsMutedAt ? ` since ${formatDate(student.notificationsMutedAt)}` : ""}. No emails
            or WhatsApp messages of any kind will be sent to this student until you turn it off.
          </p>
        </div>
      )}
      {student.isPaused && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
          <PauseCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">This account is paused{student.pausedAt ? ` since ${formatDate(student.pausedAt)}` : ""}.</p>
            {student.pauseReason && <p className="mt-0.5">Reason: {student.pauseReason}</p>}
            <p className="mt-0.5 text-xs text-destructive/80">
              The student can still log in — they&apos;ll see this reason in a popup. It stays paused
              until you resume it{student.pauseCategory === "fee_payment" ? " with the payment on record" : ""}.
            </p>
          </div>
        </div>
      )}
      {feesWarning && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-warning-light text-warning text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {feesWarning}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-xl border border-border p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-primary-50 flex items-center justify-center shrink-0">
              {student.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={student.photoUrl} alt={student.fullName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-primary" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-text-primary">{student.fullName}</h2>
              <p className="text-sm text-text-muted">{student.admissionId || "No admission ID yet"}</p>
              <span className={`inline-block mt-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusClass[student.status]}`}>
                {student.status}
              </span>
            </div>
          </div>

          {student.status === "pending" && (
            <div className="flex gap-2">
              <button
                onClick={() => updateStatus("approve")}
                disabled={isActing}
                className="px-4 py-2 rounded-lg bg-success text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => updateStatus("reject")}
                disabled={isActing}
                className="px-4 py-2 rounded-lg bg-destructive text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </div>
          )}
        </div>

        {student.status === "rejected" && student.rejectionReason && (
          <div className="mt-4 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
            <strong>Rejection reason:</strong> {student.rejectionReason}
          </div>
        )}
        {student.status === "approved" && student.approvedAt && (
          <div className="mt-4 px-4 py-3 rounded-lg bg-success-light text-success text-sm">
            Approved on {formatDate(student.approvedAt)}{student.approvedBy?.email ? ` by ${student.approvedBy.email}` : ""}
          </div>
        )}
      </div>

      {/* Personal Info */}
      <Section title="Personal Information" icon={User}>
        <Field label="Date of Birth" value={formatDate(student.dateOfBirth)} />
        <Field label="Gender" value={student.gender} capitalize />
        <Field label="Email" value={student.email} icon={Mail} />
        <Field label="Phone" value={student.studentContactNumber} icon={Phone} />
      </Section>

      {/* Documents */}
      <Section title="Documents" icon={FileText}>
        <DocumentField label="Passport Photo" url={student.photoUrl} />
        <DocumentField label="Aadhaar Card" url={student.aadhaarUrl} />
      </Section>

      {/* Family */}
      <Section title="Family Information" icon={Users}>
        <Field label="Father's Name" value={student.fatherName} />
        <Field label="Mother's Name" value={student.motherName} />
        <Field label="Parent Contact" value={student.parentContactNumber} icon={Phone} />
      </Section>

      {/* Address */}
      <Section title="Address" icon={MapPin}>
        <Field label="Street" value={student.address.street} wide />
        <Field label="City" value={student.address.city} />
        <Field label="State" value={student.address.state} />
        <Field label="Pincode" value={student.address.pincode} />
      </Section>

      {/* Education & Course */}
      <Section title="Education & Course" icon={GraduationCap}>
        <Field label="Qualification" value={student.qualification} />
        <Field label="Course" value={student.courseId?.title || "Not assigned"} />
        <div>
          <p className="text-xs text-text-muted mb-1">Joining Date</p>
          <EditableDate value={student.joiningDate} name="joining date" onSave={saveJoiningDate} />
        </div>
        <Field label="Payment Mode" value={student.paymentMode} capitalize />
      </Section>

      {/* Payment Summary */}
      <div className="bg-white rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-primary">Payment Summary</h3>
          {mandate && (
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize flex items-center gap-1 ${
                mandate.status === "active"
                  ? "bg-success-light text-success"
                  : mandate.status === "paused" || mandate.status === "failed"
                    ? "bg-destructive-light text-destructive"
                    : "bg-gray-100 text-text-muted"
              }`}
            >
              <Smartphone className="w-3 h-3" /> AutoPay: {mandate.status}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-text-muted mb-1">Course Fees</p>
            {isEditingFees ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  autoFocus
                  value={feesInput}
                  onChange={(e) => setFeesInput(e.target.value)}
                  disabled={isSavingFees}
                  className="w-full min-w-0 px-2 py-1 rounded-md border border-border text-sm font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
                <button
                  onClick={saveFees}
                  disabled={isSavingFees}
                  aria-label="Save course fees"
                  className="p-1.5 rounded-md bg-success text-white shrink-0 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsEditingFees(false)}
                  disabled={isSavingFees}
                  aria-label="Cancel editing course fees"
                  className="p-1.5 rounded-md border border-border text-text-secondary shrink-0 disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <p className="font-bold text-text-primary">{formatCurrency(student.courseFees)}</p>
                <button
                  onClick={startEditingFees}
                  aria-label="Edit course fees"
                  className="p-1 rounded-md text-text-muted hover:text-primary hover:bg-primary-50"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-text-muted mb-1">Paid</p>
            <p className="font-bold text-success">{formatCurrency(student.totalPaid)}</p>
          </div>
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-text-muted mb-1">Pending</p>
            <p className="font-bold text-warning">{formatCurrency(student.pendingAmount)}</p>
          </div>
        </div>
      </div>

      {student.courseId && <TopicChecklist studentId={student._id} />}

      <StudentCommunications key={student.updatedAt} studentId={student._id} />

      {showCancelAdmission && (
        <CancelAdmissionModal
          studentId={student._id}
          studentName={student.fullName}
          studentEmail={student.email}
          onClose={() => setShowCancelAdmission(false)}
          onSuccess={async (warning) => {
            setShowCancelAdmission(false);
            setError(warning || "");
            await load();
          }}
        />
      )}

      {showInstallments && (
        <InstallmentPlanModal
          studentId={student._id}
          studentName={student.fullName}
          pendingAmount={student.pendingAmount}
          onClose={() => setShowInstallments(false)}
        />
      )}

      {showDelete && (
        <ConfirmDeleteModal
          title="Delete Student"
          message={`This permanently deletes ${student.fullName}'s admission record, along with their payment and installment history. This cannot be undone.`}
          onClose={() => setShowDelete(false)}
          onConfirm={async () => {
            await api.delete(`/students/${student._id}`);
            router.push("/admin/students");
          }}
        />
      )}

      {showPause && (
        <PauseAccountModal
          studentId={student._id}
          studentName={student.fullName}
          studentEmail={student.email}
          onClose={() => setShowPause(false)}
          onSuccess={async (warning) => {
            setShowPause(false);
            setError(warning || "");
            await load();
          }}
        />
      )}

      {showResume && (
        <ResumeAccountModal
          studentId={student._id}
          studentName={student.fullName}
          pauseCategory={student.pauseCategory}
          pendingAmount={student.pendingAmount}
          onClose={() => setShowResume(false)}
          onSuccess={async () => {
            setShowResume(false);
            await load();
          }}
        />
      )}
    </motion.div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-border p-6">
      <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2">
        <Icon className="w-5 h-5 text-primary" /> {title}
      </h3>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Field({ label, value, wide, capitalize, icon: Icon }: { label: string; value: string; wide?: boolean; capitalize?: boolean; icon?: any }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className={`text-sm font-semibold text-text-primary flex items-center gap-1.5 ${capitalize ? "capitalize" : ""}`}>
        {Icon && <Icon className="w-3.5 h-3.5 text-text-muted shrink-0" />}
        {value || "-"}
      </p>
    </div>
  );
}

function DocumentField({ label, url }: { label: string; url: string }) {
  return (
    <div>
      <p className="text-xs text-text-muted mb-1">{label}</p>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> View Document
        </a>
      ) : (
        <p className="text-sm text-text-muted flex items-center gap-1.5">
          <XCircle className="w-3.5 h-3.5" /> Not uploaded
        </p>
      )}
    </div>
  );
}
