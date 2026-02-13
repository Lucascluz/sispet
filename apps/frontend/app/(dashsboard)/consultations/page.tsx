"use client";

import { useState } from "react";
import Link from "next/link";
import { useConsultations } from "@/hooks/use-consultations";
import { useAuth } from "@/lib/auth-context";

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Stethoscope, Eye, Calendar, PawPrint, User } from "lucide-react";

export default function ConsultationsPage() {
  const { isAuthenticated } = useAuth();
  const { data: consultations, isLoading } = useConsultations();
  const [search, setSearch] = useState("");

  const filteredConsultations = consultations?.filter((consultation) => {
    const searchLower = search.toLowerCase();
    const petName = consultation.pet?.name?.toLowerCase() || "";
    const vetName = `${consultation.vet?.firstName || ""} ${consultation.vet?.lastName || ""}`.toLowerCase();
    return (
      consultation.reason?.toLowerCase().includes(searchLower) ||
      consultation.summary?.toLowerCase().includes(searchLower) ||
      petName.includes(searchLower) ||
      vetName.includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Consultations</h1>
          <p className="text-muted-foreground">Manage patient consultations</p>
        </div>
        {isAuthenticated && (
          <Link href="/consultations/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Consultation
            </Button>
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by reason, summary, pet or vet name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))
        ) : filteredConsultations?.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No consultations found" : "No consultations yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredConsultations?.map((consultation) => (
            <Link
              key={consultation.id}
              href={`/consultations/${consultation.id}`}
            >
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Stethoscope className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-semibold line-clamp-1">
                          {consultation.reason}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <PawPrint className="h-3 w-3" />
                          {consultation.pet?.name || "Unknown pet"}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(consultation.performedAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <User className="h-3 w-3" />
                          Dr. {consultation.vet?.firstName || ""} {consultation.vet?.lastName || ""}
                        </p>
                      </div>
                    </div>
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      {/* Desktop table view */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Consultations List</CardTitle>
          <CardDescription>
            {filteredConsultations?.length || 0} consultation(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredConsultations?.length === 0 ? (
            <div className="text-center py-8">
              <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No consultations found" : "No consultations yet"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Pet</TableHead>
                  <TableHead>Veterinarian</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead className="w-25">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredConsultations?.map((consultation) => (
                  <TableRow key={consultation.id}>
                    <TableCell>
                      {new Date(consultation.performedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {consultation.pet ? (
                        <Link href={`/pets/${consultation.pet.id}`} className="text-primary hover:underline">
                          {consultation.pet.name}
                        </Link>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      {consultation.vet ? (
                        <span>Dr. {consultation.vet.firstName} {consultation.vet.lastName || ""}</span>
                      ) : "-"}
                    </TableCell>
                    <TableCell className="font-medium">
                      {consultation.reason}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {consultation.summary || "-"}
                    </TableCell>
                    <TableCell>
                      <Link href={`/consultations/${consultation.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
