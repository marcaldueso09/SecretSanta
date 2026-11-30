export function Prose({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="space-y-4 pt-6 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_a]:underline">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-sm text-evergreen/70">Last updated {updated}</p>
      {children}
    </article>
  );
}
