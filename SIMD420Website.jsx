import { useMemo, useState } from "react";
import { motion } from "framer-motion";

const initialTransactions = [
  { id: "TX-01", type: "Swap", fee: 8, slippage: 7, mevRisk: 9, fairness: 3 },
  { id: "TX-02", type: "Liquidation", fee: 5, slippage: 2, mevRisk: 6, fairness: 7 },
  { id: "TX-03", type: "Transfer", fee: 2, slippage: 1, mevRisk: 1, fairness: 9 },
  { id: "TX-04", type: "Arb", fee: 9, slippage: 8, mevRisk: 10, fairness: 2 },
  { id: "TX-05", type: "Mint", fee: 4, slippage: 3, mevRisk: 2, fairness: 8 },
];

function scoreOrdering(order, weights) {
  return order.reduce((acc, tx, index) => {
    const positionBonus = order.length - index;
    const fairnessScore = tx.fairness * weights.fairness * positionBonus;
    const efficiencyScore = tx.fee * weights.efficiency * positionBonus;
    const slippagePenalty = tx.slippage * weights.slippage * positionBonus;
    const mevPenalty = tx.mevRisk * weights.mev * positionBonus;
    return acc + fairnessScore + efficiencyScore - slippagePenalty - mevPenalty;
  }, 0);
}

function heuristicOrdering(transactions) {
  return [...transactions].sort((a, b) => b.fee - a.fee);
}

function optimizedOrdering(transactions, weights) {
  return [...transactions].sort((a, b) => {
    const aScore =
      a.fairness * weights.fairness +
      a.fee * weights.efficiency -
      a.slippage * weights.slippage -
      a.mevRisk * weights.mev;

    const bScore =
      b.fairness * weights.fairness +
      b.fee * weights.efficiency -
      b.slippage * weights.slippage -
      b.mevRisk * weights.mev;

    return bScore - aScore;
  });
}

function MetricCard({ label, value, sub }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
      <div className="text-xs uppercase tracking-[0.22em] text-neutral-400">{label}</div>
      <div className="mt-3 text-3xl font-semibold text-white">{value}</div>
      {sub ? <div className="mt-2 text-sm text-neutral-400">{sub}</div> : null}
    </div>
  );
}

function TxCard({ tx, index }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      className="rounded-2xl border border-white/10 bg-black/30 p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm text-neutral-400">Position {index + 1}</div>
          <div className="mt-1 text-lg font-medium text-white">{tx.id}</div>
        </div>
        <div className="rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-1 text-sm text-fuchsia-200">
          {tx.type}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-neutral-300 sm:grid-cols-4">
        <div className="rounded-xl bg-white/5 p-2">Fee: {tx.fee}</div>
        <div className="rounded-xl bg-white/5 p-2">Fairness: {tx.fairness}</div>
        <div className="rounded-xl bg-white/5 p-2">Slippage: {tx.slippage}</div>
        <div className="rounded-xl bg-white/5 p-2">MEV: {tx.mevRisk}</div>
      </div>
    </motion.div>
  );
}

