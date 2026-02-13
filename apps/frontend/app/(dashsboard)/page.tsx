"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useOwners } from "@/hooks/use-owners";
import { usePets } from "@/hooks/use-pets";
import { useConsultations } from "@/hooks/use-consultations";
import { useClinicalRecords } from "@/hooks/use-clinical-records";
import { usePrescriptions } from "@/hooks/use-prescriptions";
import { useExamRequests } from "@/hooks/use-exams";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  PawPrint,
  Stethoscope,
  FileText,
  Plus,
  ArrowRight,
  Calendar,
  Pill,
  TestTube,
  Activity,
  Clock,
} from "lucide-react";

export default function DashboardPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <VetDashboard />;
  }

  // if (isOwner) {
  //   return <OwnerDashboard />;
  // }

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome to SisPet</CardTitle>
          <CardDescription>
            Loading your dashboard...
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

function VetDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s an overview of your practice.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/consultations/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Consultation
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <StatsCards />

      {/* Quick Actions */}
      <QuickActions />

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <RecentConsultations />
        <OpenClinicalRecords />
      </div>

      {/* Pending Items */}
      <PendingExams />
    </div>
  );
}

function OwnerDashboard() {
  const { data: pets } = usePets();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Pets</h1>
        <p className="text-muted-foreground">View your pets and their records</p>
      </div>

      {/* Pet Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pets?.map((pet) => (
          <Link key={pet.id} href={`/pets/${pet.id}`}>
            <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <PawPrint className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{pet.name}</CardTitle>
                    <CardDescription>
                      {pet.species} • {pet.breed || "Unknown breed"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <RecentConsultations />
    </div>
  );
}

function QuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <Link href="/consultations/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-blue-500/20 hover:border-blue-500/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Stethoscope className="h-4 w-4 text-blue-500" />
            </div>
            <span className="font-medium text-sm">New Consultation</span>
          </CardContent>
        </Card>
      </Link>
      <Link href="/clinical-records/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-green-500/20 hover:border-green-500/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <FileText className="h-4 w-4 text-green-500" />
            </div>
            <span className="font-medium text-sm">New Record</span>
          </CardContent>
        </Card>
      </Link>
      <Link href="/prescriptions/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-orange-500/20 hover:border-orange-500/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Pill className="h-4 w-4 text-orange-500" />
            </div>
            <span className="font-medium text-sm">New Prescription</span>
          </CardContent>
        </Card>
      </Link>
      <Link href="/exams/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-purple-500/20 hover:border-purple-500/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <TestTube className="h-4 w-4 text-purple-500" />
            </div>
            <span className="font-medium text-sm">New Exam</span>
          </CardContent>
        </Card>
      </Link>
      <Link href="/pets/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-primary/20 hover:border-primary/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <PawPrint className="h-4 w-4 text-primary" />
            </div>
            <span className="font-medium text-sm">New Pet</span>
          </CardContent>
        </Card>
      </Link>
      <Link href="/owners/new">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full border-amber-500/20 hover:border-amber-500/40">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg">
              <Users className="h-4 w-4 text-amber-500" />
            </div>
            <span className="font-medium text-sm">New Owner</span>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}

function StatsCards() {
  const { data: owners, isLoading: ownersLoading } = useOwners();
  const { data: pets, isLoading: petsLoading } = usePets();
  const { data: consultations, isLoading: consultationsLoading } = useConsultations();
  const { data: records, isLoading: recordsLoading } = useClinicalRecords();

  const openRecords = records?.filter(r => r.status === "OPEN") || [];

  const stats = [
    {
      title: "Total Pets",
      value: pets?.length || 0,
      icon: PawPrint,
      color: "text-primary",
      bgColor: "bg-primary/10",
      isLoading: petsLoading,
      href: "/pets",
    },
    {
      title: "Total Owners",
      value: owners?.length || 0,
      icon: Users,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      isLoading: ownersLoading,
      href: "/owners",
    },
    {
      title: "Consultations",
      value: consultations?.length || 0,
      icon: Stethoscope,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      isLoading: consultationsLoading,
      href: "/consultations",
    },
    {
      title: "Open Records",
      value: openRecords.length,
      subValue: records?.length ? `of ${records.length} total` : undefined,
      icon: Activity,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      isLoading: recordsLoading,
      href: "/clinical-records",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link key={stat.title} href={stat.href}>
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  {stat.isLoading ? (
                    <Skeleton className="h-8 w-16 mt-1" />
                  ) : (
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      {stat.subValue && (
                        <p className="text-xs text-muted-foreground">{stat.subValue}</p>
                      )}
                    </div>
                  )}
                </div>
                <div className={`p-2 ${stat.bgColor} rounded-lg`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function RecentConsultations() {
  const { data: consultations, isLoading } = useConsultations();
  const recentConsultations = consultations?.slice(0, 5) || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base">Recent Consultations</CardTitle>
          <CardDescription>Latest patient visits</CardDescription>
        </div>
        <Link href="/consultations">
          <Button variant="ghost" size="sm">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : recentConsultations.length === 0 ? (
          <div className="text-center py-8">
            <Stethoscope className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No consultations yet</p>
            <Link href="/consultations/new">
              <Button variant="outline" size="sm" className="mt-3">
                <Plus className="mr-2 h-4 w-4" />
                Add First Consultation
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentConsultations.map((consultation) => (
              <Link
                key={consultation.id}
                href={`/consultations/${consultation.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Stethoscope className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium text-sm line-clamp-1">
                      {consultation.reason || "Consultation"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <PawPrint className="h-3 w-3" />
                        {consultation.pet?.name || "Unknown"}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(consultation.performedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function OpenClinicalRecords() {
  const { data: records, isLoading } = useClinicalRecords();
  const openRecords = records?.filter(r => r.status === "OPEN").slice(0, 5) || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base">Open Clinical Records</CardTitle>
          <CardDescription>Active patient cases</CardDescription>
        </div>
        <Link href="/clinical-records">
          <Button variant="ghost" size="sm">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : openRecords.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No open records</p>
            <Link href="/clinical-records/new">
              <Button variant="outline" size="sm" className="mt-3">
                <Plus className="mr-2 h-4 w-4" />
                Create Record
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {openRecords.map((record) => (
              <Link
                key={record.id}
                href={`/clinical-records/${record.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <FileText className="h-4 w-4 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium text-sm line-clamp-1">
                      {record.title || "Clinical Record"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <PawPrint className="h-3 w-3" />
                        {record.pet?.name || "Unknown"}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Opened {new Date(record.openedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                  Open
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PendingExams() {
  const { data: examRequests, isLoading } = useExamRequests();
  const pendingExams = examRequests?.filter(e => e.status === "PENDING").slice(0, 5) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending Exam Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (pendingExams.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <TestTube className="h-4 w-4 text-purple-500" />
            Pending Exam Requests
          </CardTitle>
          <CardDescription>{pendingExams.length} exam(s) awaiting results</CardDescription>
        </div>
        <Link href="/exams">
          <Button variant="ghost" size="sm">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pendingExams.map((exam) => (
            <Link
              key={exam.id}
              href={`/exams/${exam.id}`}
              className="p-3 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
                  Pending
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(exam.requestedAt).toLocaleDateString()}
                </span>
              </div>
              <p className="font-medium text-sm">{exam.examType}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <PawPrint className="h-3 w-3" />
                {exam.requestedFor?.name || "Unknown pet"}
              </p>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
