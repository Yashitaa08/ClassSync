
"use client";

import Link from "next/link";
import { BookOpenCheck, Menu, LayoutDashboard, UserCircle, Calendar, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ModeToggle } from "@/components/mode-toggle";
import { useState, useEffect } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import app from "@/lib/firebase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#viewer", label: "Viewer" },
  { href: "#chat", label: "Chat" },
  { href: "/calendar", label: "Calendar" },
];

const getUserRole = (email: string | null) => {
  if (!email) return "Guest";
  if (email === "admin@example.com") return "Admin";
  if (email === "teacher@example.com") return "Teacher";
  if (email === "student@example.com") return "Student";
  return "User";
};

const Header = () => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [auth]);

  const userRole = getUserRole(user?.email || null);

  const handleLogout = () => {
    auth.signOut();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <BookOpenCheck className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">
              ClassSync
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
             {user && (
              <Link href="/reports" className="transition-colors hover:text-primary">
                Reports
              </Link>
            )}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="md:hidden">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                  <BookOpenCheck className="h-6 w-6 text-primary" />
                  <span className="font-bold font-headline">ClassSync</span>
                </Link>
                <div className="mt-6 flex flex-col space-y-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsSheetOpen(false)}
                      className="transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  ))}
                   {user && (
                    <>
                      <Link href="/dashboard" onClick={() => setIsSheetOpen(false)} className="flex items-center transition-colors hover:text-primary">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                      </Link>
                      <Link href="/calendar" onClick={() => setIsSheetOpen(false)} className="flex items-center transition-colors hover:text-primary">
                          <Calendar className="mr-2 h-4 w-4" />
                          Calendar
                      </Link>
                      <Link href="/reports" onClick={() => setIsSheetOpen(false)} className="flex items-center transition-colors hover:text-primary">
                          <BarChart2 className="mr-2 h-4 w-4" />
                          Reports
                      </Link>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <Link href="/" className="flex items-center space-x-2 md:hidden">
            <BookOpenCheck className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline">ClassSync</span>
          </Link>

          <nav className="flex items-center gap-2">
            <ModeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" className="rounded-full">
                    <UserCircle className="h-5 w-5" />
                    <span className="sr-only">Toggle user menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account ({userRole})</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                     <Link href="/dashboard" className="flex items-center">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                     <Link href="/calendar" className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4" />
                        Calendar
                    </Link>
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                     <Link href="/reports" className="flex items-center">
                        <BarChart2 className="mr-2 h-4 w-4" />
                        Reports
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
                <>
                <Button asChild variant="secondary" className="hidden sm:inline-flex">
                  <Link href="/login">Log In</Link>
                </Button>
                <Button asChild className="hidden sm:inline-flex">
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
