import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote-client/rsc';
import rehypePrettyCode from 'rehype-pretty-code';
import remarkGfm from 'remark-gfm';

import { CursorGridGlow } from '@/components/blog/cursor-grid-glow';
import { Footer } from '@/components/layout/footer';
import { LandingNavbar } from '@/components/layout/landing-navbar';
import type { Author } from '@/lib/authors';
import { getAuthorByName } from '@/lib/authors';
import type { BlogPost } from '@/lib/blog';
import {
  formatDate,
  getAllPosts,
  getCoverUrl,
  getPostBySlug,
  getRelatedPosts,
  slugifyCategory,
} from '@/lib/blog';
import { SITE_URL as BASE_URL } from '@/lib/site';
import {
  GITHUB_REPO_URL,
  ORGANIZATION_ID,
  personSchema,
} from '@/lib/structured-data';

interface Props {
  params: Promise<{ slug: string }>;
}

// Only published posts are prebuilt; any other slug (including a scheduled,
// future-dated post) 404s instead of rendering on demand. A scheduled post goes
// live when the daily publish cron triggers a rebuild on/after its date.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return {};
  }

  const ogImages = [
    {
      url: `${BASE_URL}${getCoverUrl(post)}`,
      width: 1200,
      height: 630,
      alt: post.title,
    },
  ];

  const keywords = Array.from(
    new Set([
      ...(post.focusKeyphrase ? [post.focusKeyphrase] : []),
      ...post.tags,
    ])
  );

  return {
    title: post.seoTitle ?? post.title,
    description: post.description,
    ...(keywords.length > 0 && { keywords }),
    authors: [{ name: post.author }],
    alternates: {
      canonical: `${BASE_URL}/${slug}`,
    },
    openGraph: {
      title: post.seoTitle ?? post.title,
      description: post.description,
      url: `${BASE_URL}/${slug}`,
      type: 'article',
      publishedTime: new Date(post.date).toISOString(),
      modifiedTime: new Date(post.dateModified ?? post.date).toISOString(),
      authors: [post.author],
      tags: post.tags,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle ?? post.title,
      description: post.description,
      images: ogImages.map((img) => img.url),
    },
  };
}

function BlogImage({
  src,
  alt,
  ...rest
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) {
    return null;
  }
  return (
    <span className="border-border my-8 block overflow-hidden rounded-xl border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt ?? ''} className="h-auto w-full" {...rest} />
    </span>
  );
}

function BlogTable(props: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-6 overflow-x-auto">
      <table {...props} />
    </div>
  );
}

const MDX_COMPONENTS = {
  img: BlogImage,
  table: BlogTable,
};

