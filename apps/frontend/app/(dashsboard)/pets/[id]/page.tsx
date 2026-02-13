"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePet, useDeletePet } from "@/hooks/use-pets";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Calendar,
  PawPrint,
  Edit,
  Trash2,
  FileText,
  Stethoscope,
  Plus,
  Eye,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Helper to calculate age from birthDay
function calculateAge(birthDay: Date): number {
  const today = new Date();
  const birth = new Date(birthDay);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function PetDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { data: pet, isLoading } = usePet(id);
  const deletePet = useDeletePet();

  // Filter clinical records and consultations by this pet
  const { data: allClinicalRecords } = useClinicalRecords();
  const { data: allConsultations } = useConsultations();

  const petClinicalRecords = allClinicalRecords?.filter(
    (record) => record.pet?.id === id
  );
  const petConsultations = allConsultations?.filter(
    (consultation) => consultation.pet?.id === id
  );

  const handleDelete = async () => {
    try {
      await deletePet.mutateAsync(id);
      toast.success("Pet deleted successfully");
      router.push("/pets");
    } catch (error) {
      toast.error("Failed to delete pet");
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/pets">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Pet not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/pets">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-full">
              <PawPrint className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{pet.name}</h1>
              <p className="text-muted-foreground">
                {pet.species} • {pet.breed || "Unknown breed"}
              </p>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2 ml-14 sm:ml-0">
            <Link href={`/pets/${id}/edit`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Pet</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete {pet.name}? This action
                    cannot be undone and will remove all associated records.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Pet Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pet Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{pet.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Species</p>
                <Badge variant="outline">{pet.species}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Breed</p>
                <p className="font-medium">{pet.breed || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Age</p>
                <p className="font-medium flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {pet.birthDay ? `${calculateAge(pet.birthDay)} years` : "-"}
                </p>
              </div>
              {pet.birthDay && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Birth Date</p>
                  <p className="font-medium">
                    {new Date(pet.birthDay).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        {isAuthenticated && (
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Create records for {pet.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href={`/clinical-records/new?petId=${id}`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  New Clinical Record
                </Button>
              </Link>
              <Link href={`/consultations/new?petId=${id}`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Stethoscope className="h-4 w-4 mr-2" />
                  New Consultation
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      {/* Clinical Records */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Clinical Records
            </CardTitle>
            <CardDescription>
              {petClinicalRecords?.length || 0} record(s)
            </CardDescription>
          </div>
          {isAuthenticated && (
            <Link href={`/clinical-records/new?petId=${id}`}>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {petClinicalRecords?.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              No clinical records yet
            </p>
          ) : (
            <div className="space-y-3 md:hidden">
              {petClinicalRecords?.slice(0, 5).map((record) => (
                <Link
                  key={record.id}
                  href={`/clinical-records/${record.id}`}
                  className="block"
                >
                  <div className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <p className="font-medium truncate">
                      {record.title || "No diagnosis"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {petClinicalRecords && petClinicalRecords.length > 0 && (
            <Table className="hidden md:table">
              <TableHeader>
                <TableRow>
                  <TableHead>Case</TableHead>
                  <TableHead>Opened </TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {petClinicalRecords.slice(0, 5).map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {record.title || "-"}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {record.openedAt ? new Date(record.openedAt).toLocaleDateString() : "-"}
                    </TableCell>
                    <TableCell>
                      <Link href={`/clinical-records/${record.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {petClinicalRecords && petClinicalRecords.length > 5 && (
            <div className="mt-4 text-center">
              <Link href={`/clinical-records?petId=${id}`}>
                <Button variant="link">View all records</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Consultations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Consultations
            </CardTitle>
            <CardDescription>
              {petConsultations?.length || 0} consultation(s)
            </CardDescription>
          </div>
          {isAuthenticated && (
            <Link href={`/consultations/new?petId=${id}`}>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {petConsultations?.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              No consultations yet
            </p>
          ) : (
            <div className="space-y-3 md:hidden">
              {petConsultations?.slice(0, 5).map((consultation) => (
                <Link
                  key={consultation.id}
                  href={`/consultations/${consultation.id}`}
                  className="block"
                >
                  <div className="p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <p className="font-medium truncate">
                        {consultation.reason || "No reason specified"}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {consultation.performedAt
                        ? new Date(consultation.performedAt).toLocaleDateString()
                        : "No date"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {petConsultations && petConsultations.length > 0 && (
            <Table className="hidden md:table">
              <TableHeader>
                <TableRow>
                  <TableHead>Reason</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {petConsultations.slice(0, 5).map((consultation) => (
                  <TableRow key={consultation.id}>
                    <TableCell className="font-medium">
                      {consultation.reason || "-"}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {typeof consultation.summary === "string" && consultation.summary.trim() !== ""
                        ? consultation.summary
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {consultation.performedAt
                        ? new Date(consultation.performedAt).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Link href={`/consultations/${consultation.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {petConsultations && petConsultations.length > 5 && (
            <div className="mt-4 text-center">
              <Link href={`/consultations?petId=${id}`}>
                <Button variant="link">View all consultations</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
