"use client";

import { useState } from "react";
import Link from "next/link";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Search,
  FileText,
  Eye,
  PawPrint,
  Stethoscope,
  Calendar,
  Clock,
  Activity,
  CheckCircle2,
} from "lucide-react";

type StatusFilter = "all" | "OPEN" | "CLOSED";

export default function ClinicalRecordsPage() {
  const { isAuthenticated } = useAuth();
  const { data: records, isLoading } = useClinicalRecords();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredRecords = records?.filter((record) => {
    // Status filter
    if (statusFilter !== "all" && record.status !== statusFilter) {
      return false;
    }

    // Search filter
    const searchLower = search.toLowerCase();
    const petName = record.pet?.name?.toLowerCase() || "";
    const vetName = `${record.vet?.firstName || ""} ${record.vet?.lastName || ""}`.toLowerCase();
    return (
      (record.title || "").toLowerCase().includes(searchLower) ||
      petName.includes(searchLower) ||
      vetName.includes(searchLower)
    );
  });

  const openCount = records?.filter((r) => r.status === "OPEN").length || 0;
  const closedCount = records?.filter((r) => r.status === "CLOSED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Clinical Records</h1>
          <p className="text-muted-foreground">
            Manage medical records and documentation
          </p>
        </div>
        {isAuthenticated && (
          <Link href="/clinical-records/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Record
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as StatusFilter)}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3 sm:w-auto">
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {records?.length || 0}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="OPEN" className="gap-2">
              <Activity className="h-3.5 w-3.5" />
              Open
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 bg-green-500/20 text-green-600">
                {openCount}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="CLOSED" className="gap-2">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Closed
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {closedCount}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title, pet name, or vet..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))
        ) : filteredRecords?.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="font-medium">
                {search || statusFilter !== "all"
                  ? "No records found"
                  : "No clinical records yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {search || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create your first clinical record to get started"}
              </p>
              {!search && statusFilter === "all" && (
                <Link href="/clinical-records/new">
                  <Button className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Record
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredRecords?.map((record) => (
            <Link key={record.id} href={`/clinical-records/${record.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`p-2 rounded-lg shrink-0 ${
                          record.status === "OPEN"
                            ? "bg-green-500/10"
                            : "bg-muted"
                        }`}
                      >
                        <FileText
                          className={`h-4 w-4 ${
                            record.status === "OPEN"
                              ? "text-green-500"
                              : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold line-clamp-1">
                          {record.title || "Clinical Record"}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                          <PawPrint className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {record.pet?.name || "Unknown pet"}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(record.openedAt).toLocaleDateString()}
                          </span>
                          {record.closedAt && (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              {new Date(record.closedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={record.status === "OPEN" ? "default" : "secondary"}
                      className={
                        record.status === "OPEN"
                          ? "bg-green-500/10 text-green-600 hover:bg-green-500/20 shrink-0"
                          : "shrink-0"
                      }
                    >
                      {record.status}
                    </Badge>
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
          <CardTitle>Records List</CardTitle>
          <CardDescription>
            {filteredRecords?.length || 0} record(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredRecords?.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="font-medium">
                {search || statusFilter !== "all"
                  ? "No records found"
                  : "No clinical records yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {search || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create your first clinical record to get started"}
              </p>
              {!search && statusFilter === "all" && (
                <Link href="/clinical-records/new">
                  <Button className="mt-4">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Record
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Opened</TableHead>
                  <TableHead>Closed</TableHead>
                  <TableHead className="w-25">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords?.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div
                          className={`p-1.5 rounded ${
                            record.status === "OPEN"
                              ? "bg-green-500/10"
                              : "bg-muted"
                          }`}
                        >
                          <FileText
                            className={`h-4 w-4 ${
                              record.status === "OPEN"
                                ? "text-green-500"
                                : "text-muted-foreground"
                            }`}
                          />
                        </div>
                        <span>{record.title || "Clinical Record"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.pet ? (
                        <Link
                          href={`/pets/${record.pet.id}`}
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          <PawPrint className="h-3 w-3" />
                          {record.pet.name}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          record.status === "OPEN" ? "default" : "secondary"
                        }
                        className={
                          record.status === "OPEN"
                            ? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
                            : ""
                        }
                      >
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {new Date(record.openedAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      {record.closedAt ? (
                        <span className="flex items-center gap-1 text-sm">
                          <CheckCircle2 className="h-3 w-3 text-muted-foreground" />
                          {new Date(record.closedAt).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link href={`/clinical-records/${record.id}`}>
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
