// solvers/furniture-tidy-1-0-1 1.0.0: Furniture tidy-up, clash free. Proposed from BuilderPluss Studio ("ok test it").
function solve(input, geo) {
  return { note: 'probe', rows: [{ keys: Object.keys(input || {}).join(','), sample: JSON.stringify(input).slice(0, 3000) }], findings: [], candidates: [] };
}
