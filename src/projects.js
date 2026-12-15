// Example projects shown in the hero ring and the listings rail.
export const PROJECTS = [
  { name: "TravelBilling", about: "AI billing for travel agencies", shot: "travelbilling.webp", kind: "SaaS" },
  { name: "Jevi", about: "Supplement storefront", shot: "jevi.webp", kind: "E-commerce" },
  { name: "TravelMind", about: "Trips planned by AI agents", shot: "travelmind.webp", kind: "AI" },
  { name: "PeakHealth", about: "Find a care provider", shot: "peakhealth.webp", kind: "Health" },
  { name: "Hyperswitch", about: "Open source payments", shot: "hyperswitch.webp", kind: "Open source" },
  { name: "Codera", about: "Fleet tracking landing page", shot: "codera.webp", kind: "Logistics" },
  { name: "Marketeam", about: "Hire marketing talent", shot: "marketeam.webp", kind: "Marketing" },
  { name: "ChronoTask", about: "Task planner landing page", shot: "chronotask.webp", kind: "Productivity" },
  { name: "Olympus", about: "Trade global markets", shot: "olympus.webp", kind: "Fintech" },
  { name: "Twinkle.ai", about: "Build apps from a prompt", shot: "twinkle-ideas.webp", kind: "AI" },
  { name: "Redacted", about: "Client churn analytics", shot: "redacted.webp", kind: "Analytics" },
  { name: "Twinkle Sales", about: "AI sales agents", shot: "twinkle-sales.webp", kind: "AI" }
];
export const shotUrl = p => `/shots/${p.shot}`;
