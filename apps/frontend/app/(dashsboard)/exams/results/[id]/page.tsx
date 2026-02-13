"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useExamResult, useDeleteExamResult } from "@/hooks/use-exams";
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
  ArrowLeft,
  TestTube,
  PawPrint,
  Stethoscope,
  Edit,
  Trash2,
  Calendar,
  FileText,
  ClipboardList,
} from "lucide-react";

export default function ExamResultDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { data: examResult, isLoading } = useExamResult(id);
  const deleteExamResult = useDeleteExamResult();

  const handleDelete = async () => {
    try {
      await deleteExamResult.mutateAsync(id);
      toast.success("Exam result deleted successfully");
      router.push("/exams");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete exam result"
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

  if (!examResult) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/exams">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Exam Result Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <TestTube className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The exam result you&apos;re looking for doesn&apos;t exist or you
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
            <div className="p-3 bg-green-500/10 rounded-lg">
              <ClipboardList className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">Exam Result</h1>
                {examResult.request && (
                  <Badge variant="outline">{examResult.request.examType}</Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Performed{" "}
                {examResult.performedAt
                  ? new Date(examResult.performedAt).toLocaleDateString()
                  : ""}
              </p>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link href={`/exams/results/${id}/edit`}>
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
                  <AlertDialogTitle>Delete Exam Result</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this exam result? This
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
      {examResult.pet && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <PawPrint className="h-4 w-4 text-primary" />
              </div>
              <div>
                <Link
                  href={`/pets/${examResult.pet.id}`}
                  className="font-semibold hover:underline"
                >
                  {examResult.pet.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {examResult.pet.species} •{" "}
                  {examResult.pet.breed || "Unknown breed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exam Result Details */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Result Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Result */}
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Result
            </h4>
            <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
              {examResult.result || "No result text provided"}
            </p>
          </div>

          {/* Notes */}
          {examResult.notes && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Notes
              </h4>
              <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
                {examResult.notes}
              </p>
            </div>
          )}

          {/* Date Information */}
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-1 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Performed At
            </h4>
            <p className="font-semibold">
              {examResult.performedAt
                ? new Date(examResult.performedAt).toLocaleString()
                : "-"}
            </p>
          </div>

          {/* Performed By */}
          {examResult.vet && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Performed By
              </h4>
              <Link
                href={`/vets/${examResult.vet.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <div className="p-2 bg-green-500/10 rounded-full">
                  <Stethoscope className="h-4 w-4 text-green-500" />
                </div>
                <span className="font-medium">
                  Dr. {examResult.vet.firstName || ""}{" "}
                  {examResult.vet.lastName || ""}
                </span>
              </Link>
            </div>
          )}

          {/* Linked Exam Request */}
          {examResult.request && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <TestTube className="h-4 w-4" />
                Linked Exam Request
              </h4>
              <Link
                href={`/exams/${examResult.request.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Badge variant="outline">
                  {examResult.request.examType} -{" "}
                  {new Date(examResult.request.requestedAt).toLocaleDateString()}
                </Badge>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
