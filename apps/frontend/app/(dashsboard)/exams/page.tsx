"use client";

import Link from "next/link";
import { useState } from "react";
import { useExamRequests, useExamResults } from "@/hooks/use-exams";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Eye, Calendar, Pencil, Search, Stethoscope, User, PawPrint } from "lucide-react";

export default function ExamsPage() {
  const { data: requests, isLoading: loadingRequests } = useExamRequests();
  const { data: results, isLoading: loadingResults } = useExamResults();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRequests = requests?.filter(r => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const petName = r.requestedFor?.name?.toLowerCase() || "";
    const ownerName = r.requestedFor?.owner?.firstName?.toLowerCase() || "";
    const vetName = `${r.requestedBy?.firstName || ""} ${r.requestedBy?.lastName || ""}`.toLowerCase();
    const examType = r.examType?.toLowerCase() || "";
    return petName.includes(searchLower) || ownerName.includes(searchLower) || examType.includes(searchLower) || vetName.includes(searchLower);
  }) || [];

  const filteredResults = results?.filter(res => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const petName = res.pet?.name?.toLowerCase() || "";
    const ownerName = res.pet?.owner?.firstName?.toLowerCase() || "";
    const vetName = `${res.vet?.firstName || ""} ${res.vet?.lastName || ""}`.toLowerCase();
    return petName.includes(searchLower) || ownerName.includes(searchLower) || vetName.includes(searchLower);
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exams</h1>
          <p className="text-sm text-muted-foreground">Requests and results</p>
        </div>
        <div className="flex gap-2">
          <Link href="/exams/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Request
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by exam type, pet name or owner name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Exam Requests</CardTitle>
            <CardDescription>
              Pending and past requests for lab/exam processing
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingRequests ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !filteredRequests || filteredRequests.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground">No exam requests found</p>
                <div className="mt-4">
                  <Link href="/exams/new">
                    <Button variant="outline">Create first request</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredRequests.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg border hover:bg-muted/50 transition-colors flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{r.examType || "Exam request"}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <PawPrint className="h-3 w-3" />
                            {r.requestedFor?.name ? (
                              <Link href={`/pets/${r.requestedFor.id}`} className="text-primary hover:underline">
                                {r.requestedFor.name}
                              </Link>
                            ) : "-"}
                          </span>
                          <span>•</span>
                          <span>{new Date(r.requestedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <User className="h-3 w-3" />
                          Dr. {r.requestedBy?.firstName || ""} {r.requestedBy?.lastName || ""}
                        </div>
                        {r.notes && <div className="text-sm text-muted-foreground mt-1">{r.notes}</div>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">{r.status}</span>
                        <div className="flex items-center gap-2">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/exams/${r.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/exams/${r.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/exams/results/new?requestId=${r.id}`}>
                              <Plus className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Exam Results</CardTitle>
            <CardDescription>Completed results and performed exams</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingResults ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !filteredResults || filteredResults.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground">No exam results yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredResults.map((res) => (
                    <Link key={res.id} href={`/exams/results/${res.id}`}>
                      <div className="p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer flex items-center justify-between">
                        <div>
                          <div className="font-semibold">Result for {res.pet?.name || `request ${res.requestId}`}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="flex items-center gap-1">
                              <PawPrint className="h-3 w-3" />
                              {res.pet?.name ? (
                                <Link href={`/pets/${res.pet.id}`} className="text-primary hover:underline">
                                  {res.pet.name}
                                </Link>
                              ) : "-"}
                            </span>
                            <span>•</span>
                            <span>Performed: {res.performedAt ? new Date(res.performedAt).toLocaleDateString() : "-"}</span>
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <User className="h-3 w-3" />
                            Dr. {res.vet?.firstName || ""} {res.vet?.lastName || ""}
                          </div>
                          {res.result && <div className="text-sm text-muted-foreground mt-1">{res.result}</div>}
                        </div>
                        <div className="flex items-center gap-3">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
