import { bundleIndex } from '@/lib/llms-bundles';
import { docsLlms } from '@/lib/source';

export const revalidate = false;

export async function GET() {
  const index = await (await docsLlms.serve('/llms.txt'))!.text();

  return new Response(`${index}\n\n${bundleIndex()}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
