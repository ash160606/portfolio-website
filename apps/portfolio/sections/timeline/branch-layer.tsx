import { memo, type Ref, useMemo } from "react";
import { type Branch, branchPath } from "./branch";
import { type ClimbLayout, leafBox } from "./layout";

/** Thickness of the stem from the stalk to each tile, px. */
const STEM_WIDTH = 4;

/**
 * The stalk and its stems, masked so Earth hides them. Grows by revealing a
 * fraction (`grownArc`) of the stalk's length. Drawn above the leaves and the
 * bear; the parent moves `worldRef` with the scroll.
 */
export const BranchLayer = memo(function BranchLayer({
  layout,
  branch,
  width,
  grownArc,
  mask,
  worldRef,
  transform,
}: {
  layout: ClimbLayout;
  branch: Branch;
  width: number;
  grownArc: number;
  mask: string;
  worldRef: Ref<HTMLDivElement>;
  transform: string;
}) {
  const path = useMemo(
    () => branchPath(branch.points, layout.centerX, layout.height),
    [branch.points, layout.centerX, layout.height],
  );
  // From the stalk's centre line to the tile's near edge, in the same SVG space.
  const stems = useMemo(
    () =>
      branch.nodes.map((node) => {
        const box = leafBox(layout, node);
        const end = box.side === "right" ? box.left : box.right;
        return {
          key: node.index,
          d: `M${layout.centerX + node.x} ${layout.height - node.y}H${end}`,
        };
      }),
    [branch.nodes, layout],
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <div ref={worldRef} className="absolute inset-x-0 top-0" style={{ transform }}>
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 overflow-visible"
          style={{ top: -layout.height }}
          width={width}
          height={layout.height}
        >
          {stems.map((stem) => (
            <path
              key={stem.key}
              d={stem.d}
              className="fill-none stroke-accent"
              strokeWidth={STEM_WIDTH}
            />
          ))}
          <path
            d={path}
            pathLength={1}
            className="fill-none stroke-accent"
            strokeWidth={layout.pipeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - grownArc}
          />
        </svg>
      </div>
    </div>
  );
});
