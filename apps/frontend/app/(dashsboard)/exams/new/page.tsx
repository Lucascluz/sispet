"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateExamRequest } from "@/hooks/use-exams";
import { usePets } from "@/hooks/use-pets";
import { useConsultations } from "@/hooks/use-consultations";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import {
  CreateExamRequestDtoSchema,
  type CreateExamRequestDto,
} from "@shared/dtos/exam.dto";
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
  FormDescription,  FormField,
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

const examTypes = [
  "Blood Test",
  "X-Ray",
  "Ultrasound",
  "Urinalysis",
  "Fecal Exam",
  "Skin Scraping",
  "Cytology",
  "Biopsy",
  "ECG",
  "MRI",
  "CT Scan",
];

function LoadingSkeleton() {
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

function NewExamRequestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPetId = searchParams.get("petId");
  const preselectedConsultationId = searchParams.get("consultationId");
  const preselectedClinicalRecordId = searchParams.get("clinicalRecordId");

  const createExamRequest = useCreateExamRequest();
  const { data: pets, isLoading: petsLoading } = usePets();
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [useCustomExamType, setUseCustomExamType] = useState(false);

  const form = useForm<CreateExamRequestDto>({
    resolver: zodResolver(CreateExamRequestDtoSchema),
    defaultValues: {
      petId: preselectedPetId || "",
      consultationId: preselectedConsultationId || undefined,
      clinicalRecordId: preselectedClinicalRecordId || undefined,
      examType: "",
      notes: "",
    },
  });

  const petId = form.watch("petId");
  const { data: consultations } = useConsultations({ petId: petId || undefined });
  const { data: clinicalRecords } = useClinicalRecords({ petId: petId || undefined });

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
    return pets?.find((p) => p.id === form.watch("petId"));
  }, [pets, form.watch("petId")]);

  async function onSubmit(data: CreateExamRequestDto) {
    setIsLoading(true);
    try {
      await createExamRequest.mutateAsync(data);
      toast.success("Exam request created successfully!");
      router.push(`/exams`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create exam request"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (petsLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/exams">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Exam Request</h1>
          <p className="text-muted-foreground">Request a new exam for a patient</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Request Information</CardTitle>
          <CardDescription>
            Enter the exam request details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Patient Selection */}
              <FormField
                control={form.control}
                name="petId"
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

              {/* Consultation (optional) */}
              {petId && consultations && consultations.length > 0 && (
                <FormField
                  control={form.control}
                  name="consultationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link to Consultation (optional)</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value === "none" ? undefined : value)}
                        value={field.value || "none"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a consultation (optional)" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {consultations.map((consultation) => (
                            <SelectItem key={consultation.id} value={consultation.id}>
                              {consultation.reason} -{" "}
                              {new Date(consultation.performedAt).toLocaleDateString()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Optionally link this exam request to an existing consultation
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Clinical Record (optional) */}
              {petId && clinicalRecords && clinicalRecords.filter(r => r.status === "OPEN").length > 0 && (
                <FormField
                  control={form.control}
                  name="clinicalRecordId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link to Clinical Record (optional)</FormLabel>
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
                          <SelectItem value="none">None</SelectItem>
                          {clinicalRecords
                            .filter((r) => r.status === "OPEN")
                            .map((record) => (
                              <SelectItem key={record.id} value={record.id}>
                                {record.title} - Opened{" "}
                                {new Date(record.openedAt).toLocaleDateString()}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Optionally link this exam to an existing clinical record
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Exam Type */}
              <FormField
                control={form.control}
                name="examType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam Type *</FormLabel>
                    {!useCustomExamType ? (
                      <>
                        <Select
                          onValueChange={(value) => {
                            if (value === "__custom__") {
                              setUseCustomExamType(true);
                              field.onChange("");
                            } else {
                              field.onChange(value);
                            }
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select exam type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {examTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                            <SelectItem value="__custom__">Other (custom)...</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select from common exam types or choose &quot;Other&quot; to enter a custom type
                        </FormDescription>
                      </>
                    ) : (
                      <>
                        <FormControl>
                          <Input
                            placeholder="Enter custom exam type..."
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="link"
                          className="h-auto p-0 text-sm"
                          onClick={() => {
                            setUseCustomExamType(false);
                            field.onChange("");
                          }}
                        >
                          ← Back to predefined types
                        </Button>
                      </>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter any additional notes or instructions..."
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Additional instructions or context for the exam
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <Link href="/exams">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Exam Request
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewExamRequestPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <NewExamRequestContent />
    </Suspense>
  );
}