"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateConsultation } from "@/hooks/use-consultations";
import { usePets } from "@/hooks/use-pets";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import {
  CreateConsultationDtoSchema,
  type CreateConsultationDto,
} from "@shared/dtos/consultation.dto";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ChevronDownIcon, Loader2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import { PopoverTrigger } from "@/components/ui/popover";
import { Popover, PopoverContent } from "@radix-ui/react-popover";
import { useState, useMemo } from "react";

export default function NewConsultationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPetId = searchParams.get("petId");
  const preselectedClinicalRecordId = searchParams.get("clinicalRecordId");

  const createConsultation = useCreateConsultation();
  const { data: pets } = usePets();

  const defaultPerformedAt = new Date();
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(defaultPerformedAt);
  const [time, setTime] = useState(defaultPerformedAt.toTimeString().slice(0, 8));
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const form = useForm<CreateConsultationDto>({
    resolver: zodResolver(CreateConsultationDtoSchema),
    defaultValues: {
      petId: preselectedPetId || "",
      reason: "",
      summary: "",
      performedAt: defaultPerformedAt.toISOString(),
      clinicalRecordId: preselectedClinicalRecordId || undefined,
    },
  });

  const petId = form.watch("petId");
  const { data: clinicalRecords } = useClinicalRecords({ petId: petId || undefined });

  const filteredPets = useMemo(() => {
    if (!pets) return [];
    if (!searchQuery) return pets;
    const query = searchQuery.toLowerCase();
    return pets.filter(
      (pet) =>
        pet.name.toLowerCase().includes(query) ||
        (pet.owner?.firstName?.toLowerCase().includes(query) || false) ||
        (pet.owner?.lastName?.toLowerCase().includes(query) || false)
    );
  }, [pets, searchQuery]);

  const selectedPet = useMemo(() => {
    return pets?.find((p) => p.id === form.watch("petId"));
  }, [pets, form.watch("petId")]);

  const onSubmit = async (data: CreateConsultationDto) => {
    setIsLoading(true);
    try {
      // Ensure performedAt is a full ISO datetime string (datetime-local gives YYYY-MM-DDTHH:mm)
      const payload = {
        ...data,
        performedAt: typeof data.performedAt === 'string'
          ? new Date(data.performedAt).toISOString()
          : data.performedAt,
        clinicalRecordId: data.clinicalRecordId || undefined,
      };

      const consultation = await createConsultation.mutateAsync(payload);
      toast.success("Consultation created successfully!");
      router.push(`/consultations/${consultation.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create consultation"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/consultations">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Consultation</h1>
          <p className="text-muted-foreground">Record a new consultation</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Consultation Details</CardTitle>
          <CardDescription>
            Enter the consultation information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="petId"
                render={({ field }) => (
                  <FormItem className="col-span-full">
                    <FormLabel>Patient *</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          placeholder="Search for a patient..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setShowSuggestions(true);
                          }}
                          onFocus={() => setShowSuggestions(true)}
                          onBlur={() => {
                            // Delay to allow click on suggestion
                            setTimeout(() => setShowSuggestions(false), 200);
                          }}
                        />
                      </FormControl>
                      {showSuggestions && filteredPets.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-auto">
                          {filteredPets.map((pet) => (
                            <button
                              key={pet.id}
                              type="button"
                              className="w-full px-3 py-2 text-left hover:bg-muted flex flex-col gap-0.5 border-b last:border-b-0"
                              onClick={() => {
                                field.onChange(pet.id);
                                setSearchQuery(pet.name);
                                setShowSuggestions(false);
                              }}
                            >
                              <span className="font-medium">{pet.name}</span>
                              {pet.owner && (
                                <span className="text-sm text-muted-foreground">
                                  Owner: {pet.owner.firstName} {pet.owner.lastName}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                      {selectedPet && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Selected: {selectedPet.name}
                          {selectedPet.owner && (
                            <> (Owner: {selectedPet.owner.firstName} {selectedPet.owner.lastName})</>
                          )}
                        </p>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="performedAt"
                render={({ field }) => {
                  const combineAndSet = (d?: Date, t?: string) => {
                    const chosenDate = d || date || new Date();
                    let timeStr = t ?? time ?? '00:00:00';
                    if (timeStr && timeStr.length === 5) timeStr = `${timeStr}:00`;
                    const iso = `${chosenDate.toISOString().slice(0, 10)}T${timeStr}Z`;
                    field.onChange(new Date(iso).toISOString());
                  };

                  return (
                    <FormItem>
                      <FormLabel>Date & Time *</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="date-picker" className="px-1">
                              Date
                            </Label>
                            <Popover open={open} onOpenChange={setOpen}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  id="date-picker"
                                  className="w-32 justify-between font-normal"
                                >
                                  {date ? date.toLocaleDateString() : 'Select date'}
                                  <ChevronDownIcon />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto overflow-hidden p-0 bg-background border rounded-md shadow-lg z-50" align="start">
                                <Calendar
                                  mode="single"
                                  selected={date}
                                  captionLayout="dropdown"
                                  onSelect={(d) => {
                                    setDate(d)
                                    setOpen(false)
                                    combineAndSet(d, time)
                                  }}
                                />
                              </PopoverContent>
                            </Popover>
                          </div>

                          <div className="flex flex-col gap-1">
                            <Label htmlFor="time-picker" className="px-1">
                              Time
                            </Label>
                            <Input
                              type="time"
                              id="time-picker"
                              step="1"
                              value={time}
                              onChange={(e) => {
                                const val = e.target.value;
                                setTime(val);
                                combineAndSet(date, val);
                              }}
                              className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                            />
                          </div>

                          <input type="hidden" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )
                }}
              />

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Visit *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Annual checkup, Vaccination, Illness..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Summary *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the consultation findings, observations, and recommendations..."
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Consultation
                </Button>
                <Link href="/consultations">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
