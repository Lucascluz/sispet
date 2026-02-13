"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreatePrescription } from "@/hooks/use-prescriptions";
import { usePets } from "@/hooks/use-pets";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import {
  CreatePrescriptionDtoSchema,
  type CreatePrescriptionDto,
} from "@shared/dtos/prescription.dto";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

const prescriptionTypes = [
  { value: "MEDICATION", label: "Medication" },
  { value: "EXERCISE", label: "Exercise" },
  { value: "NUTRITION", label: "Nutrition" },
  { value: "SUPLEMENTATION", label: "Supplementation" },
];

export default function NewPrescriptionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPetId = searchParams.get("petId");
  const preselectedClinicalRecordId = searchParams.get("clinicalRecordId");

  const createPrescription = useCreatePrescription();
  const { data: pets, isLoading: petsLoading } = usePets();
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const form = useForm<CreatePrescriptionDto>({
    resolver: zodResolver(CreatePrescriptionDtoSchema),
    defaultValues: {
      petID: preselectedPetId || "",
      clinicalRecordId: preselectedClinicalRecordId || undefined,
      kind: "MEDICATION",
      instructions: "",
      restrictions: "",
      prescribedAt: new Date().toISOString(),
      prescribedUntil: undefined,
    },
  });

  const filteredPets = useMemo(() => {
    if (!pets) return [];
    if (!searchQuery) return pets;
    const query = searchQuery.toLowerCase();
    return pets.filter(
      (pet) =>
        pet.name.toLowerCase().includes(query) ||
        pet.owner?.firstName?.toLowerCase().includes(query) ||
        pet.owner?.lastName?.toLowerCase().includes(query)
    );
  }, [pets, searchQuery]);

  const selectedPet = useMemo(() => {
    return pets?.find((p) => p.id === form.watch("petID"));
  }, [pets, form.watch("petID")]);

  const petId = form.watch("petID");
  const { data: clinicalRecords } = useClinicalRecords({ petId: petId || undefined });

  async function onSubmit(data: CreatePrescriptionDto) {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        prescribedAt: data.prescribedAt
          ? new Date(data.prescribedAt).toISOString()
          : undefined,
        prescribedUntil: data.prescribedUntil && data.prescribedUntil !== ""
          ? new Date(data.prescribedUntil).toISOString()
          : undefined,
      };
      const prescription = await createPrescription.mutateAsync(payload);
      toast.success("Prescription created successfully!");
      router.push(`/prescriptions/${prescription.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create prescription"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (petsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/prescriptions">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Prescription</h1>
          <p className="text-muted-foreground">Create a new prescription</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Prescription Information</CardTitle>
          <CardDescription>
            Enter the prescription details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Patient Selection */}
              <FormField
                control={form.control}
                name="petID"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient *</FormLabel>
                    <div className="relative">
                      <Input
                        placeholder="Search for a patient..."
                        value={searchQuery || selectedPet?.name || ""}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                      />
                      {showSuggestions && filteredPets.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-auto">
                          {filteredPets.map((pet) => (
                            <div
                              key={pet.id}
                              className="px-4 py-2 hover:bg-muted cursor-pointer"
                              onClick={() => {
                                field.onChange(pet.id);
                                setSearchQuery(pet.name);
                                setShowSuggestions(false);
                              }}
                            >
                              <div className="font-medium">{pet.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {pet.species} • Owner:{" "}
                                {pet.owner?.firstName || "Unknown"}{" "}
                                {pet.owner?.lastName || ""}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Prescription Type */}
              <FormField
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select prescription type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {prescriptionTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Instructions */}
              <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instructions *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter prescription instructions..."
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Detailed instructions for the prescription
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Restrictions */}
              <FormField
                control={form.control}
                name="restrictions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Restrictions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter any restrictions or warnings..."
                        rows={2}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="prescribedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prescribed At</FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          {...field}
                          value={
                            field.value
                              ? new Date(field.value).toISOString().slice(0, 16)
                              : ""
                          }
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="prescribedUntil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid Until</FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          {...field}
                          value={
                            field.value && field.value !== ""
                              ? new Date(field.value).toISOString().slice(0, 16)
                              : ""
                          }
                          onChange={(e) => field.onChange(e.target.value || undefined)}
                        />
                      </FormControl>
                      <FormDescription>
                        Leave empty for indefinite prescriptions
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Clinical Record Selector */}
              <FormField
                control={form.control}
                name="clinicalRecordId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link to Clinical Record</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value === "none" ? undefined : value)}
                      value={field.value || "none"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a clinical record (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No clinical record</SelectItem>
                        {clinicalRecords?.filter(r => r.status === "OPEN").map((record) => (
                          <SelectItem key={record.id} value={record.id}>
                            {record.title || "Untitled Record"} - {new Date(record.openedAt).toLocaleDateString()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <Link href="/prescriptions">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Prescription
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
