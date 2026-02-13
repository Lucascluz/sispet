"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreatePet } from "@/hooks/use-pets";
import { useOwners } from "@/hooks/use-owners";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

import { PetSpecies, PetSpeciesSchema } from "@shared/types/pet";
import { CreatePetDtoSchema } from "@shared/dtos/pet.dto";

type PetForm = z.infer<typeof CreatePetDtoSchema>;

export default function NewPetPage() {

  const searchParams = useSearchParams();
  const ownerIdParam = searchParams?.get("ownerId");
  const ownerIdString = Array.isArray(ownerIdParam) ? ownerIdParam[0] : ownerIdParam;
  const router = useRouter();
  const createPet = useCreatePet();
  const { data: owners, isLoading: ownersLoading } = useOwners();
  const [selectedOwnerId, setSelectedOwnerId] = useState(ownerIdString || "");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<PetForm>({
    resolver: zodResolver(CreatePetDtoSchema),
    defaultValues: {
      species: "DOG",
    },
  });

  const onSubmit = async (data: PetForm) => {
    try {
      // Convert birthDay string to Date if present and not empty
      const birthDay = data.birthDay && data.birthDay !== "" 
        ? (typeof data.birthDay === "string" ? new Date(data.birthDay) : data.birthDay)
        : undefined;

      const payload = {
        name: data.name,
        birthDay,
        species: data.species,
        breed: data.breed,
        ownerId: data.ownerId,
      };
      

      await createPet.mutateAsync(payload);
      toast.success("Pet created successfully");
      router.push("/pets");
    } catch (error) {
      toast.error("Failed to create pet");
      console.error(error);
    }
  };

  useEffect(() => {
    if (ownerIdString) {
      setSelectedOwnerId(ownerIdString);
      setValue("ownerId", ownerIdString);
    }
  }, [ownerIdString, setValue]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/pets">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Pet</h1>
          <p className="text-muted-foreground">Register a new patient</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Pet Information</CardTitle>
          <CardDescription>Enter the pet&apos;s details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Owner Selection */}
            <div className="space-y-2">
              <Label htmlFor="ownerId">Owner *</Label>
              <Select
                defaultValue={ownerIdString || ""}
                value={selectedOwnerId}
                onValueChange={(value) => {
                  setSelectedOwnerId(value);
                  setValue("ownerId", value);
                }}
                disabled={ownersLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select owner" />
                </SelectTrigger>
                <SelectContent>
                  {owners?.map((owner) => (
                    <SelectItem key={owner.id} value={owner.id}>
                      {owner.firstName} {owner.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.ownerId && (
                <p className="text-sm text-destructive">
                  {errors.ownerId.message}
                </p>
              )}
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="Pet name"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            {/* Species */}
            <div className="space-y-2">
              <Label>Species *</Label>
              <Select
                defaultValue="DOG"
                onValueChange={(value) =>
                  setValue(
                    "species",
                    value as PetSpecies
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PetSpeciesSchema.options.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value.charAt(0) + value.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.species && (
                <p className="text-sm text-destructive">
                  {errors.species.message}
                </p>
              )}
            </div>

            {/* Breed */}
            <div className="space-y-2">
              <Label htmlFor="breed">Breed</Label>
              <Input
                id="breed"
                placeholder="Pet breed (optional)"
                {...register("breed")}
              />
            </div>

            {/* Birth Date */}
            <div className="space-y-2">
              <Label htmlFor="birthDay">Birth Date</Label>
              <Input
                id="birthDay"
                type="date"
                {...register("birthDay")}
              />
              {errors.birthDay && (
                <p className="text-sm text-destructive">
                  {errors.birthDay.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createPet.isPending}
                className="flex-1"
              >
                {createPet.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Pet
              </Button>
              <Link href="/pets">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
