"use client";

import { useState } from "react";
import Link from "next/link";
import { usePets } from "@/hooks/use-pets";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, PawPrint, Eye, Calendar, User } from "lucide-react";

const speciesOptions = [
  { value: "all", label: "All Species" },
  { value: "DOG", label: "Dog" },
  { value: "CAT", label: "Cat" },
  { value: "BIRD", label: "Bird" },
  { value: "FISH", label: "Fish" },
  { value: "RODENT", label: "Rodent" },
  { value: "REPTILE", label: "Reptile" },
  { value: "OTHER", label: "Other" },
];

// Helper to calculate age from birthDay
function calculateAge(birthDay: Date): number {
  const today = new Date();
  const birth = new Date(birthDay);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function PetsPage() {
  const { isAuthenticated } = useAuth();
  const { data: pets, isLoading } = usePets();
  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("all");

  const filteredPets = pets?.filter((pet) => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      pet.name.toLowerCase().includes(searchLower) ||
      pet.breed?.toLowerCase().includes(searchLower);
    const matchesSpecies =
      speciesFilter === "all" || pet.species === speciesFilter;
    return matchesSearch && matchesSpecies;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pets</h1>
          <p className="text-muted-foreground">Manage patient records</p>
        </div>
        {isAuthenticated && (
          <Link href="/pets/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Pet
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or breed..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={speciesFilter} onValueChange={setSpeciesFilter}>
          <SelectTrigger className="w-35">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {speciesOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))
        ) : filteredPets?.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <PawPrint className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search || speciesFilter !== "all"
                  ? "No pets found"
                  : "No pets yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredPets?.map((pet) => (
            <Link key={pet.id} href={`/pets/${pet.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <PawPrint className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{pet.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {pet.species} • {pet.breed || "Unknown breed"}
                        </p>
                        {pet.owner && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <User className="h-3 w-3" />
                            {pet.owner.firstName} {pet.owner.lastName || ""}
                          </p>
                        )}
                        {pet.birthDay && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="h-3 w-3" />
                            {calculateAge(pet.birthDay)} years old
                          </p>
                        )}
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
          <CardTitle>Pets List</CardTitle>
          <CardDescription>
            {filteredPets?.length || 0} pet(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredPets?.length === 0 ? (
            <div className="text-center py-8">
              <PawPrint className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search || speciesFilter !== "all"
                  ? "No pets found"
                  : "No pets yet"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Species</TableHead>
                  <TableHead>Breed</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead className="w-25">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPets?.map((pet) => (
                  <TableRow key={pet.id}>
                    <TableCell className="font-medium">{pet.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{pet.species}</Badge>
                    </TableCell>
                    <TableCell>{pet.breed || "-"}</TableCell>
                    <TableCell>
                      {pet.owner ? (
                        <Link href={`/owners/${pet.owner.id}`} className="text-primary hover:underline">
                          {pet.owner.firstName} {pet.owner.lastName || ""}
                        </Link>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      {pet.birthDay ? `${calculateAge(pet.birthDay)} years` : "-"}
                    </TableCell>
                    <TableCell>
                      <Link href={`/pets/${pet.id}`}>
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
