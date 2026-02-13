"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useExamResult, useUpdateExamResult } from "@/hooks/use-exams";
import {
  UpdateExamResultDtoSchema,
  type UpdateExamResultDto,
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
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Loader2, ClipboardList } from "lucide-react";
import Link from "next/link";

export default function EditExamResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: examResult, isLoading: examResultLoading } = useExamResult(id);
  const updateExamResult = useUpdateExamResult(id);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<UpdateExamResultDto>({
    resolver: zodResolver(UpdateExamResultDtoSchema),
    defaultValues: {
      result: "",
      notes: "",
    },
  });

  // Update form when exam result data loads
  useEffect(() => {
    if (examResult) {
      form.reset({
        result: examResult.result || "",
        notes: examResult.notes || "",
      });
    }
  }, [examResult, form]);

  async function onSubmit(data: UpdateExamResultDto) {
    setIsLoading(true);
    try {
      await updateExamResult.mutateAsync(data);
      toast.success("Exam result updated successfully!");
      router.push(`/exams/results/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update exam result"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (examResultLoading) {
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

  if (!examResult) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/exams">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Exam Result Not Found</h1>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              The exam result you&apos;re looking for doesn&apos;t exist or you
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
        <Link href={`/exams/results/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Edit Exam Result</h1>
          <p className="text-muted-foreground">
            Update exam result for {examResult.pet?.name || "Unknown patient"}
            {examResult.request && ` - ${examResult.request.examType}`}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exam Result Information</CardTitle>
          <CardDescription>
            Update the exam result details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <Link href={`/exams/results/${id}`}>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Update Exam Result
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
