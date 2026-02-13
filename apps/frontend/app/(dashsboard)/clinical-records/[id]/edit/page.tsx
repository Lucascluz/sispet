"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useClinicalRecord,
  useUpdateClinicalRecord,
} from "@/hooks/use-clinical-records";
import {
  UpdateClinicalRecordDtoSchema,
  type UpdateClinicalRecordDto,
} from "@shared/dtos/clinical-record.dto";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  ArrowLeft,
  Loader2,
  FileText,
  PawPrint,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-react";

export default function EditClinicalRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: record, isLoading: recordLoading } = useClinicalRecord(id);
  const updateRecord = useUpdateClinicalRecord(id);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<UpdateClinicalRecordDto>({
    resolver: zodResolver(UpdateClinicalRecordDtoSchema),
    defaultValues: {
      title: "",
      status: undefined,
      closedAt: undefined,
    },
  });

  const watchStatus = form.watch("status");

  // Update form when record data loads
  useEffect(() => {
    if (record) {
      form.reset({
        title: record.title || "",
        status: record.status,
        closedAt: record.closedAt
          ? new Date(record.closedAt)
          : undefined,
      });
    }
  }, [record, form]);

  // Auto-set closedAt when status changes to CLOSED
  useEffect(() => {
    if (watchStatus === "CLOSED" && !form.getValues("closedAt")) {
      form.setValue("closedAt", new Date());
    }
  }, [watchStatus, form]);

  async function onSubmit(data: UpdateClinicalRecordDto) {
    setIsLoading(true);
    try {
      await updateRecord.mutateAsync({
        title: data.title,
        status: data.status,
        closedAt: data.status === "CLOSED" ? data.closedAt : undefined,
      });
      toast.success("Clinical record updated successfully!");
      router.push(`/clinical-records/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update clinical record"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (recordLoading) {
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

  if (!record) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/clinical-records">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Record Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The clinical record you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/clinical-records" className="mt-4 inline-block">
              <Button>Back to Records</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href={`/clinical-records/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-green-500" />
            Edit Clinical Record
          </h1>
          <p className="text-muted-foreground">Update record information</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Patient Info Card (read-only) */}
          {record.pet && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <PawPrint className="h-4 w-4 text-primary" />
                  Patient Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <PawPrint className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{record.pet.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {record.pet.species}
                      {record.pet.breed ? ` • ${record.pet.breed}` : ""}
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <Badge
                      variant={record.status === "OPEN" ? "default" : "secondary"}
                      className={
                        record.status === "OPEN"
                          ? "bg-green-500/10 text-green-600"
                          : ""
                      }
                    >
                      {record.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Record Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Record Details</CardTitle>
              <CardDescription>
                Update the clinical record information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title / Summary</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter a descriptive title or summary for this clinical record..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A brief description of the reason for this clinical record
                    </FormDescription>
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
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="OPEN">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-green-500" />
                            Open
                          </div>
                        </SelectItem>
                        <SelectItem value="CLOSED">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-gray-400" />
                            Closed
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Set to &quot;Closed&quot; when the treatment is complete
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Warning when closing */}
              {watchStatus === "CLOSED" && record.status === "OPEN" && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Closing this record</AlertTitle>
                  <AlertDescription>
                    Once closed, no new events (consultations, exams,
                    prescriptions) can be linked to this clinical record.
                  </AlertDescription>
                </Alert>
              )}

              {/* Closed At - Only show when status is CLOSED */}
              {watchStatus === "CLOSED" && (
                <FormField
                  control={form.control}
                  name="closedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                        Closed Date
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          value={
                            field.value instanceof Date
                              ? field.value.toISOString().slice(0, 16)
                              : field.value
                                ? new Date(field.value).toISOString().slice(0, 16)
                                : ""
                          }
                          onChange={(e) =>
                            field.onChange(
                              e.target.value ? new Date(e.target.value) : undefined
                            )
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        The date when this clinical record was closed
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Record dates info */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium text-sm mb-3">Record Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Opened:</span>
                    <span className="font-medium">
                      {new Date(record.openedAt).toLocaleString()}
                    </span>
                  </div>
                  {record.closedAt && (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Closed:</span>
                      <span className="font-medium">
                        {new Date(record.closedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 sticky bottom-0 bg-background py-4 border-t">
            <Link href={`/clinical-records/${id}`}>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading} className="min-w-32">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
