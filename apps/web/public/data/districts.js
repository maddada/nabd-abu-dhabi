// Nabd Abu Dhabi — shared city-intelligence data engine.
// Honest demo data: real district centroids + simulated signals/parcels tied to each district.
// NOTE: parcel geometry is simulated (dots tied to district centroids), not official cadastral polygons.

export const CITY_CENTER = [24.4866, 54.3728];

export const DISTRICTS = [
  {
    id: "al-reem",
    name: "Al Reem Island",
    coords: [24.4983, 54.4012],
    flag: "investment", // high investment opportunity
    snapshot: { population: "96K", growth: "+24%", income: "28K AED", development: "High" },
    signals: { publicNeed: 62, investment: 88, tradeoff: 54, serviceGap: 71, mobility: 64 },
    brief: {
      summary:
        "Al Reem is a fast-densifying waterfront district. Investment activity is strong, but healthcare and community amenity access lag behind population growth.",
      actions: [
        "Improve healthcare access through a new community clinic",
        "Activate underused waterfront with mixed-use development",
        "Enhance walkability and public transport connections",
      ],
    },
    pulse: { demand: "Increasing", amenityGap: "High", residentExp: "Good", mobility: "Moderate" },
    deal: { roi10y: "Moderate–High", yield: "6.4%", risk: "Low", txMomentum: "Strong" },
    parcels: [
      { id: "RM-01", use: "Community clinic", fit: 92, area: "3,200 m²" },
      { id: "RM-04", use: "Mixed-use retail", fit: 78, area: "5,100 m²" },
      { id: "RM-09", use: "Public park", fit: 64, area: "8,400 m²" },
    ],
    tradeoff: {
      a: { label: "Clinic", roi: "Moderate", impact: "Very High", infra: "High", risk: "Low", conf: "High" },
      b: { label: "Mixed-use retail", roi: "High", impact: "High", infra: "Medium", risk: "Medium", conf: "High" },
    },
    recommendation:
      "Prioritize a mixed-use community facility near underserved amenities — it improves resident experience while preserving investment viability.",
  },
  {
    id: "al-maryah",
    name: "Al Maryah Island",
    coords: [24.4990, 54.3895],
    flag: "tradeoff", // high tradeoff complexity
    snapshot: { population: "12K", growth: "+9%", income: "61K AED", development: "Very High" },
    signals: { publicNeed: 38, investment: 82, tradeoff: 86, serviceGap: 34, mobility: 80 },
    brief: {
      summary:
        "Al Maryah is the central business district. Decisions here carry high tradeoff complexity: every parcel competes between premium commercial yield and civic/public value.",
      actions: [
        "Balance commercial density with public realm investment",
        "Protect pedestrian connectivity to the financial core",
        "Reserve ground-floor space for community services",
      ],
    },
    pulse: { demand: "Stable", amenityGap: "Low", residentExp: "Very Good", mobility: "Strong" },
    deal: { roi10y: "High", yield: "5.1%", risk: "Medium", txMomentum: "Stable" },
    parcels: [
      { id: "MY-02", use: "Grade-A office", fit: 90, area: "6,800 m²" },
      { id: "MY-05", use: "Civic plaza", fit: 70, area: "4,200 m²" },
      { id: "MY-08", use: "Cultural venue", fit: 66, area: "5,500 m²" },
    ],
    tradeoff: {
      a: { label: "Grade-A office", roi: "Very High", impact: "Medium", infra: "High", risk: "Medium", conf: "High" },
      b: { label: "Civic + retail mix", roi: "Medium", impact: "High", infra: "High", risk: "Low", conf: "Medium" },
    },
    recommendation:
      "Blend a civic plaza with ground-floor retail beneath commercial towers — captures yield while resolving the public-value tradeoff.",
  },
  {
    id: "al-maqtaa",
    name: "Al Maqtaa / Mushrif",
    coords: [24.4205, 54.4760],
    flag: "public", // high public need
    snapshot: { population: "74K", growth: "+6%", income: "22K AED", development: "Medium" },
    signals: { publicNeed: 89, investment: 41, tradeoff: 48, serviceGap: 84, mobility: 39 },
    brief: {
      summary:
        "Established residential area with the city's highest measured service gap. Public intervention here delivers the strongest resident-experience return.",
      actions: [
        "Add a nursery and primary healthcare within walking distance",
        "Upgrade neighbourhood parks and shaded mobility routes",
        "Improve last-mile public transport coverage",
      ],
    },
    pulse: { demand: "High", amenityGap: "Very High", residentExp: "Needs work", mobility: "Weak" },
    deal: { roi10y: "Moderate", yield: "7.2%", risk: "Low", txMomentum: "Emerging" },
    parcels: [
      { id: "MQ-03", use: "Nursery", fit: 95, area: "2,400 m²" },
      { id: "MQ-06", use: "Primary clinic", fit: 88, area: "3,000 m²" },
      { id: "MQ-11", use: "Community park", fit: 81, area: "9,200 m²" },
    ],
    tradeoff: {
      a: { label: "Nursery + clinic", roi: "Moderate", impact: "Very High", infra: "Medium", risk: "Low", conf: "High" },
      b: { label: "Retail strip", roi: "High", impact: "Low", infra: "Medium", risk: "Medium", conf: "Medium" },
    },
    recommendation:
      "Lead with a nursery + primary clinic cluster — the highest service gap in the city makes resident impact decisive over pure yield.",
  },
];

// Top public-intervention ranking shown in the chat (Act 6 of the storyboard).
export const INTERVENTION_RANKING = [
  { area: "Al Maqtaa / Mushrif", need: "High Need" },
  { area: "Al Reem North", need: "High Need" },
  { area: "Tourist Club Area", need: "Medium Need" },
];

export const REPORT_MODES = [
  { id: "brief", label: "District Decision Brief", icon: "brief", desc: "Executive summary & key actions", accent: "#38bdf8" },
  { id: "pulse", label: "Nabd Community Pulse", icon: "pulse", desc: "Public-good & resident insights", accent: "#c084fc" },
  { id: "deal", label: "Deal Memo Copilot", icon: "deal", desc: "Investment case & opportunity", accent: "#34d399" },
  { id: "site", label: "Public Benefit Site Finder", icon: "site", desc: "Land & facility opportunity", accent: "#fbbf24" },
  { id: "tradeoff", label: "Tradeoff Copilot", icon: "tradeoff", desc: "Compare options & outcomes", accent: "#60a5fa" },
];

export const FLAG_META = {
  investment: { label: "High Investment Opportunity", color: "#38bdf8" },
  public: { label: "High Public Need", color: "#c084fc" },
  tradeoff: { label: "High Tradeoff Complexity", color: "#fbbf24" },
};
