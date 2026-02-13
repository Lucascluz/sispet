"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateClinicalRecord } from "@/hooks/use-clinical-records";
import { usePets } from "@/hooks/use-pets";
import { useConsultations } from "@/hooks/use-consultations";
import { useExamRequests } from "@/hooks/use-exams";
import { usePrescriptions } from "@/hooks/use-prescriptions";
import {
  CreateClinicalRecordDtoSchema,
  type CreateClinicalRecordDto,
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
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ArrowLeft,
  Loader2,
  FileText,
  PawPrint,
  Stethoscope,
  TestTube,
  Pill,
  ChevronDown,
  Search,
  Calendar,
  Info,
} from "lucide-react";
import Link from "next/link";

export default function NewClinicalRecordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPetId = searchParams.get("petId");

  const createClinicalRecord = useCreateClinicalRecord();
  const { data: pets } = usePets();
  const [isLoading, setIsLoading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [selectedConsultations, setSelectedConsultations] = useState<string[]>(
    []
  );
  const [selectedExamRequests, setSelectedExamRequests] = useState<string[]>(
    []
  );
  const [selectedPrescriptions, setSelectedPrescriptions] = useState<string[]>(
    []
  );
  const [consultationsOpen, setConsultationsOpen] = useState(false);
  const [examsOpen, setExamsOpen] = useState(false);
  const [prescriptionsOpen, setPrescriptionsOpen] = useState(false);

  const form = useForm<CreateClinicalRecordDto>({
    resolver: zodResolver(CreateClinicalRecordDtoSchema),
    defaultValues: {
      petId: preselectedPetId || undefined,
      title: "",
    },
  });

  const petId = form.watch("petId");
  const { data: availableConsultations } = useConsultations({
    petId: petId || undefined,
    unlinked: true,
    q: searchQ,
  });
  const { data: availableExamRequests } = useExamRequests({
    petId: petId || undefined,
    unlinked: true,
    q: searchQ,
  });
  const { data: availablePrescriptions } = usePrescriptions({
    petId: petId || undefined,
    unlinked: true,
    q: searchQ,
  });

  useEffect(() => {
    form.setValue("consultationIds", selectedConsultations);
    form.setValue("examRequestIds", selectedExamRequests);
    form.setValue("prescriptionIds", selectedPrescriptions);
  }, [selectedConsultations, selectedExamRequests, selectedPrescriptions, form]);

  // Clear selections when pet changes
  useEffect(() => {
    setSelectedConsultations([]);
    setSelectedExamRequests([]);
    setSelectedPrescriptions([]);
  }, [petId]);

  async function onSubmit(data: CreateClinicalRecordDto) {
    setIsLoading(true);
    try {
      const record = await createClinicalRecord.mutateAsync(data);
      toast.success("Clinical record created successfully!");
      router.push(`/clinical-records/${record.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create clinical record"
      );
    } finally {
      setIsLoading(false);
    }
  }

  const selectedPet = pets?.find((p) => p.id === petId);
  const totalSelected =
    selectedConsultations.length +
    selectedExamRequests.length +
    selectedPrescriptions.length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/clinical-records">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-green-500" />
            New Clinical Record
          </h1>
          <p className="text-muted-foreground">
            Create a new medical record for a patient
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-500" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Enter the essential details for this clinical record
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="petId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <PawPrint className="h-4 w-4" />
                      Patient *
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a patient" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pets?.map((pet) => (
                          <SelectItem key={pet.id} value={pet.id}>
                            <div className="flex items-center gap-2">
                              <PawPrint className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{pet.name}</span>
                              <span className="text-muted-foreground">
                                ({pet.species}
                                {pet.breed ? ` - ${pet.breed}` : ""})
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the patient for this clinical record
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedPet && (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm font-medium mb-2">Selected Patient:</p>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <PawPrint className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{selectedPet.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedPet.species}
                        {selectedPet.breed ? ` • ${selectedPet.breed}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title / Summary *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter a descriptive title or summary for this clinical record (e.g., 'Annual checkup with vaccination', 'Emergency visit - digestive issues')"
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
            </CardContent>
          </Card>

          {/* Link Existing Events Card */}
          {petId && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    Link Existing Events
                    {totalSelected > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {totalSelected} selected
                      </Badge>
                    )}
                  </span>
                </CardTitle>
                <CardDescription>
                  Optionally link existing consultations, exams, and
                  prescriptions that are not yet associated with any clinical
                  record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search events by description, notes, or type..."
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Consultations Section */}
                <Collapsible
                  open={consultationsOpen}
                  onOpenChange={setConsultationsOpen}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-between h-auto py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                          <Stethoscope className="h-4 w-4 text-blue-500" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">Consultations</p>
                          <p className="text-xs text-muted-foreground">
                            {availableConsultations?.length || 0} available
                            {selectedConsultations.length > 0 && (
                              <span className="text-primary">
                                {" "}
                                • {selectedConsultations.length} selected
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${consultationsOpen ? "rotate-180" : ""}`}
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-3">
                    <div className="border rounded-lg max-h-60 overflow-auto">
                      {availableConsultations &&
                      availableConsultations.length > 0 ? (
                        <div className="divide-y">
                          {availableConsultations.map((c) => (
                            <label
                              key={c.id}
                              className="flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors"
                            >
                              <Checkbox
                                checked={selectedConsultations.includes(c.id)}
                                onCheckedChange={(checked: boolean | "indeterminate") => {
                                  if (checked === true) {
                                    setSelectedConsultations((s) => [
                                      ...s,
                                      c.id,
                                    ]);
                                  } else {
                                    setSelectedConsultations((s) =>
                                      s.filter((id) => id !== c.id)
                                    );
                                  }
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm line-clamp-1">
                                  {c.summary || c.reason || "Consultation"}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(c.performedAt).toLocaleDateString()}
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 text-center text-muted-foreground">
                          <Stethoscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">
                            No unlinked consultations available
                          </p>
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {/* Exam Requests Section */}
                <Collapsible open={examsOpen} onOpenChange={setExamsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-between h-auto py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                          <TestTube className="h-4 w-4 text-purple-500" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">Exam Requests</p>
                          <p className="text-xs text-muted-foreground">
                            {availableExamRequests?.length || 0} available
                            {selectedExamRequests.length > 0 && (
                              <span className="text-primary">
                                {" "}
                                • {selectedExamRequests.length} selected
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${examsOpen ? "rotate-180" : ""}`}
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-3">
                    <div className="border rounded-lg max-h-60 overflow-auto">
                      {availableExamRequests &&
                      availableExamRequests.length > 0 ? (
                        <div className="divide-y">
                          {availableExamRequests.map((r) => (
                            <label
                              key={r.id}
                              className="flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors"
                            >
                              <Checkbox
                                checked={selectedExamRequests.includes(r.id)}
                                onCheckedChange={(checked: boolean | "indeterminate") => {
                                  if (checked === true) {
                                    setSelectedExamRequests((s) => [
                                      ...s,
                                      r.id,
                                    ]);
                                  } else {
                                    setSelectedExamRequests((s) =>
                                      s.filter((id) => id !== r.id)
                                    );
                                  }
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm">
                                  {r.examType}
                                </p>
                                {r.notes && (
                                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                    {r.notes}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {r.status}
                                  </Badge>
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 text-center text-muted-foreground">
                          <TestTube className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">
                            No unlinked exam requests available
                          </p>
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {/* Prescriptions Section */}
                <Collapsible
                  open={prescriptionsOpen}
                  onOpenChange={setPrescriptionsOpen}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-between h-auto py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-500/10 rounded-lg">
                          <Pill className="h-4 w-4 text-orange-500" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">Prescriptions</p>
                          <p className="text-xs text-muted-foreground">
                            {availablePrescriptions?.length || 0} available
                            {selectedPrescriptions.length > 0 && (
                              <span className="text-primary">
                                {" "}
                                • {selectedPrescriptions.length} selected
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${prescriptionsOpen ? "rotate-180" : ""}`}
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-3">
                    <div className="border rounded-lg max-h-60 overflow-auto">
                      {availablePrescriptions &&
                      availablePrescriptions.length > 0 ? (
                        <div className="divide-y">
                          {availablePrescriptions.map((p) => (
                            <label
                              key={p.id}
                              className="flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors"
                            >
                              <Checkbox
                                checked={selectedPrescriptions.includes(p.id)}
                                onCheckedChange={(checked: boolean | "indeterminate") => {
                                  if (checked === true) {
                                    setSelectedPrescriptions((s) => [
                                      ...s,
                                      p.id,
                                    ]);
                                  } else {
                                    setSelectedPrescriptions((s) =>
                                      s.filter((id) => id !== p.id)
                                    );
                                  }
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm line-clamp-1">
                                  {p.instructions}
                                </p>
                                {p.restrictions && (
                                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                    {p.restrictions}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                  <Calendar className="h-3 w-3" />
                                  Prescribed:{" "}
                                  {new Date(p.prescribedAt).toLocaleDateString()}
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 text-center text-muted-foreground">
                          <Pill className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">
                            No unlinked prescriptions available
                          </p>
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 sticky bottom-0 bg-background py-4 border-t">
            <Link href="/clinical-records">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading} className="min-w-32">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Create Record
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
