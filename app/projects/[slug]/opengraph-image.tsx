import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getProject, profile, projects } from "@/content/portfolio";

/**
 * Per-project 1200 × 630 share card in the same purple/black identity as
 * app/opengraph-image.tsx, so links to a project show its own title. The
 * project page passes this URL to pageMetadata explicitly: its config-based
 * images otherwise win over this file.
 */
export const alt = "Project by Mahesh Ravindra";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

const fontFile = (weight: number) => readFile(join(process.cwd(), `assets/fonts/inter-latin-${weight}-normal.woff`));
const fonts = Promise.all([fontFile(600), fontFile(800)]).then(([semibold, extrabold]) => [
  { name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const },
  { name: "Inter", data: extrabold, weight: 800 as const, style: "normal" as const },
]);

const PHOTO = { width: 360, height: 450 };

async function photoFor(src: string) {
  const buffer = await sharp(join(process.cwd(), "public", src))
    .resize(PHOTO.width, PHOTO.height, { fit: "cover" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

export default async function ProjectOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  const title = project?.title ?? profile.name;
  const photo = project?.image ? await photoFor(project.image.src) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#ffffff",
          fontFamily: "Inter",
          background:
            "radial-gradient(ellipse at 85% 40%, rgba(88, 0, 136, 0.55), transparent 55%), linear-gradient(135deg, #050208, #0d0614)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: photo ? 640 : 1040 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#e9d5ff",
            }}
          >
            <div style={{ width: 44, height: 3, marginRight: 18, background: "#e9d5ff" }} />
            {project?.category ?? profile.heroEyebrow}
          </div>
          <div style={{ marginTop: 28, fontSize: title.length > 26 ? 64 : 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>
            {title}
          </div>
          <div style={{ marginTop: 36, display: "flex", alignItems: "center", fontSize: 28, fontWeight: 600, color: "#cccccc" }}>
            <div
              style={{
                width: 52,
                height: 52,
                marginRight: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 12,
                background: "#5d0e8b",
                fontSize: 22,
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              {profile.initials}
            </div>
            {profile.name} · {profile.company}
          </div>
        </div>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only.
          <img
            src={photo}
            alt=""
            width={PHOTO.width}
            height={PHOTO.height}
            style={{ borderRadius: 28, border: "2px solid rgba(255, 255, 255, 0.18)", objectFit: "cover" }}
          />
        )}
      </div>
    ),
    { ...size, fonts: await fonts },
  );
}
