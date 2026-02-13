"use client";

import { use } from "react";
import Link from "next/link";
import { useOwner } from "@/hooks/use-owners";
import { usePets } from "@/hooks/use-pets";
import { useConsultations } from "@/hooks/use-consultations";
import { useAuth } from "@/lib/auth-context";
import { useDeleteOwner } from "@/hooks/use-owners";
import { useRouter } from "next/navigation";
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
  ArrowLeft,
  User,
  Phone,
  MapPin,
  PawPrint,
  Stethoscope,
  Plus,
  Eye,
  Edit,
  Calendar,
  Trash,
  TrashIcon,
} from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";

export default function OwnerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const { data: owner, isLoading: ownerLoading } = useOwner(id);


  const { data: pets, isLoading: petsLoading } = usePets({ ownerId: id });
  const { data: consultations } = useConsultations();

  const router = useRouter();
  const deleteOwner = useDeleteOwner();

  const handleDeleteOwner = () => {
    if (!owner) return;
    deleteOwner.mutate(owner.id, {
      onSuccess: () => {
        toast.success("Owner deleted");
        router.push("/owners");
      },
      onError: (err: any) => {
        toast.error(err?.message || "Failed to delete owner");
      },
    });
  };

  // Filter consultations for pets belonging to this owner
  const ownerPetIds = pets?.map((p) => p.id) || [];
  const ownerConsultations = consultations?.filter((c) =>
    c.pet?.id && ownerPetIds.includes(c.pet.id)
  );

  if (ownerLoading) {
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

  if (!owner) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/owners">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Owner Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The owner you&apos;re looking for doesn&apos;t exist or you
              don&apos;t have access.
            </p>
            <Link href="/owners" className="mt-4 inline-block">
              <Button>Back to Owners</Button>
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
          <Link href="/owners">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-full">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {owner.firstName} {owner.lastName || ""}
              </h1>
              <div className="flex items-center gap-2">
                <p className="text-muted-foreground">Owner Profile</p>
                {owner.claimed && (
                  <Badge variant="secondary">Verified</Badge>
                )}
              </div>
            </div>
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2 ml-14 sm:ml-0">
            {!owner.claimed && (

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="destructive">
                    <TrashIcon className="mr-2 h-4 w-4" />
                    Delete Owner
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-106.25">
                  <DialogHeader>
                    <DialogTitle>Are you sure?</DialogTitle>
                    <DialogDescription>
                      <p className="font-bold">
                        This action cannot be undone.
                      </p>
                      <p>
                        This will permanently
                        delete the owner profile
                        and all associated pets and consultations.
                      </p>
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button onClick={handleDeleteOwner} variant="destructive">Delete</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}
      </div>

      {/* Owner Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {owner.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{owner.phone}</span>
              </div>
            )}
            {owner.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{owner.address}</span>
              </div>
            )}
          </div>
          {!owner.phone && !owner.address && (
            <p className="text-muted-foreground">No contact information added</p>
          )}
        </CardContent>
      </Card>

      {/* Pets Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Pets</CardTitle>
            <CardDescription>
              {pets?.length || 0} pet(s) registered
            </CardDescription>
          </div>
          {isAuthenticated && (
            <Link href={`/pets/new?ownerId=${id}`}>
              <Button variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Pet
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {petsLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : pets?.length === 0 ? (
            <div className="text-center py-6">
              <PawPrint className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No pets registered yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pets?.map((pet) => (
                <Link key={pet.id} href={`/pets/${pet.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <PawPrint className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{pet.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {pet.species} • {pet.breed || "Unknown breed"}
                        </p>
                      </div>
                    </div>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Consultations */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Consultations</CardTitle>
          <CardDescription>
            {ownerConsultations?.length || 0} consultation(s) for this owner&apos;s pets
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!ownerConsultations || ownerConsultations.length === 0 ? (
            <div className="text-center py-6">
              <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No consultations yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {ownerConsultations.slice(0, 5).map((consultation) => (
                <Link
                  key={consultation.id}
                  href={`/consultations/${consultation.id}`}
                >
                  <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Stethoscope className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-semibold">{consultation.reason}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(consultation.performedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
