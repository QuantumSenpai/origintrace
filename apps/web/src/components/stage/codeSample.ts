const FILENAME = "apps/gallery/ThumbGrid.tsx";

const ORIGINAL = [
  { n: 1, code: "export function ThumbGrid({ items }: { items: Thumb[] }) {", changed: true },
  { n: 2, code: "  return (", changed: false },
  { n: 3, code: '    <div className="grid gap-4 sm:grid-cols-2">', changed: true },
  { n: 4, code: "      {items.map((item) => (", changed: true },
  { n: 5, code: "        <ThumbCard key={item.id} item={item} />", changed: true },
  { n: 6, code: "      ))}", changed: false },
  { n: 7, code: "    </div>", changed: false },
  { n: 8, code: "  );", changed: false },
  { n: 9, code: "}", changed: false },
];

const VARIANT = [
  { n: 1, code: "export function GalleryGrid({ entries }: { entries: Thumb[] }) {", changed: true },
  { n: 2, code: "  return (", changed: false },
  { n: 3, code: '    <div className="grid grid-cols-2 gap-4">', changed: true },
  { n: 4, code: "      {entries.map((entry) => (", changed: true },
  { n: 5, code: "        <ThumbCard key={entry.id} entry={entry} />", changed: true },
  { n: 6, code: "      ))}", changed: false },
  { n: 7, code: "    </div>", changed: false },
  { n: 8, code: "  );", changed: false },
  { n: 9, code: "}", changed: false },
];

export const CODE_SAMPLE = { filename: FILENAME, original: ORIGINAL, variant: VARIANT };
