import Image from 'next/image';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-border/40 bg-card/20 border-t px-8 py-16 backdrop-blur-sm">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 sm:grid-cols-4">
        <div>
          <Link href="/">
            <Image
              src="/logo-full.svg"
              alt="OSForms"
              width={200}
              height={200}
              className="h-16 w-auto"
            />
          </Link>
          <p className="text-muted-foreground mt-3 text-sm">
            Built by a dev,
            <br />
            for developers.
          </p>
        </div>

        <div>
          <div className="text-foreground mb-3 text-sm font-semibold">
            Product
          </div>
          <nav className="flex flex-col gap-2">
            <Link
              href="/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Documentation
            </Link>
            <Link
              href="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Blog
            </Link>
            <Link
              href="https://github.com/hawkeye-sama/osforms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              GitHub
            </Link>
          </nav>
        </div>

        <div>
          <div className="text-foreground mb-3 text-sm font-semibold">
            Free tools
          </div>
          <nav className="flex flex-col gap-2">
            <Link
              href="/tools/html-form-generator"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              HTML Form Generator
            </Link>
            <Link
              href="/tools/webhook-signature"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Webhook Signature Verifier
            </Link>
            <Link
              href="/glossary"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Form Backend Glossary
            </Link>
          </nav>
        </div>

        <div>
          <div className="text-foreground mb-3 text-sm font-semibold">
            Legal
          </div>
          <nav className="flex flex-col gap-2">
            <Link
              href="/privacy"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              Terms
            </Link>
          </nav>
        </div>
      </div>

      <div className="border-border/40 mx-auto mt-12 max-w-5xl border-t pt-8 text-center">
        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()} OSForms. Open source, MIT License. Built
          by{' '}
          <a
            href="https://www.bahroze.com"
            target="_blank"
            rel="noopener"
            className="hover:text-foreground underline underline-offset-2 transition-colors"
          >
            Bahroze Ali
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
