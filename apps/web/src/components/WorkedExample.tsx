import Image from "next/image";
import { cropRemovalText, formatBytes } from "@/lib/images";

const original = { src: "/images/thumb.png", width: 1280, height: 720, bytes: 12304 };
const crop = { src: "/images/thumb-edited.png", width: 720, height: 720, bytes: 7076 };

export default function WorkedExample() {
  return (
    <figure className="rounded-workspace bg-surface p-4 sm:p-6">
      <dl className="grid gap-6 md:grid-cols-2">
        <div>
          <dt className="mb-2 text-sm font-medium">Original · 16:9</dt>
          <dd>
            <div className="relative aspect-video overflow-hidden rounded-md bg-page">
              <Image
                src={original.src}
                fill
                sizes="(min-width: 768px) 46vw, 90vw"
                alt="The original City Lights thumbnail with a skyline beneath the title"
                className="object-contain"
                priority
                unoptimized
              />
            </div>
            <p className="mt-2 text-sm text-secondary">{original.width} × {original.height} · PNG · {formatBytes(original.bytes)}</p>
          </dd>
        </div>
        <div>
          <dt className="mb-2 text-sm font-medium">Center crop · 1:1</dt>
          <dd>
            <div className="relative aspect-video overflow-hidden rounded-md bg-page">
              <Image
                src={crop.src}
                fill
                sizes="(min-width: 768px) 46vw, 90vw"
                alt="The square crop trims the outer scenery and the sides of the title"
                className="object-contain"
                unoptimized
              />
            </div>
            <p className="mt-2 text-sm text-secondary">{crop.width} × {crop.height} · PNG · {formatBytes(crop.bytes)}</p>
          </dd>
        </div>
      </dl>
      <figcaption className="mt-5 text-sm text-secondary">
        The crop {cropRemovalText(original.width, original.height)}.
      </figcaption>
    </figure>
  );
}
