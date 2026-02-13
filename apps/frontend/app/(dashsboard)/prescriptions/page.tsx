"use client";

import { useState } from "react";
import Link from "next/link";
import { usePrescriptions, useDeletePrescription } from "@/hooks/use-prescriptions";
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
  Plus,
  Search,
  Pill,
  Eye,
  PawPrint,
  Stethoscope,
  Trash2,
  Edit,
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

export default function PrescriptionsPage() {
  const { isAuthenticated } = useAuth();
  const { data: prescriptions, isLoading } = usePrescriptions();
  const deletePrescription = useDeletePrescription();
  const [search, setSearch] = useState("");

  const filteredPrescriptions = prescriptions?.filter((prescription) => {
    const searchLower = search.toLowerCase();
    const petName = prescription.pet?.name?.toLowerCase() || "";
    const vetName =
      `${prescription.vet?.firstName || ""} ${prescription.vet?.lastName || ""}`.toLowerCase();
    const kind = (prescription.kind || "").toLowerCase();
    const instructions = (prescription.instructions || "").toLowerCase();
    return (
      petName.includes(searchLower) ||
      vetName.includes(searchLower) ||
      kind.includes(searchLower) ||
      instructions.includes(searchLower)
    );
  });

  const handleDelete = async (id: string) => {
    try {
      await deletePrescription.mutateAsync(id);
      toast.success("Prescription deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete prescription"
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Prescriptions</h1>
          <p className="text-muted-foreground">
            Manage patient prescriptions and treatments
          </p>
        </div>
        {isAuthenticated && (
          <Link href="/prescriptions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Prescription
            </Button>
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by pet, vet, type or instructions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))
        ) : filteredPrescriptions?.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Pill className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No prescriptions found" : "No prescriptions yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredPrescriptions?.map((prescription) => (
            <Card key={prescription.id} className="hover:bg-muted/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <Pill className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge className={kindColors[prescription.kind] || ""}>
                          {kindLabels[prescription.kind] || prescription.kind}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium line-clamp-1 mt-1">
                        {prescription.instructions}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <PawPrint className="h-3 w-3" />
                        {prescription.pet?.name || "Unknown pet"}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Stethoscope className="h-3 w-3" />
                        Dr. {prescription.vet?.firstName || ""}{" "}
                        {prescription.vet?.lastName || ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/prescriptions/${prescription.id}`}>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Desktop table view */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Prescriptions List</CardTitle>
          <CardDescription>
            {filteredPrescriptions?.length || 0} prescription(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredPrescriptions?.length === 0 ? (
            <div className="text-center py-8">
              <Pill className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No prescriptions found" : "No prescriptions yet"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Instructions</TableHead>
                  <TableHead>Prescribed By</TableHead>
                  <TableHead>Prescribed At</TableHead>
                  <TableHead>Valid Until</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrescriptions?.map((prescription) => (
                  <TableRow key={prescription.id}>
                    <TableCell>
                      <Badge className={kindColors[prescription.kind] || ""}>
                        {kindLabels[prescription.kind] || prescription.kind}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <PawPrint className="h-4 w-4 text-muted-foreground" />
                        {prescription.pet?.name || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="line-clamp-1 max-w-xs">
                        {prescription.instructions}
                      </span>
                    </TableCell>
                    <TableCell>
                      Dr. {prescription.vet?.firstName || ""}{" "}
                      {prescription.vet?.lastName || ""}
                    </TableCell>
                    <TableCell>
                      {prescription.prescribedAt
                        ? new Date(prescription.prescribedAt).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {prescription.prescribedUntil
                        ? new Date(prescription.prescribedUntil).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/prescriptions/${prescription.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/prescriptions/${prescription.id}/edit`}>
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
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
                                onClick={() => handleDelete(prescription.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
