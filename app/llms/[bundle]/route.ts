import { getBundle, llmsBundles, renderBundle } from '@/lib/llms-bundles';

export const revalidate = false;
// Paths not generated below answer 404.
export const dynamicParams = false;

export async function GET(_req: Request, { params }: { params: Promise<{ bundle: string }> }) {
  const { bundle: file } = await params;
  const bundle = file.endsWith('.txt') ? getBundle(file.slice(0, -4)) : undefined;
  if (!bundle) return new Response(null, { status: 404 });

  return new Response(await renderBundle(bundle), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export function generateStaticParams() {
  return llmsBundles.map((bundle) => ({ bundle: `${bundle.name}.txt` }));
}
