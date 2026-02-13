"use client";

import { useState } from "react";
import Link from "next/link";
import { useOwners } from "@/hooks/use-owners";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, User, Eye, Phone, Mail, UserPlus } from "lucide-react";

export default function OwnersPage() {
  const { isAuthenticated } = useAuth();
  const { data: owners, isLoading } = useOwners();
  const [search, setSearch] = useState("");

  const filteredOwners = owners?.filter((owner) => {
    const searchLower = search.toLowerCase();
    const fullName = `${owner.firstName} ${owner.lastName || ""}`.toLowerCase();
    return (
      fullName.includes(searchLower) ||
      owner.phone?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Owners</h1>
          <p className="text-muted-foreground">Manage pet owners</p>
        </div>
        {isAuthenticated && (
          <Link href="/owners/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Owner
            </Button>
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or phone..."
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
        ) : filteredOwners?.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No owners found" : "No owners yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOwners?.map((owner) => (
            <Link key={owner.id} href={`/owners/${owner.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">
                          {owner.firstName} {owner.lastName || ""}
                        </p>
                        {owner.phone && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {owner.phone}
                          </p>
                        )}
                        {owner.user?.email && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {owner.user.email}
                          </p>
                        )}
                        {owner.claimed && (
                          <Badge variant="secondary" className="mt-1">
                            Verified
                          </Badge>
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
          <CardTitle>Owners List</CardTitle>
          <CardDescription>
            {filteredOwners?.length || 0} owner(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredOwners?.length === 0 ? (
            <div className="text-center py-8">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {search ? "No owners found" : "No owners yet"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-25">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOwners?.map((owner) => (
                  <TableRow key={owner.id}>
                    <TableCell className="font-medium">
                      {owner.firstName} {owner.lastName || ""}
                    </TableCell>
                    <TableCell>{owner.phone || "-"}</TableCell>
                    <TableCell>{owner.user?.email || "-"}</TableCell>
                    <TableCell>
                      {owner.createdBy ? (
                        <span className="text-sm text-muted-foreground">
                          Dr. {owner.createdBy.firstName} {owner.createdBy.lastName || ""}
                        </span>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      {owner.claimed ? (
                        <Badge variant="secondary">Verified</Badge>
                      ) : (
                        <Badge variant="outline">Unverified</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link href={`/owners/${owner.id}`}>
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
