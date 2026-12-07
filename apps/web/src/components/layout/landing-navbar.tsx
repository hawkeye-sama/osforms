'use client';

import { motion } from 'framer-motion';
import { Github } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { GITHUB_REPO_URL } from '@/lib/structured-data';

export function LandingNavbar() {
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="border-border/40 bg-background/10 fixed top-0 z-50 w-full border-b backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <Image
            src="/logo-full.svg"
            alt="OSForms"
            width={120}
            height={40}
            className="h-16 w-auto"
          />
        </Link>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden sm:inline-flex"
          >
            <Link href="/blog" target="_blank" rel="noopener noreferrer">
              Blog
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden sm:inline-flex"
          >
            <Link href="/docs" target="_blank" rel="noopener noreferrer">
              Docs
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden sm:inline-flex"
          >
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="OSForms on GitHub"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden sm:inline-flex"
          >
            <Link href="/login">Sign In</Link>
          </Button>
          <Button size="sm" asChild className="button-glow">
            <Link href="/signup" data-cta="navbar">
              Get Started
            </Link>
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
