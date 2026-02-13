"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClinicalRecord, useDeleteClinicalRecord, useUpdateClinicalRecord } from "@/hooks/use-clinical-records";
import { usePrescriptions } from "@/hooks/use-prescriptions";
import {
  useExamRequests,
  useExamResults,
  useCreateExamResult,
} from "@/hooks/use-exams";
import { useConsultations } from "@/hooks/use-consultations";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  FileText,
  PawPrint,
  Pill,
  TestTube,
  ClipboardCheck,
  Plus,
  Edit,
  Printer,
  Loader2,
  Trash2,
  Stethoscope,
  Link as LinkIcon,
} from "lucide-react";

// Link Existing Consultations Dialog
function LinkConsultationsDialog({
  clinicalRecordId,
  petId,
  vetId,
  onLinked,
}: {
  clinicalRecordId: string;
  petId: string;
  vetId: string;
  onLinked: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const updateRecord = useUpdateClinicalRecord(clinicalRecordId);
  const { data: availableConsultations } = useConsultations({ 
    petId, 
    unlinked: true, 
    q: searchQ 
  });

  // Filter consultations to only include those performed by the same vet
  const filteredConsultations = availableConsultations?.filter((c) => {
    // Handle potential DTO vs Prisma mismatch (performedBy vs vet)
    const consultationVetId =
      (c as any).performedBy?.id || (c as any).vet?.id || (c as any).vetId;
    return consultationVetId === vetId;
  });

  async function handleLink() {
    if (selectedIds.length === 0) return;
    setIsLoading(true);
    try {
      await updateRecord.mutateAsync({ consultationIds: selectedIds });
      toast.success(`${selectedIds.length} consultation(s) linked!`);
      setOpen(false);
      setSelectedIds([]);
      onLinked();
    } catch (error) {
      toast.error("Failed to link consultations");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <LinkIcon className="mr-2 h-4 w-4" />
          Link Existing
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Link Consultations</DialogTitle>
          <DialogDescription>
            Select consultations not linked to any clinical record.
            Only consultations performed by you are shown.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Search consultations..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
          <div className="max-h-64 overflow-auto space-y-2">
            {filteredConsultations && filteredConsultations.length > 0 ? (
              filteredConsultations.map((c) => (
                <label
                  key={c.id}
                  className="flex items-start gap-3 p-2 rounded-lg border hover:bg-muted/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selectedIds.includes(c.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((s) => [...s, c.id]);
                      } else {
                        setSelectedIds((s) => s.filter((id) => id !== c.id));
                      }
                    }}
                  />
                  <div className="text-sm flex-1">
                    <div className="font-medium">{c.reason}</div>
                    {c.summary && (
                      <div className="text-muted-foreground line-clamp-1">{c.summary}</div>
                    )}
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(c.performedAt).toLocaleDateString()}
                    </div>
                  </div>
                </label>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No eligible unlinked consultations found
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleLink} disabled={isLoading || selectedIds.length === 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Link {selectedIds.length > 0 && `(${selectedIds.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Link Existing Prescriptions Dialog
function LinkPrescriptionsDialog({
  clinicalRecordId,
  petId,
  onLinked,
}: {
  clinicalRecordId: string;
  petId: string;
  onLinked: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const updateRecord = useUpdateClinicalRecord(clinicalRecordId);
  const { data: availablePrescriptions } = usePrescriptions({ 
    petId, 
    unlinked: true, 
    q: searchQ 
  });

  async function handleLink() {
    if (selectedIds.length === 0) return;
    setIsLoading(true);
    try {
      await updateRecord.mutateAsync({ prescriptionIds: selectedIds });
      toast.success(`${selectedIds.length} prescription(s) linked!`);
      setOpen(false);
      setSelectedIds([]);
      onLinked();
    } catch (error) {
      toast.error("Failed to link prescriptions");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <LinkIcon className="mr-2 h-4 w-4" />
          Link Existing
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Link Prescriptions</DialogTitle>
          <DialogDescription>
            Select prescriptions not linked to any clinical record
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Search prescriptions..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
          <div className="max-h-64 overflow-auto space-y-2">
            {availablePrescriptions && availablePrescriptions.length > 0 ? (
              availablePrescriptions.map((p) => (
                <label
                  key={p.id}
                  className="flex items-start gap-3 p-2 rounded-lg border hover:bg-muted/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selectedIds.includes(p.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((s) => [...s, p.id]);
                      } else {
                        setSelectedIds((s) => s.filter((id) => id !== p.id));
                      }
                    }}
                  />
                  <div className="text-sm flex-1">
                    <div className="font-medium">{p.instructions}</div>
                    <div className="flex gap-2 text-xs text-muted-foreground mt-1">
                      <Badge variant="outline" className="text-[10px] h-4">{p.kind}</Badge>
                      <span>{new Date(p.prescribedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </label>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No unlinked prescriptions available
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleLink} disabled={isLoading || selectedIds.length === 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Link {selectedIds.length > 0 && `(${selectedIds.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Link Existing Exam Requests Dialog
function LinkExamRequestsDialog({
  clinicalRecordId,
  petId,
  onLinked,
}: {
  clinicalRecordId: string;
  petId: string;
  onLinked: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const updateRecord = useUpdateClinicalRecord(clinicalRecordId);
  const { data: availableExamRequests } = useExamRequests({ 
    petId, 
    unlinked: true, 
    q: searchQ 
  });

  async function handleLink() {
    if (selectedIds.length === 0) return;
    setIsLoading(true);
    try {
      await updateRecord.mutateAsync({ examRequestIds: selectedIds });
      toast.success(`${selectedIds.length} exam request(s) linked!`);
      setOpen(false);
      setSelectedIds([]);
      onLinked();
    } catch (error) {
      toast.error("Failed to link exam requests");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <LinkIcon className="mr-2 h-4 w-4" />
          Link Existing
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Link Exam Requests</DialogTitle>
          <DialogDescription>
            Select exam requests not linked to any clinical record
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Search exam requests..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
          <div className="max-h-64 overflow-auto space-y-2">
            {availableExamRequests && availableExamRequests.length > 0 ? (
              availableExamRequests.map((r) => (
                <label
                  key={r.id}
                  className="flex items-start gap-3 p-2 rounded-lg border hover:bg-muted/50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selectedIds.includes(r.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((s) => [...s, r.id]);
                      } else {
                        setSelectedIds((s) => s.filter((id) => id !== r.id));
                      }
                    }}
                  />
                  <div className="text-sm flex-1">
                    <div className="font-medium">{r.examType}</div>
                    {r.notes && (
                      <div className="text-muted-foreground line-clamp-1">{r.notes}</div>
                    )}
                    <div className="flex gap-2 text-xs text-muted-foreground mt-1">
                      <Badge variant="secondary" className="text-[10px] h-4">{r.status}</Badge>
                      <span>{new Date(r.requestedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </label>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No unlinked exam requests available
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleLink} disabled={isLoading || selectedIds.length === 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Link {selectedIds.length > 0 && `(${selectedIds.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddExamResultDialog({
  petId,
  requestId,
  examType,
}: {
  petId: string;
  requestId: string;
  examType: string;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const createExamResult = useCreateExamResult();
  
  const [formData, setFormData] = useState({
    result: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      await createExamResult.mutateAsync({
        petId,
        requestId,
        result: formData.result,
        notes: formData.notes || undefined,
      });

      toast.success("Result added successfully");
      setFormData({ result: "", notes: "" });
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add result"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Result
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Result for {examType}</DialogTitle>
          <DialogDescription>
            Enter the findings for this exam
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="result">Findings/Result *</Label>
            <Textarea
              id="result"
              required
              rows={5}
              placeholder="Enter exam findings..."
              value={formData.result}
              onChange={(e) =>
                setFormData({ ...formData, result: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              placeholder="Additional notes..."
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Result
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function calculateAge(birthDate: string | Date) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function ClinicalRecordDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { data: record, isLoading: recordLoading, refetch: refetchRecord } = useClinicalRecord(id);
  const { data: prescriptions, refetch: refetchPrescriptions } = usePrescriptions({ petId: record?.pet?.id ?? undefined });
  const { data: examRequests, refetch: refetchExamRequests } = useExamRequests({ petId: record?.pet?.id ?? undefined });
  const { data: examResults } = useExamResults({ petId: record?.pet?.id ?? undefined });
  const { data: consultations, refetch: refetchConsultations } = useConsultations({ petId: record?.pet?.id ?? undefined });
  const deleteClinicalRecord = useDeleteClinicalRecord();
  const [isDeleting, setIsDeleting] = useState(false);

  // Refetch all data after linking
  const handleLinked = () => {
    refetchRecord();
    refetchPrescriptions();
    refetchExamRequests();
    refetchConsultations();
  };

  // Filter prescriptions for this record
  const recordPrescriptions = prescriptions?.filter(
    (p) => p.clinicalRecord?.id === id
  );

  // Filter consultations for this record
  const recordConsultations = consultations?.filter(
    (c) => (c as any).clinicalRecords?.some((cr: any) => cr.id === id)
  );

  // Get results for exam requests
  const getResultForRequest = (reqId: string) => {
    return examResults?.find((r) => r.requestId === reqId);
  };

  // Filter exam requests for this record
  const recordExamRequests = examRequests?.filter(
    (r) => (r as any).clinicalRecordId === id || (r as any).clinicalRecord?.id === id
  );

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteClinicalRecord.mutateAsync(id);
      toast.success("Clinical record deleted successfully");
      router.push("/clinical-records");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete clinical record"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  if (recordLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/clinical-records">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Record Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The clinical record you&apos;re looking for doesn&apos;t exist or
              you don&apos;t have access.
            </p>
            <Link href="/clinical-records" className="mt-4 inline-block">
              <Button>Back to Records</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/clinical-records">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-500/10 rounded-lg">
              <FileText className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{record.title || "Clinical Record"}</h1>
              <p className="text-sm text-muted-foreground">
                Record ID: {record.id.slice(0, 8)}...
              </p>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant={record.status === "CLOSED" ? "outline" : "secondary"}>
                  {record.status}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  Opened: {new Date(record.openedAt).toLocaleDateString()}
                  {record.closedAt && (
                    <span> • Closed: {new Date(record.closedAt).toLocaleDateString()}</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2 ml-14 sm:ml-0">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          {isAuthenticated && (
            <>
              <Link href={`/clinical-records/${id}/edit`}>
                <Button variant="outline" size="sm">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </Link>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Clinical Record</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this clinical record? This action cannot be undone.
                      Related prescriptions, consultations, and exam requests will be unlinked but not deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block">
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold">Clinical Record</h1>
          <p className="text-sm">Record ID: {record.id}</p>
        </div>
      </div>

      {/* Patient Info */}
      {record.pet && (
        <Card className="print:border-0 print:shadow-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full print:hidden">
                <PawPrint className="h-4 w-4 text-primary" />
              </div>
              <div>
                <Link
                  href={`/pets/${record.pet.id}`}
                  className="font-semibold hover:underline print:no-underline"
                >
                  {record.pet.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {record.pet.species} • {record.pet.breed || "Unknown breed"}
                  {record.pet.birthDay && ` • ${calculateAge(record.pet.birthDay)} years old`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Clinical Information */}
      <Card className="print:border-0 print:shadow-none">
        <CardHeader>
          <CardTitle>Clinical Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">Title</h4>
            <p className="whitespace-pre-wrap">{record.title ?? "-"}</p>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-1">Status</h4>
              <Badge variant={record.status === "CLOSED" ? "outline" : "secondary"}>
                {record.status}
              </Badge>
            </div>
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-1">Opened</h4>
              <p>{new Date(record.openedAt).toLocaleDateString()}</p>
            </div>
            {record.closedAt && (
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">Closed</h4>
                <p>{new Date(record.closedAt).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Consultations */}
      <Card className="print:border-0 print:shadow-none">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-blue-500" />
              Consultations
            </CardTitle>
            <CardDescription>
              {recordConsultations?.length || 0} consultation(s)
            </CardDescription>
          </div>
          {isAuthenticated && record.pet?.id && (
            <div className="print:hidden flex gap-2">
              <LinkConsultationsDialog
                clinicalRecordId={id}
                petId={record.pet.id}
                vetId={record.vet.id}
                onLinked={handleLinked}
              />
              <Link href={`/consultations/new?petId=${record.pet.id}&clinicalRecordId=${id}`}>
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New
                </Button>
              </Link>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {!recordConsultations || recordConsultations.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No consultations linked to this record
            </p>
          ) : (
            <div className="space-y-3">
              {recordConsultations.map((consultation) => (
                <Link
                  key={consultation.id}
                  href={`/consultations/${consultation.id}`}
                  className="block"
                >
                  <div className="p-3 rounded-lg border hover:bg-muted/50 transition-colors print:border-gray-300">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold">
                          {consultation.reason || "Consultation"}
                        </p>
                        {consultation.summary && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {consultation.summary}
                          </p>
                        )}
                      </div>
                      <Badge variant="outline">
                        {new Date(consultation.performedAt).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prescriptions */}
      <Card className="print:border-0 print:shadow-none">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5 text-orange-500" />
              Prescriptions
            </CardTitle>
            <CardDescription>
              {recordPrescriptions?.length || 0} prescription(s)
            </CardDescription>
          </div>
          {isAuthenticated && record.pet?.id && (
            <div className="print:hidden flex gap-2">
              <LinkPrescriptionsDialog
                clinicalRecordId={id}
                petId={record.pet.id}
                onLinked={handleLinked}
              />
              <Link href={`/prescriptions/new?petId=${record.pet.id}&clinicalRecordId=${id}`}>
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New
                </Button>
              </Link>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {!recordPrescriptions || recordPrescriptions.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No prescriptions added
            </p>
          ) : (
            <div className="space-y-3">
              {recordPrescriptions.map((prescription) => (
                <div
                  key={prescription.id}
                  className="p-3 rounded-lg border print:border-gray-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold">{prescription.instructions}</p>
                      {prescription.restrictions && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Restrictions: {prescription.restrictions}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline">{prescription.kind}</Badge>
                  </div>
                  {prescription.prescribedAt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Prescribed: {new Date(prescription.prescribedAt).toLocaleDateString()}
                      {prescription.prescribedUntil && (
                        <> until {new Date(prescription.prescribedUntil).toLocaleDateString()}</>
                      )}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exam Requests & Results */}
      <Card className="print:border-0 print:shadow-none">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-purple-500" />
              Exams
            </CardTitle>
            <CardDescription>
              {recordExamRequests?.length || 0} exam request(s)
            </CardDescription>
          </div>
          {isAuthenticated && record.pet?.id && (
            <div className="print:hidden flex gap-2">
              <LinkExamRequestsDialog
                clinicalRecordId={id}
                petId={record.pet.id}
                onLinked={handleLinked}
              />
              <Link href={`/exams/new?petId=${record.pet.id}&clinicalRecordId=${id}`}>
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New
                </Button>
              </Link>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {!recordExamRequests || recordExamRequests.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No exam requests linked to this record
            </p>
          ) : (
            <div className="space-y-4">
              {recordExamRequests.map((request) => {
                const result = getResultForRequest(request.id);
                return (
                  <div
                    key={request.id}
                    className="p-3 rounded-lg border print:border-gray-300"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{request.examType}</p>
                        {request.notes && (
                          <p className="text-sm text-muted-foreground">
                            {request.notes}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Requested: {new Date(request.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={
                          request.status === "COMPLETED" ? "default" : "secondary"
                        }
                      >
                        {request.status}
                      </Badge>
                    </div>

                    {/* Result */}
                    {result ? (
                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center gap-2 mb-2">
                          <ClipboardCheck className="h-4 w-4 text-green-500" />
                          <span className="font-medium text-sm">Result</span>
                        </div>
                        {result.result && (
                          <p className="text-sm whitespace-pre-wrap">
                            {result.result}
                          </p>
                        )}
                        {result.notes && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Notes: {result.notes}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Performed: {new Date(result.performedAt).toLocaleDateString()}
                        </p>
                      </div>
                    ) : (
                      isAuthenticated &&
                      record.pet?.id && (
                        <div className="mt-3 pt-3 border-t print:hidden">
                          <AddExamResultDialog
                            petId={record.pet.id}
                            requestId={request.id}
                            examType={request.examType}
                          />
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}