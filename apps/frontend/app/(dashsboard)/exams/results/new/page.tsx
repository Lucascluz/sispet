"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateExamResult, useExamRequest, useExamRequests } from "@/hooks/use-exams";
import { usePets } from "@/hooks/use-pets";
import {
  CreateExamResultDtoSchema,
  type CreateExamResultDto,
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

export default function NewExamResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedRequestId = searchParams.get("requestId");
  const preselectedPetId = searchParams.get("petId");

  const createExamResult = useCreateExamResult();
  const { data: pets, isLoading: petsLoading } = usePets();
  const { data: preselectedRequest } = useExamRequest(preselectedRequestId || "");
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const form = useForm<CreateExamResultDto>({
    resolver: zodResolver(CreateExamResultDtoSchema),
    defaultValues: {
      requestId: preselectedRequestId || "",
      petId: preselectedPetId || "",
      result: "",
      notes: "",
      performedAt: new Date().toISOString(),
    },
  });

  const petId = form.watch("petId");
  const { data: examRequests } = useExamRequests({ petId: petId || undefined });
  const pendingRequests = examRequests?.filter((r) => r.status === "PENDING");

  // Set pet name in search when preselected request loads
  useEffect(() => {
    if (preselectedRequest?.requestedFor) {
      setSearchQuery(preselectedRequest.requestedFor.name);
    }
  }, [preselectedRequest]);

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

  async function onSubmit(data: CreateExamResultDto) {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        performedAt: data.performedAt
          ? new Date(data.performedAt).toISOString()
          : undefined,
      };
      const examResult = await createExamResult.mutateAsync(payload);
      toast.success("Exam result created successfully!");
      router.push(`/exams/results/${examResult.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create exam result"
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
        <Link href="/exams">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Exam Result</h1>
          <p className="text-muted-foreground">Record a new exam result</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Result Information</CardTitle>
          <CardDescription>
            Enter the exam result details below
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
                        disabled={!!preselectedRequestId}
                      />
                      {showSuggestions && filteredPets.length > 0 && !preselectedRequestId && (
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

              {/* Exam Request Selection */}
              <FormField
                control={form.control}
                name="requestId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam Request *</FormLabel>
                    {preselectedRequestId ? (
                      <div className="p-3 border rounded-md bg-muted/50">
                        <p className="font-medium">
                          {preselectedRequest?.examType || "Loading..."}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Requested{" "}
                          {preselectedRequest?.requestedAt
                            ? new Date(preselectedRequest.requestedAt).toLocaleDateString()
                            : ""}
                        </p>
                        <input type="hidden" {...field} />
                      </div>
                    ) : (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!petId}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={petId ? "Select an exam request" : "Select a patient first"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {pendingRequests?.length === 0 ? (
                            <div className="px-4 py-2 text-sm text-muted-foreground">
                              No pending exam requests for this patient
                            </div>
                          ) : (
                            pendingRequests?.map((request) => (
                              <SelectItem key={request.id} value={request.id}>
                                {request.examType} -{" "}
                                {new Date(request.requestedAt).toLocaleDateString()}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                    <FormDescription>
                      Select the exam request this result is for
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Result */}
              <FormField
                control={form.control}
                name="result"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Result</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter the exam results..."
                        rows={6}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Detailed findings and results from the exam
                    </FormDescription>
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
                        placeholder="Enter any additional notes..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Performed At */}
              <FormField
                control={form.control}
                name="performedAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Performed At</FormLabel>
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
                  Create Exam Result
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
