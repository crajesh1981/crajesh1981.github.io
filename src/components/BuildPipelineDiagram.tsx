/**
 * Build pipeline, four nodes, one focal accent.
 *
 * Follows the project's diagram conventions: opaque paper-filled nodes so
 * connectors stop at the border, orthogonal routing, hairline strokes, no
 * shadows, and the accent reserved for the single node that carries the idea
 * (the build step — everything after it is just files).
 */
export function BuildPipelineDiagram() {
  const nodes = [
    { x: 8, name: "Source", sub: "TSX + data", w: 160, focal: false },
    { x: 208, name: "Build", sub: "vite · tsc · tests", w: 160, focal: true },
    { x: 408, name: "Pages CDN", sub: "github pages", w: 160, focal: false },
    { x: 608, name: "This tab", sub: "reads  ·  local state", w: 144, focal: false },
  ];

  const midY = 60;

  return (
    <figure className="not-prose">
      <div className="overflow-x-auto rounded-card border border-rule bg-surface p-4">
        <svg
          role="img"
          aria-labelledby="pipeline-title pipeline-desc"
          viewBox="0 0 760 120"
          width="100%"
          style={{ minWidth: 620 }}
        >
          <title id="pipeline-title">How a page on this site reaches your browser</title>
          <desc id="pipeline-desc">
            Source files are built into static files, published to the GitHub Pages CDN, and downloaded by
            the browser, which keeps study progress locally.
          </desc>

          <defs>
            <marker id="pipe-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
            </marker>
          </defs>

          {/* connectors first, so the opaque node fills cover their ends */}
          {[168, 368, 568].map((x) => (
            <path key={x} className="dg-arrow" d={`M ${x} ${midY} H ${x + 40}`} markerEnd="url(#pipe-arrow)" />
          ))}

          {nodes.map((node) => (
            <g key={node.name}>
              <rect
                x={node.x}
                y={28}
                width={node.w}
                height={64}
                rx={6}
                fill="var(--surface)"
                stroke={node.focal ? "var(--accent)" : "var(--rule)"}
                strokeWidth={node.focal ? 1.5 : 1}
              />
              <text
                className="dg-label"
                x={node.x + node.w / 2}
                y={56}
                textAnchor="middle"
                style={node.focal ? { fill: "var(--accent)" } : undefined}
              >
                {node.name}
              </text>
              <text className="dg-sub" x={node.x + node.w / 2} y={74} textAnchor="middle">
                {node.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="ui mt-2 text-[11.5px] leading-relaxed text-muted">
        One build per push. There is no server and no database — the browser downloads files and keeps your
        progress locally.
      </figcaption>
    </figure>
  );
}
