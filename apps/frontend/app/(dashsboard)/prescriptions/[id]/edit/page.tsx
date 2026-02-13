"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePrescription, useUpdatePrescription } from "@/hooks/use-prescriptions";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import {
  UpdatePrescriptionDtoSchema,
  type UpdatePrescriptionDto,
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
import { ArrowLeft, Loader2, Pill } from "lucide-react";
import Link from "next/link";

const prescriptionTypes = [
  { value: "MEDICATION", label: "Medication" },
  { value: "EXERCISE", label: "Exercise" },
  { value: "NUTRITION", label: "Nutrition" },
  { value: "SUPLEMENTATION", label: "Supplementation" },
];

export default function EditPrescriptionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: prescription, isLoading: prescriptionLoading } = usePrescription(id);
  const updatePrescription = useUpdatePrescription(id);
  const [isLoading, setIsLoading] = useState(false);

  const petId = prescription?.pet?.id;
  const { data: clinicalRecords } = useClinicalRecords({ petId: petId || undefined });

  const form = useForm<UpdatePrescriptionDto>({
    resolver: zodResolver(UpdatePrescriptionDtoSchema),
    defaultValues: {
      kind: undefined,
      instructions: "",
      restrictions: "",
      prescribedUntil: undefined,
    },
  });

  // Update form when prescription data loads
  useEffect(() => {
    if (prescription) {
      form.reset({
        kind: prescription.kind,
        instructions: prescription.instructions,
        restrictions: prescription.restrictions || "",
        prescribedUntil: prescription.prescribedUntil
          ? new Date(prescription.prescribedUntil).toISOString().slice(0, 16)
          : "",
      });
    }
  }, [prescription, form]);

  async function onSubmit(data: UpdatePrescriptionDto) {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        prescribedUntil: data.prescribedUntil && data.prescribedUntil !== ""
          ? new Date(data.prescribedUntil).toISOString()
          : undefined,
      };
      await updatePrescription.mutateAsync(payload);
      toast.success("Prescription updated successfully!");
      router.push(`/prescriptions/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update prescription"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (prescriptionLoading) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/prescriptions/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Edit Prescription</h1>
          <p className="text-muted-foreground">
            Update prescription for {prescription.pet?.name || "Unknown patient"}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Prescription Information</CardTitle>
          <CardDescription>
            Update the prescription details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Prescription Type */}
              <FormField
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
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
                    <FormLabel>Instructions</FormLabel>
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

              {/* Valid Until */}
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
                          field.value instanceof Date
                            ? field.value.toISOString().slice(0, 16)
                            : field.value || ""
                        }
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormDescription>
                      Leave empty for indefinite prescriptions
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
                <Link href={`/prescriptions/${id}`}>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Update Prescription
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
