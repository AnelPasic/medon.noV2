import { z } from 'astro/zod';

const backgroundFile = /^\/images\/hero-backgrounds\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|webp|jpe?g|avif)$/i;
const svgSource = /^(?:<\?xml[^?]*\?>\s*)?<svg\b(?:[^>]*\/>|[^>]*>[\s\S]*<\/svg\s*>)$/;
const backgroundChoice = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('none') }),
  z.object({ kind: z.literal('file'), file: z.string().regex(backgroundFile, 'Select an image from Hero backgrounds') }),
  z.object({ kind: z.literal('svg'), svg: z.string().trim().max(100_000).regex(svgSource, 'Paste a complete SVG image') }),
]);

// A reset CMS block can be empty. Selected blocks ignore fields retained from a previous choice.
export const heroBackgroundSchema = z.preprocess(value =>
  value == null || (typeof value === 'object' && Object.keys(value).length === 0) ? undefined : value,
  backgroundChoice.optional(),
);

export function heroBackgroundSource(background: z.infer<typeof heroBackgroundSchema>): string | undefined {
  if (background?.kind === 'file') return background.file;
  if (background?.kind !== 'svg') return undefined;

  // SVG image mode disables scripts and external requests. Never inject the source as page markup.
  const svg = background.svg.replace(/<svg\b[^>]*>/, root =>
    /\sxmlns\s*=/.test(root) ? root : root.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'),
  );
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
