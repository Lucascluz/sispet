"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useExamRequest, useUpdateExamRequest } from "@/hooks/use-exams";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import {
  UpdateExamRequestDtoSchema,
  type UpdateExamRequestDto,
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
import { ArrowLeft, Loader2, TestTube } from "lucide-react";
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

export default function EditExamRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: examRequest, isLoading: examRequestLoading } = useExamRequest(id);
  const updateExamRequest = useUpdateExamRequest(id);
  const [isLoading, setIsLoading] = useState(false);
  const [useCustomExamType, setUseCustomExamType] = useState(false);

  const petId = examRequest?.petId;
  const { data: clinicalRecords } = useClinicalRecords({ petId: petId || undefined });

  const form = useForm<UpdateExamRequestDto>({
    resolver: zodResolver(UpdateExamRequestDtoSchema),
    defaultValues: {
      examType: "",
      status: undefined,
      notes: "",
    },
  });

  // Update form when exam request data loads
  useEffect(() => {
    if (examRequest) {
      const isCustomType = !examTypes.includes(examRequest.examType);
      setUseCustomExamType(isCustomType);
      form.reset({
        examType: examRequest.examType,
        status: examRequest.status,
        notes: examRequest.notes || "",
      });
    }
  }, [examRequest, form]);

  async function onSubmit(data: UpdateExamRequestDto) {
    setIsLoading(true);
    try {
      await updateExamRequest.mutateAsync(data);
      toast.success("Exam request updated successfully!");
      router.push(`/exams/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update exam request"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (examRequestLoading) {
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
      <div className="flex items-center gap-4">
        <Link href={`/exams/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Edit Exam Request</h1>
          <p className="text-muted-foreground">
            Update exam request for {examRequest.requestedFor?.name || "Unknown patient"}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Request Information</CardTitle>
          <CardDescription>
            Update the exam request details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Exam Type */}
              <FormField
                control={form.control}
                name="examType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam Type</FormLabel>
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
                          value={examTypes.includes(field.value || "") ? field.value : ""}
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

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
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

              {/* Clinical Record (optional) */}
              {petId && clinicalRecords && clinicalRecords.filter(r => r.status === "OPEN").length > 0 && (
                <FormField
                  control={form.control}
                  name="clinicalRecordId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link to Clinical Record (optional)</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value || undefined)}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a clinical record (optional)" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <Link href={`/exams/${id}`}>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Update Exam Request
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