function JsonLd({
  post,
  slug,
  author: authorProfile,
}: {
  post: BlogPost;
  slug: string;
  author: Author | null;
}) {
  // Author derives from frontmatter so on-page, OG, and JSON-LD signals agree.
  // A named person carries more E-E-A-T weight than a generic org byline.
  const author = authorProfile
    ? personSchema(authorProfile)
    : { '@type': 'Person', name: post.author };
  const categoryUrl = `${BASE_URL}/category/${slugifyCategory(post.category)}`;

  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.dateModified ?? post.date).toISOString(),
    url: `${BASE_URL}/${slug}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_URL}/${slug}` },
    image: `${BASE_URL}${getCoverUrl(post)}`,
    ...(post.tags.length > 0 && { keywords: post.tags.join(', ') }),
    inLanguage: 'en',
    articleSection: post.category,
    author,
    publisher: { '@id': ORGANIZATION_ID },
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Blog',
        item: `${BASE_URL}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: post.category,
        item: categoryUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${BASE_URL}/${slug}`,
      },
    ],
  };

  const schemas: object[] = [blogPosting, breadcrumb];

  if (post.faq && post.faq.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post, 3);
  const author = getAuthorByName(post.author);
  const isUpdated = !!post.dateModified && post.dateModified !== post.date;

  return (
    <div className="dark bg-background text-foreground relative min-h-screen">
      <JsonLd post={post} slug={slug} author={author} />
      <div className="bg-grid-glow pointer-events-none fixed inset-0" />
      <CursorGridGlow />
      <LandingNavbar />

      <div className="relative px-6 pt-28 pb-24">
        <div className="mx-auto max-w-3xl">
          {/* ── Top bar ─────────────────────────── */}
          <div className="mb-12 flex items-center justify-between">
            <Link
              href="/blog"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-xs tracking-wide transition-colors"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                ←
              </span>{' '}
              Blog
            </Link>
            <Link
              href={`/category/${slugifyCategory(post.category)}`}
              className="text-muted-foreground hover:text-foreground font-mono text-[11px] tracking-widest uppercase transition-colors"
            >
              {post.category}
            </Link>
          </div>

          {/* ── Post Header ─────────────────────── */}
          <header className="mb-12">
            <h1 className="text-foreground text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
              {post.title}
            </h1>

            <p className="text-muted-foreground mt-6 text-xl leading-relaxed">
              {post.description}
            </p>

            <div className="border-border mt-8 flex items-center gap-3 border-t pt-6">
              <Image
                src="/profile-pic.webp"
                alt={post.author}
                width={40}
                height={40}
                className="border-border h-10 w-10 rounded-full border object-cover"
              />
              <div className="text-sm leading-tight">
                {author ? (
                  <Link
                    href={`/authors/${author.slug}`}
                    rel="author"
                    className="text-foreground font-medium transition-opacity hover:opacity-70"
                  >
                    {post.author}
                  </Link>
                ) : (
                  <div className="text-foreground font-medium">
                    {post.author}
                  </div>
                )}
                <div className="text-muted-foreground font-mono text-xs">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  {isUpdated && post.dateModified && (
                    <>
                      <span className="mx-1.5">·</span>
                      Updated{' '}
                      <time dateTime={post.dateModified}>
                        {formatDate(post.dateModified)}
                      </time>
                    </>
                  )}
                  <span className="mx-1.5">·</span>
                  {post.readingTime}
                </div>
              </div>
            </div>
          </header>

          {/* ── Cover image ─────────────────────── */}
          <div className="border-border mb-14 overflow-hidden rounded-2xl border">
            <Image
              src={getCoverUrl(post)}
              alt={post.title}
              width={1200}
              height={630}
              className="h-auto w-full"
              priority
            />
          </div>

          {/* ── MDX Content ─────────────────────── */}
          <article className="blog-content" data-cta="post_body">
            <MDXRemote
              source={post.content}
              components={MDX_COMPONENTS}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                  rehypePlugins: [
                    [
                      rehypePrettyCode,
                      {
                        theme: 'github-dark-dimmed',
                        keepBackground: false,
                      },
                    ],
                  ],
                },
              }}
            />
          </article>

          {/* ── FAQ (rendered from frontmatter so it matches FAQPage JSON-LD) ── */}
          {post.faq && post.faq.length > 0 && (
            <section className="mt-20" aria-labelledby="faq-heading">
              <div className="text-muted-foreground mb-8 flex items-center gap-3 font-mono text-[11px] tracking-widest uppercase">
                <span className="bg-foreground/60 h-px w-8" />
                <span>FAQ</span>
              </div>
              <h2 id="faq-heading" className="sr-only">
                Frequently Asked Questions
              </h2>
              <div className="border-border border-t">
                {post.faq.map((item, i) => (
                  <div
                    key={item.question}
                    className="border-border grid grid-cols-[2rem_1fr] gap-x-4 border-b py-6"
                  >
                    <span className="text-muted-foreground/70 font-mono text-sm tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-foreground mb-2 font-semibold">
                        {item.question}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Continue reading ────────────────── */}
          {relatedPosts.length > 0 && (
            <section className="mt-20" aria-labelledby="more-heading">
              <div className="text-muted-foreground mb-8 flex items-center gap-3 font-mono text-[11px] tracking-widest uppercase">
                <span className="bg-foreground/60 h-px w-8" />
                <span id="more-heading">Continue reading</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {relatedPosts.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/${p.slug}`}
                    className="group border-border bg-card/40 hover:bg-card/60 flex flex-col rounded-2xl border p-5 transition-colors duration-200"
                  >
                    <div className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
                      {p.category}
                    </div>
                    <h3 className="text-foreground mt-3 text-base font-semibold tracking-tight transition-opacity group-hover:opacity-70">
                      {p.title}
                    </h3>
                    <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm leading-relaxed">
                      {p.description}
                    </p>
                    <span className="text-foreground mt-4 inline-flex items-center gap-1.5 font-mono text-xs">
                      Read
                      <span className="transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* ── CTA ─────────────────────────────── */}
          <div className="border-border bg-card/30 mt-20 rounded-2xl border p-8 text-center sm:p-10">
            <h3 className="text-foreground text-xl font-bold tracking-tight">
              Own your form backend
            </h3>
            <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm leading-relaxed">
              Bring your own API keys. 100 free submissions a month, every
              integration included, no lock-in.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                data-cta="post_end"
                className="bg-foreground text-background inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
              >
                Get Started Free →
              </Link>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border text-foreground hover:bg-secondary inline-flex items-center gap-1.5 rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors"
              >
                ★ Star on GitHub
              </a>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">
              Open source (MIT). Self-host it if you prefer.
            </p>
          </div>

          {/* ── Tags ────────────────────────────── */}
          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="border-border text-muted-foreground rounded-md border px-2.5 py-0.5 font-mono text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* ── Post Footer ─────────────────────── */}
          <div className="border-border mt-10 flex items-center justify-between border-t pt-8">
            <Link
              href="/blog"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-mono text-xs tracking-wide transition-colors"
            >
              ← All posts
            </Link>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`${BASE_URL}/${post.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground font-mono text-xs tracking-wide transition-colors"
            >
              Share on X →
            </a>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
