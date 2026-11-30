import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SEO_PAGES, getSeoPage } from "@/lib/seo-pages";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getSeoPage((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: page.title, description: page.description, url: `/${page.slug}`, type: "website", siteName: SITE.name },
    twitter: { card: "summary_large_image", title: page.title, description: page.description },
  };
}

export default async function SeoLanding({ params }: { params: Promise<{ slug: string }> }) {
  const page = getSeoPage((await params).slug);
  if (!page) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <article className="space-y-8 pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="space-y-4">
        <h1 className="text-4xl font-bold leading-tight">{page.h1}</h1>
        <p className="text-lg">{page.intro}</p>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/new">Start your group</Link>
        </Button>
      </header>

      <section aria-labelledby="how" className="space-y-3">
        <h2 id="how" className="text-2xl font-bold">How it works</h2>
        <ol className="grid gap-3">
          {page.steps.map(([title, body], i) => (
            <Card as="li" key={title} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-evergreen">{i + 1}</span>
              <span><strong className="text-evergreen">{title}</strong><br />{body}</span>
            </Card>
          ))}
        </ol>
      </section>

      {page.sections.map((s) => (
        <section key={s.heading} className="space-y-2">
          <h2 className="text-2xl font-bold">{s.heading}</h2>
          {s.body.map((b) => <p key={b}>{b}</p>)}
        </section>
      ))}

      <section aria-labelledby="faq" className="space-y-3">
        <h2 id="faq" className="text-2xl font-bold">Questions</h2>
        {page.faq.map(([q, a]) => (
          <Card key={q} className="space-y-1">
            <h3 className="text-lg font-bold">{q}</h3>
            <p className="text-sm">{a}</p>
          </Card>
        ))}
      </section>

      <nav aria-label="Related" className="space-y-2">
        <h2 className="text-xl font-bold">More</h2>
        <ul className="space-y-1">
          {page.related.map((slug) => {
            const r = getSeoPage(slug);
            return r ? <li key={slug}><Link className="underline" href={`/${slug}`}>{r.h1}</Link></li> : null;
          })}
          <li><Link className="underline" href="/pricing">Pricing</Link></li>
        </ul>
      </nav>

      <Button asChild className="w-full">
        <Link href="/new">Start your group, free up to 6</Link>
      </Button>
    </article>
  );
}
