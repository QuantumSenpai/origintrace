import { particleEdgeOpacity, particleInk, particleInks, sculptureDensity, sculptureHeight, sculpturePoints, sculptureWidth } from "./sculpture";

const opacitySteps = 40;
const paths = new Map<number, string>();
sculpturePoints(0, sculptureDensity.desktop).forEach(({ x, y, opacity }, index) => {
  const ink = particleInk(index);
  const { size } = particleInks[ink];
  const alpha = Math.round(opacity * particleInks[ink].opacity * particleEdgeOpacity(x, y) * opacitySteps);
  if (!alpha) return;
  const group = (opacitySteps + 1) * ink + alpha;
  paths.set(group, (paths.get(group) ?? "") + `M${x.toFixed(1)} ${y.toFixed(1)}h${size}v${size}h-${size}z`);
});

export default function SculptureStill() {
  return (
    <svg className="sculpture-still" viewBox={`0 0 ${sculptureWidth} ${sculptureHeight}`} aria-hidden="true">
      {[...paths].map(([group, path]) => (
        <path key={group} d={path}
          fill={particleInks[Math.floor(group / (opacitySteps + 1))].fill}
          fillOpacity={(group % (opacitySteps + 1)) / opacitySteps} />
      ))}
    </svg>
  );
}
