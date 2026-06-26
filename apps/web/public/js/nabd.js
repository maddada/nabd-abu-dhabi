// Nabd — the AI copilot reply engine. Deterministic, data-grounded responses
// so the demo is reliable offline. Intent matching over the shared data engine.
import { DISTRICTS, INTERVENTION_RANKING, FLAG_META } from "../data/districts.js";

function fmtRanking() {
  return INTERVENTION_RANKING.map((r, i) => `${i + 1}. ${r.area} — ${r.need}`).join("\n");
}

export function nabdReply(text, district) {
  const q = text.toLowerCase();
  const d = district || DISTRICTS[0];

  if (/public|intervention|underserved|service gap|needed/.test(q)) {
    return {
      title: "Where public intervention is most needed",
      body: `The highest service gap right now is in ${INTERVENTION_RANKING[0].area}. A primary clinic and nursery there would significantly improve resident access.`,
      list: INTERVENTION_RANKING.map((r) => `${r.area} — ${r.need}`),
    };
  }
  if (/invest|deal|yield|roi|return|opportunity case/.test(q)) {
    return {
      title: `Investment case — ${d.name}`,
      body: `${d.name} shows ${d.deal.txMomentum.toLowerCase()} transaction momentum with an indicative yield of ${d.deal.yield} and ${d.deal.risk.toLowerCase()} risk. 10-year ROI reads ${d.deal.roi10y}.`,
      list: [`Yield: ${d.deal.yield}`, `Risk: ${d.deal.risk}`, `Momentum: ${d.deal.txMomentum}`],
    };
  }
  if (/parcel|site|land|prioriti|build where/.test(q)) {
    const top = d.parcels[0];
    return {
      title: `Site Finder — ${d.name}`,
      body: `The strongest parcel is ${top.id} for a ${top.use.toLowerCase()} (fit ${top.fit}/100, ${top.area}). It sits near the district's underserved amenities.`,
      list: d.parcels.map((p) => `${p.id} · ${p.use} — fit ${p.fit}`),
    };
  }
  if (/compare|vs|tradeoff|trade-off|clinic.*retail|retail.*clinic/.test(q)) {
    const t = d.tradeoff;
    return {
      title: `Tradeoff — ${t.a.label} vs ${t.b.label}`,
      body: `${t.a.label}: impact ${t.a.impact}, ROI ${t.a.roi}, risk ${t.a.risk}. ${t.b.label}: impact ${t.b.impact}, ROI ${t.b.roi}, risk ${t.b.risk}.`,
      list: [d.recommendation],
    };
  }
  if (/brief|summary|executive|top 3|action/.test(q)) {
    return {
      title: `District Decision Brief — ${d.name}`,
      body: d.brief.summary,
      list: d.brief.actions,
    };
  }
  // Default: orient the user.
  const flag = FLAG_META[d.flag];
  return {
    title: `About ${d.name}`,
    body: `${d.name} is flagged ${flag.label.toLowerCase()}. Population ${d.snapshot.population}, growth ${d.snapshot.growth}. Ask me for the brief, the investment case, where to build, or a comparison.`,
    list: d.brief.actions.slice(0, 2),
  };
}

export const SUGGESTED = [
  "Where is public intervention most needed?",
  "What is the investment case here?",
  "Which parcel should be prioritized?",
  "Compare a clinic vs mixed-use retail",
  "Give me the executive brief",
];
