import Link from "next/link";
import { BookOpenCheck, Github, Linkedin, Twitter } from "lucide-react";

const Footer = () => (
  <footer className="border-t bg-background">
    <div className="container mx-auto px-4 py-8 md:px-6">
      <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center space-x-2">
          <BookOpenCheck className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline">ClassSync</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} ClassSync. All rights reserved.
        </p>
        <div className="flex items-center space-x-4">
          <Link href="#" className="text-muted-foreground hover:text-primary">
            <Twitter className="h-5 w-5" />
            <span className="sr-only">Twitter</span>
          </Link>
          <Link href="#" className="text-muted-foreground hover:text-primary">
            <Github className="h-5 w-5" />
            <span className="sr-only">GitHub</span>
          </Link>
          <Link href="#" className="text-muted-foreground hover:text-primary">
            <Linkedin className="h-5 w-5" />
            <span className="sr-only">LinkedIn</span>
          </Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
