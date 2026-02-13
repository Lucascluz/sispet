"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useGetProfile } from "@/hooks/use-profile";
import { ProtectedRoute } from "@/components/protected-route";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Home,
  Users,
  PawPrint,
  Stethoscope,
  FileText,
  Menu,
  LogOut,
  User,
  TestTube,
  Pill,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: ("VET" | "OWNER")[];
}

const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/owners", label: "Owners", icon: Users, roles: ["VET"] },
  { href: "/pets", label: "Patients", icon: PawPrint },
  { href: "/consultations", label: "Consultations", icon: Stethoscope },
  { href: "/prescriptions", label: "Prescriptions", icon: Pill },
  { href: "/exams", label: "Exams", icon: TestTube },
  { href: "/clinical-records", label: "Clinical Records", icon: FileText },
];

function NavLink({
  item,
  isActive,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      {item.label}
    </Link>
  );
}

function Sidebar({
  className,
  onNavClick,
  profile,
  tokens,
}: {
  className?: string;
  onNavClick?: () => void;
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    profilePictureUrl?: string;
    role: string;
  } | null;
  tokens: {
    accessToken: string;
    refreshToken: string;
  } | null;
}) {
  const pathname = usePathname();

  const filteredNavItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return tokens && item.roles.includes(profile?.role as "VET" | "OWNER");
  });

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <PawPrint className="h-6 w-6 text-primary" />
          <span className="font-bold text-xl">SisPet</span>
        </div>
      </div>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href)
              }
              onClick={onNavClick}
            />
          ))}
        </nav>
      </ScrollArea>
    </div>
  );
}

function Header({
  profile,
}: {
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    profilePictureUrl?: string;
    role: string;
  } | null;
  tokens: {
    accessToken: string;
    refreshToken: string;
  } | null;
}) {
  const { tokens, logout } = useAuth();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile?.profilePictureUrl);

  useEffect(() => {
    setAvatarUrl(profile?.profilePictureUrl);
  }, [profile?.profilePictureUrl]);

  const initials = profile?.email?.slice(0, 2).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex h-14 items-center gap-4 px-4">
        {/* Mobile menu */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-9 w-9" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <Sidebar profile={profile} tokens={tokens} onNavClick={() => setSheetOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Spacer */}
        <div className="flex-1" />

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="relative h-9 w-9 rounded-full p-0">
              <Avatar className="h-9 w-9">
                {avatarUrl ? (
                  <AvatarImage
                    src={avatarUrl}
                    alt="Profile"
                    crossOrigin="anonymous"
                    onError={() => setAvatarUrl(undefined)}
                  />
                ) : (
                  <AvatarFallback className="text-sm font-medium text-primary bg-muted">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{profile?.email}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {profile?.role?.toLowerCase()}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {

  const router = useRouter();
  const { tokens } = useAuth();
  const { data: profile, isLoading } = useGetProfile(!!tokens);

  useEffect(() => {
    if (!tokens) {
      router.push("/login");
    }
  }, [tokens, router]);

  if (isLoading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex">
        {/* Desktop sidebar */}
        <aside className="hidden md:flex md:w-64 md:flex-col md:border-r">
          <Sidebar profile={profile} tokens={tokens} />
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col">
          <Header profile={profile} tokens={tokens} />
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
