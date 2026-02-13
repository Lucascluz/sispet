"use client";

import { use } from "react";
import Link from "next/link";
import { useConsultation } from "@/hooks/use-consultations";
import { useExamRequests, useCreateExamRequest } from "@/hooks/use-exams";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Stethoscope,
  PawPrint,
  TestTube,
  Plus,
  Edit,
  Calendar,
  Loader2,
} from "lucide-react";

// Add Exam Request Dialog
function AddExamRequestDialog({
  consultationId,
  petId,
}: {
  consultationId: string;
  petId: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const createExamRequest = useCreateExamRequest();

  const [formData, setFormData] = useState({
    examType: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!petId) {
      toast.error("Cannot create exam request: no pet associated");
      return;
    }
    setIsLoading(true);
    try {
      await createExamRequest.mutateAsync({
        consultationId,
        petId,
        examType: formData.examType,
        notes: formData.notes || undefined,
      });
      toast.success("Exam request created!");
      setOpen(false);
      setFormData({ examType: "", notes: "" });
    } catch (error) {
      toast.error("Failed to create exam request");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Request Exam
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Request Exam</DialogTitle>
            <DialogDescription>
              Request a new exam for this consultation
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="examType">Exam Type *</Label>
              <Input
                id="examType"
                value={formData.examType}
                onChange={(e) =>
                  setFormData({ ...formData, examType: e.target.value })
                }
                placeholder="e.g., Blood test, X-ray, Ultrasound"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Request Exam
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ConsultationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const { data: consultation, isLoading: consultationLoading } =
    useConsultation(id);
  const { data: examRequests } = useExamRequests({ petId: consultation?.pet?.id });

  // Filter exam requests for this consultation
  const consultationExams = examRequests?.filter(
    (exam) => exam.consultationId === id
  );

  if (consultationLoading) {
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

  if (!consultation) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/consultations">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Consultation Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The consultation you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access.
            </p>
            <Link href="/consultations" className="mt-4 inline-block">
              <Button>Back to Consultations</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/consultations">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <Stethoscope className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{consultation.reason}</h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(consultation.performedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <Link href={`/consultations/${id}/edit`}>
            <Button variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
        )}
      </div>

      {/* Patient Info */}
      {consultation.pet && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <PawPrint className="h-4 w-4 text-primary" />
              </div>
              <div>
                <Link
                  href={`/pets/${consultation.pet.id}`}
                  className="font-semibold hover:underline"
                >
                  {consultation.pet.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {consultation.pet.species} • {consultation.pet.breed || "Unknown breed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Consultation Details */}
      <Card>
        <CardHeader>
          <CardTitle>Consultation Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">
              Reason for Visit
            </h4>
            <p className="font-semibold">{consultation.reason}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">
              Summary
            </h4>
            <p className="whitespace-pre-wrap">{consultation.summary}</p>
          </div>
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1">
              Performed At
            </h4>
            <p>{new Date(consultation.performedAt).toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>

      {/* Exam Requests */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-purple-500" />
              Exam Requests
            </CardTitle>
            <CardDescription>
              {consultationExams?.length || 0} exam(s) requested
            </CardDescription>
          </div>
          {isAuthenticated && (
            <AddExamRequestDialog
              consultationId={id}
              petId={consultation.pet?.id}
            />
          )}
        </CardHeader>
        <CardContent>
          {!consultationExams || consultationExams.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No exam requests for this consultation
            </p>
          ) : (
            <div className="space-y-3">
              {consultationExams.map((exam) => (
                <div
                  key={exam.id}
                  className="p-3 rounded-lg border"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{exam.examType}</p>
                      {exam.notes && (
                        <p className="text-sm text-muted-foreground">
                          {exam.notes}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Requested: {new Date(exam.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        exam.status === "COMPLETED" ? "default" : "secondary"
                      }
                    >
                      {exam.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions for Vet */}
      {isAuthenticated && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Link href={`/clinical-records/new?petId=${consultation.pet?.id || ""}`}>
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Clinical Record
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
