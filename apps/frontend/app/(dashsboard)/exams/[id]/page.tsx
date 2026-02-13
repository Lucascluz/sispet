"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useExamRequest,
  useExamResult,
  useExamResults,
  useDeleteExamRequest,
  useUpdateExamRequest,
} from "@/hooks/use-exams";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  TestTube,
  PawPrint,
  Stethoscope,
  Edit,
  Trash2,
  Calendar,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
} from "lucide-react";

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-500/10 text-yellow-500",
  COMPLETED: "bg-green-500/10 text-green-500",
  CANCELLED: "bg-red-500/10 text-red-500",
};

const statusIcons: Record<string, React.ReactNode> = {
  PENDING: <Clock className="h-4 w-4" />,
  COMPLETED: <CheckCircle className="h-4 w-4" />,
  CANCELLED: <XCircle className="h-4 w-4" />,
};

export default function ExamRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { data: examRequest, isLoading } = useExamRequest(id);
  const { data: examResults } = useExamResults({ petId: examRequest?.petId });
  const deleteExamRequest = useDeleteExamRequest();
  const updateExamRequest = useUpdateExamRequest(id);

  // Find result linked to this request
  const linkedResult = examResults?.find((r) => r.requestId === id);

  const handleDelete = async () => {
    try {
      await deleteExamRequest.mutateAsync(id);
      toast.success("Exam request deleted successfully");
      router.push("/exams");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete exam request"
      );
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await updateExamRequest.mutateAsync({ status: newStatus as any });
      toast.success("Status updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    }
  };

  if (isLoading) {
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

  if (!examRequest) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/exams">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Exam Request Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <TestTube className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The exam request you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access.
            </p>
            <Link href="/exams" className="mt-4 inline-block">
              <Button>Back to Exams</Button>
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
          <Link href="/exams">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <TestTube className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{examRequest.examType}</h1>
                <Badge className={statusColors[examRequest.status] || ""}>
                  <span className="flex items-center gap-1">
                    {statusIcons[examRequest.status]}
                    {examRequest.status}
                  </span>
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Requested{" "}
                {examRequest.requestedAt
                  ? new Date(examRequest.requestedAt).toLocaleDateString()
                  : ""}
              </p>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link href={`/exams/${id}/edit`}>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </Link>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Exam Request</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this exam request? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Patient Info */}
      {examRequest.requestedFor && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <PawPrint className="h-4 w-4 text-primary" />
              </div>
              <div>
                <Link
                  href={`/pets/${examRequest.requestedFor.id}`}
                  className="font-semibold hover:underline"
                >
                  {examRequest.requestedFor.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {examRequest.requestedFor.species} •{" "}
                  {examRequest.requestedFor.breed || "Unknown breed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exam Request Details */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Request Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status Management */}
          {isAuthenticated && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2">
                Update Status
              </h4>
              <Select
                value={examRequest.status}
                onValueChange={handleStatusChange}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          {examRequest.notes && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Notes
              </h4>
              <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
                {examRequest.notes}
              </p>
            </div>
          )}

          {/* Date Information */}
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Requested At
            </h4>
            <p className="font-semibold">
              {examRequest.requestedAt
                ? new Date(examRequest.requestedAt).toLocaleString()
                : "-"}
            </p>
          </div>

          {/* Requested By */}
          {examRequest.requestedBy && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Requested By
              </h4>
              <Link
                href={`/vets/${examRequest.requestedBy.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <div className="p-2 bg-green-500/10 rounded-full">
                  <Stethoscope className="h-4 w-4 text-green-500" />
                </div>
                <span className="font-medium">
                  Dr. {examRequest.requestedBy.firstName || ""}{" "}
                  {examRequest.requestedBy.lastName || ""}
                </span>
              </Link>
            </div>
          )}

          {/* Linked Consultation */}
          {examRequest.consultation && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Linked Consultation
              </h4>
              <Link
                href={`/consultations/${examRequest.consultation.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Badge variant="outline">
                  {examRequest.consultation.reason} -{" "}
                  {new Date(examRequest.consultation.performedAt).toLocaleDateString()}
                </Badge>
              </Link>
            </div>
          )}

          {/* Linked Clinical Record */}
          {examRequest.clinicalRecord && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Linked Clinical Record
              </h4>
              <Link
                href={`/clinical-records/${examRequest.clinicalRecord.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Badge variant="outline">
                  {examRequest.clinicalRecord.title || "Clinical Record"}
                </Badge>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exam Result Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Exam Result</CardTitle>
            <CardDescription>
              {linkedResult
                ? "Result has been recorded for this exam"
                : "No result recorded yet"}
            </CardDescription>
          </div>
          {isAuthenticated && !linkedResult && examRequest.status !== "CANCELLED" && (
            <Link href={`/exams/results/new?requestId=${id}&petId=${examRequest.petId}`}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Result
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {linkedResult ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-2">
                  Result
                </h4>
                <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
                  {linkedResult.result || "No result text provided"}
                </p>
              </div>
              {linkedResult.notes && (
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">
                    Notes
                  </h4>
                  <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
                    {linkedResult.notes}
                  </p>
                </div>
              )}
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Performed At
                </h4>
                <p>
                  {linkedResult.performedAt
                    ? new Date(linkedResult.performedAt).toLocaleString()
                    : "-"}
                </p>
              </div>
              {linkedResult.vet && (
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Performed By
                  </h4>
                  <p>
                    Dr. {linkedResult.vet.firstName || ""}{" "}
                    {linkedResult.vet.lastName || ""}
                  </p>
                </div>
              )}
              <div className="pt-2">
                <Link href={`/exams/results/${linkedResult.id}`}>
                  <Button variant="outline" size="sm">
                    View Full Result
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <TestTube className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                No result has been recorded for this exam request yet.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
