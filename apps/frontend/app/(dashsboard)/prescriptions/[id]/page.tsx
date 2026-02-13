"use client";

import { use } from "react";
import Link from "next/link";
import { usePrescription, useDeletePrescription } from "@/hooks/use-prescriptions";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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
  Pill,
  PawPrint,
  Stethoscope,
  Edit,
  Trash2,
  Calendar,
  FileText,
  AlertTriangle,
} from "lucide-react";

const kindColors: Record<string, string> = {
  MEDICATION: "bg-blue-500/10 text-blue-500",
  EXERCISE: "bg-green-500/10 text-green-500",
  NUTRITION: "bg-orange-500/10 text-orange-500",
  SUPLEMENTATION: "bg-purple-500/10 text-purple-500",
};

const kindLabels: Record<string, string> = {
  MEDICATION: "Medication",
  EXERCISE: "Exercise",
  NUTRITION: "Nutrition",
  SUPLEMENTATION: "Supplementation",
};

export default function PrescriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { data: prescription, isLoading } = usePrescription(id);
  const deletePrescription = useDeletePrescription();

  const handleDelete = async () => {
    try {
      await deletePrescription.mutateAsync(id);
      toast.success("Prescription deleted successfully");
      router.push("/prescriptions");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete prescription"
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

  if (!prescription) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/prescriptions">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Prescription Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <Pill className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The prescription you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access.
            </p>
            <Link href="/prescriptions" className="mt-4 inline-block">
              <Button>Back to Prescriptions</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isExpired =
    prescription.prescribedUntil &&
    new Date(prescription.prescribedUntil) < new Date();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/prescriptions">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <Pill className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">Prescription</h1>
                <Badge className={kindColors[prescription.kind] || ""}>
                  {kindLabels[prescription.kind] || prescription.kind}
                </Badge>
                {isExpired && (
                  <Badge variant="destructive">Expired</Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Created{" "}
                {prescription.createdAt
                  ? new Date(prescription.createdAt).toLocaleDateString()
                  : ""}
              </p>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Link href={`/prescriptions/${id}/edit`}>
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
                  <AlertDialogTitle>Delete Prescription</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this prescription? This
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
      {prescription.pet && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <PawPrint className="h-4 w-4 text-primary" />
              </div>
              <div>
                <Link
                  href={`/pets/${prescription.pet.id}`}
                  className="font-semibold hover:underline"
                >
                  {prescription.pet.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {prescription.pet.species} •{" "}
                  {prescription.pet.breed || "Unknown breed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Prescription Details */}
      <Card>
        <CardHeader>
          <CardTitle>Prescription Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Instructions */}
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Instructions
            </h4>
            <p className="whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
              {prescription.instructions}
            </p>
          </div>

          {/* Restrictions */}
          {prescription.restrictions && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Restrictions / Warnings
              </h4>
              <p className="whitespace-pre-wrap bg-destructive/10 text-destructive p-4 rounded-lg">
                {prescription.restrictions}
              </p>
            </div>
          )}

          {/* Date Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-1 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Prescribed At
              </h4>
              <p className="font-semibold">
                {prescription.prescribedAt
                  ? new Date(prescription.prescribedAt).toLocaleString()
                  : "-"}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-1 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Valid Until
              </h4>
              <p className={`font-semibold ${isExpired ? "text-destructive" : ""}`}>
                {prescription.prescribedUntil
                  ? new Date(prescription.prescribedUntil).toLocaleString()
                  : "Indefinite"}
              </p>
            </div>
          </div>

          {/* Prescribed By */}
          {prescription.vet && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Prescribed By
              </h4>
              <Link
                href={`/vets/${prescription.vet.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <div className="p-2 bg-green-500/10 rounded-full">
                  <Stethoscope className="h-4 w-4 text-green-500" />
                </div>
                <span className="font-medium">
                  Dr. {prescription.vet.firstName || ""}{" "}
                  {prescription.vet.lastName || ""}
                </span>
              </Link>
            </div>
          )}

          {/* Linked Clinical Record */}
          {prescription.clinicalRecord && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Linked Clinical Record
              </h4>
              <Link
                href={`/clinical-records/${prescription.clinicalRecord.id}`}
                className="inline-flex items-center gap-2 hover:underline"
              >
                <Badge variant="outline">
                  {prescription.clinicalRecord.title || "Clinical Record"}
                </Badge>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
