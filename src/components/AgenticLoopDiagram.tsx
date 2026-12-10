/**
 * Agentic-loop state machine. Single figure, editorial treatment: hairline
 * strokes, no shadows, terracotta reserved for the loop-back edge that carries
 * the whole idea (results re-enter the conversation and the model is called
 * again). Orthogonal routing only; every edge label sits on an opaque mask.
 */
export function AgenticLoopDiagram() {
  return (
    <figure className="not-prose my-2">
      <div className="overflow-x-auto rounded-card border border-rule bg-surface p-4">
        <svg
          role="img"
          aria-labelledby="loop-title loop-desc"
          viewBox="0 0 820 300"
          width="100%"
          style={{ minWidth: 620 }}
        >
          <title id="loop-title">The agentic loop is driven by stop_reason</title>
          <desc id="loop-desc">
            A conversation is sent to the model; if stop_reason is tool_use the tools run, their results are
            appended, and the conversation is sent again. If stop_reason is end_turn the turn finishes.
          </desc>

          <defs>
            <marker id="dg-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
            </marker>
            <marker id="dg-arrowhead-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
            </marker>
          </defs>

          {/* edges first, so nodes mask their ends */}
          <path className="dg-arrow" d="M 220 154 H 280" markerEnd="url(#dg-arrowhead)" />
          <path className="dg-arrow" d="M 360 96 V 84 H 530" markerEnd="url(#dg-arrowhead)" />
          <path className="dg-arrow" d="M 360 212 V 236 H 530" markerEnd="url(#dg-arrowhead)" />
          <path
            className="dg-arrow-accent"
            d="M 655 66 V 36 H 130 V 112"
            markerEnd="url(#dg-arrowhead-accent)"
          />

          {/* node A */}
          <rect className="dg-box" x="40" y="120" width="180" height="68" rx="6" />
          <text className="dg-label" x="130" y="146" textAnchor="middle">
            Send conversation
          </text>
          <text className="dg-sub" x="130" y="164" textAnchor="middle">
            messages + tool_results
          </text>

          {/* node B: decision */}
          <path className="dg-box" d="M 360 96 L 432 154 L 360 212 L 288 154 Z" />
          <text className="dg-label" x="360" y="150" textAnchor="middle">
            stop_reason
          </text>
          <text className="dg-sub" x="360" y="167" textAnchor="middle">
            the state signal
          </text>

          {/* node C */}
          <rect className="dg-box-accent" x="530" y="66" width="250" height="76" rx="6" />
          <text className="dg-label" x="655" y="96" textAnchor="middle">
            Execute the requested tools
          </text>
          <text className="dg-sub" x="655" y="114" textAnchor="middle">
            append tool_result keyed by tool_use_id
          </text>

          {/* node D */}
          <rect className="dg-box" x="530" y="214" width="250" height="64" rx="6" />
          <text className="dg-label" x="655" y="241" textAnchor="middle">
            End the turn
          </text>
          <text className="dg-sub" x="655" y="258" textAnchor="middle">
            task complete · stop looping
          </text>

          {/* edge labels on opaque masks, offset from their strokes */}
          <rect x="398" y="66" width="86" height="17" fill="var(--surface)" />
          <text className="dg-edge-label" x="441" y="78" textAnchor="middle">
            tool_use
          </text>

          <rect x="398" y="224" width="82" height="17" fill="var(--surface)" />
          <text className="dg-edge-label" x="439" y="236" textAnchor="middle">
            end_turn
          </text>

          <rect x="336" y="18" width="232" height="17" fill="var(--surface)" />
          <text className="dg-edge-label dg-edge-label-accent" x="452" y="30" textAnchor="middle">
            loop · results re-enter the conversation
          </text>

          <text className="dg-sub" x="40" y="286">
            stop_reason = max_tokens → truncated output, handle it explicitly
          </text>
        </svg>
      </div>
      <figcaption className="ui mt-2 text-[11.5px] leading-relaxed text-muted">
        The loop is a state machine, not a counter. Continue only on <span className="mono">tool_use</span>; exit on{" "}
        <span className="mono">end_turn</span>; treat <span className="mono">max_tokens</span> as truncation. An
        iteration cap is a backstop, not the control signal.
      </figcaption>
    </figure>
  );
}