export default function SIMD420Website() {
  const [weights, setWeights] = useState({
    fairness: 1.8,
    efficiency: 1.2,
    slippage: 1.1,
    mev: 1.6,
  });

  const [solverMode, setSolverMode] = useState("optimized");

  const baselineOrder = useMemo(() => heuristicOrdering(initialTransactions), []);
  const optimizedOrder = useMemo(() => optimizedOrdering(initialTransactions, weights), [weights]);
  const activeOrder = solverMode === "optimized" ? optimizedOrder : baselineOrder;

  const baselineScore = useMemo(() => scoreOrdering(baselineOrder, weights), [baselineOrder, weights]);
  const optimizedScore = useMemo(() => scoreOrdering(optimizedOrder, weights), [optimizedOrder, weights]);
  const improvement = useMemo(() => optimizedScore - baselineScore, [optimizedScore, baselineScore]);

  const sections = [
    {
      title: "Batch the block",
      text:
        "Instead of sequencing transactions one by one, SIMD-420 batches candidate transactions and evaluates them together as a global optimization problem.",
    },
    {
      title: "Encode protocol goals",
      text:
        "Fairness, efficiency, slippage, MEV resistance, and resource limits are encoded directly into the objective function and hard constraints.",
    },
    {
      title: "Search for a better ordering",
      text:
        "A quantum-assisted or hybrid optimizer explores candidate orderings to maximize the protocol score under validity constraints.",
    },
    {
      title: "Verify deterministically",
      text:
        "The proposed execution plan is checked by a classical verifier. If the solver fails or disagrees, the protocol falls back to a deterministic ordering rule.",
    },
  ];

  const pillars = [
    "Reduce extractable value",
    "Minimize slippage",
    "Improve capital efficiency",
    "Formalize fairness",
    "Keep verification deterministic",
    "Protect liveness with fallback rules",
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-neutral-950 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-[-12rem] top-[-10rem] h-96 w-96 rounded-full bg-fuchsia-600/20 blur-3xl" />
        <div className="absolute right-[-8rem] top-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-violet-700/20 blur-3xl" />
      </div>

      <main className="relative mx-auto max-w-7xl px-6 py-10 md:px-10 lg:px-12">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur md:p-12">
          <div className="mb-5 inline-flex items-center rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-4 py-2 text-sm tracking-wide text-fuchsia-200">
            SIMD-420 · Interactive Protocol Demo
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-6xl md:leading-[1.05]">
                Quantum-Assisted Optimal Transaction Ordering
              </h1>
              <p className="mt-6 max-w-3xl text-base leading-7 text-neutral-300 md:text-lg">
                An interactive concept site showing how block production could shift from fee-priority ordering to a globally optimized execution plan balancing fairness, slippage, MEV resistance, and efficiency.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#demo"
                  className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-neutral-950 transition hover:scale-[1.02]"
                >
                  Launch Demo
                </a>
                <a
                  href="#how-it-works"
                  className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  How It Works
                </a>
              </div>
            </div>

            <div className="grid gap-4">
              <MetricCard label="Baseline score" value={baselineScore.toFixed(1)} sub="Fee-priority heuristic" />
              <MetricCard label="Optimized score" value={optimizedScore.toFixed(1)} sub="Constraint-aware ordering" />
              <MetricCard
                label="Score delta"
                value={`${improvement >= 0 ? "+" : ""}${improvement.toFixed(1)}`}
                sub="Improvement from optimization"
              />
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Fairness", "Defined explicitly in the objective rather than left to emergent validator behavior."],
            ["MEV", "Reduced by optimizing across the whole batch instead of rewarding local ordering advantages."],
            ["Safety", "Any proposed ordering must still pass classical deterministic verification."],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
              <div className="text-sm uppercase tracking-[0.2em] text-neutral-400">{title}</div>
              <p className="mt-3 text-lg leading-7 text-neutral-200">{desc}</p>
            </div>
          ))}
        </section>

        <section id="demo" className="mt-20 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-7">
            <div className="text-sm uppercase tracking-[0.25em] text-cyan-300">Live Simulator</div>
            <h2 className="mt-3 text-3xl font-semibold">Tune the protocol objective</h2>
            <p className="mt-4 max-w-2xl leading-7 text-neutral-300">
              Change the scoring weights below to simulate how a protocol-level optimizer might prioritize fairness,
              efficiency, slippage reduction, and MEV resistance when constructing a block.
            </p>

            <div className="mt-8 space-y-5">
              {[
                ["fairness", "Fairness"],
                ["efficiency", "Efficiency"],
                ["slippage", "Slippage penalty"],
                ["mev", "MEV penalty"],
              ].map(([key, label]) => (
                <div key={key}>
                  <div className="mb-2 flex items-center justify-between text-sm text-neutral-300">
                    <span>{label}</span>
                    <span>{weights[key].toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.1"
                    value={weights[key]}
                    onChange={(e) => setWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="w-full accent-white"
                  />
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => setSolverMode("baseline")}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  solverMode === "baseline"
                    ? "bg-white text-neutral-950"
                    : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                Show baseline ordering
              </button>
              <button
                onClick={() => setSolverMode("optimized")}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  solverMode === "optimized"
                    ? "bg-white text-neutral-950"
                    : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                Show optimized ordering
              </button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm uppercase tracking-[0.25em] text-fuchsia-300">Execution Plan</div>
                <h2 className="mt-3 text-3xl font-semibold">
                  {solverMode === "optimized" ? "Optimized block ordering" : "Baseline fee-priority ordering"}
                </h2>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-neutral-300">
                Block score: {scoreOrdering(activeOrder, weights).toFixed(1)}
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {activeOrder.map((tx, index) => (
                <TxCard key={`${solverMode}-${tx.id}`} tx={tx} index={index} />
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mt-20">
          <div className="mb-8 max-w-2xl">
            <div className="text-sm uppercase tracking-[0.25em] text-fuchsia-300">How it works</div>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">From transaction race to optimization system</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {sections.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 md:p-7"
              >
                <div className="mb-3 text-sm uppercase tracking-[0.2em] text-neutral-500">Step {index + 1}</div>
                <h3 className="text-2xl font-medium">{item.title}</h3>
                <p className="mt-4 leading-7 text-neutral-300">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-20 grid gap-8 lg:grid-cols-[1fr_0.95fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-7">
            <div className="text-sm uppercase tracking-[0.25em] text-cyan-300">Protocol Objectives</div>
            <h2 className="mt-3 text-3xl font-semibold">What the optimizer is trying to maximize</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {pillars.map((pillar) => (
                <div key={pillar} className="rounded-2xl border border-white/10 bg-black/20 p-4 text-neutral-200">
                  {pillar}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-amber-300/20 bg-amber-400/5 p-7">
            <div className="text-sm uppercase tracking-[0.25em] text-amber-200">Research caveat</div>
            <h2 className="mt-3 text-3xl font-semibold">Not a production claim</h2>
            <p className="mt-4 leading-7 text-neutral-300">
              This site demonstrates the idea interactively. It does not claim that quantum optimization is currently
              practical for real-time block construction on a live network. The concept is useful as a research
              direction, mechanism-design experiment, and protocol thought model.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-7 text-neutral-300">
              Safety remains classical: every candidate ordering still needs deterministic verification and a canonical
              fallback path to preserve consensus and liveness.
            </div>
          </div>
        </section>

        <section className="mt-20 rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center md:p-12">
          <div className="text-sm uppercase tracking-[0.25em] text-cyan-300">SIMD-420</div>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">A website that actually demonstrates the idea</h2>
          <p className="mx-auto mt-5 max-w-3xl leading-7 text-neutral-300">
            Instead of just describing the concept, this version lets people see how different ordering policies change
            the block outcome. That makes the proposal easier to understand, pitch, and iterate on.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <a href="#demo" className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-neutral-950">
              Try the simulator
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
