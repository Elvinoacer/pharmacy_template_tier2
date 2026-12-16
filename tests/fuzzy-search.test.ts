import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  levenshtein,
  typoBudget,
  isTypoOf,
  isSubsequenceOf,
  queryMatchQuality,
  bestMatchQuality,
  byMatchQuality,
  bestSuggestion,
  highlightRange,
  splitHighlight,
} from "../app/lib/search/fuzzy";
import {
  brandToGeneric,
  expandQuery,
  expandSearchTerms,
  genericToBrands,
  isKnownSynonymTerm,
  synonymsForTerm,
  synonymSearchableText,
  SYNONYM_INDEX,
} from "../app/lib/search/synonyms";
import {
  brandInsight,
  didYouMean,
  faqAnchor,
  highlightTitle,
  intentShortcuts,
  rankCatalog,
  scoreCatalogItem,
} from "../app/lib/search/catalog-search";

describe("Levenshtein distance", () => {
  it("returns 0 for identical strings", () => {
    assert.equal(levenshtein("paracetamol", "paracetamol"), 0);
  });

  it("handles single edits", () => {
    assert.equal(levenshtein("amoxicilin", "amoxicillin"), 1); // dropped l
    assert.equal(levenshtein("paracetmol", "paracetamol"), 1); // dropped a
    assert.equal(levenshtein("ibruprofen", "ibuprofen"), 1); // extra r
    assert.equal(levenshtein("panadole", "panadol"), 1); // extra e
  });

  it("computes the real distance for harder typos", () => {
    assert.equal(levenshtein("amoxilin", "amoxicillin"), 3);
  });

  it("early-exits past the ceiling", () => {
    assert.ok(levenshtein("panadol", "ibuprofen", 2) > 2);
    assert.ok(levenshtein("paracetamol", "ibuprofen", 3) > 3);
  });

  it("handles empty operands", () => {
    assert.equal(levenshtein("", "panadol"), 7); // p-a-n-a-d-o-l
    assert.equal(levenshtein("ors", ""), 3);
  });
});

describe("typo budget scales with term length", () => {
  it("tightens for short terms and relaxes for long drug names", () => {
    assert.equal(typoBudget(3), 0);
    assert.equal(typoBudget(5), 1);
    assert.equal(typoBudget(9), 2);
    assert.equal(typoBudget(11), 3);
    assert.equal(typoBudget(16), 3);
  });
});

describe("isTypoOf", () => {
  it("accepts real near-miss typos of drug names", () => {
    assert.ok(isTypoOf("amoxicilin", "amoxicillin"));
    assert.ok(isTypoOf("paracetmol", "paracetamol"));
    assert.ok(isTypoOf("ibruprofen", "ibuprofen"));
    assert.ok(isTypoOf("panadole", "panadol"));
    assert.ok(isTypoOf("asprin", "aspirin"));
  });

  it("accepts a short typo of a long name thanks to the longer-of-two budget", () => {
    // distance 3, but amoxicillin is 11 chars → budget 3
    assert.ok(isTypoOf("amoxilin", "amoxicillin"));
  });

  it("rejects different drugs", () => {
    assert.ok(!isTypoOf("panadol", "ibuprofen"));
    assert.ok(!isTypoOf("paracetamol", "metformin"));
  });

  it("does not call an exact match a typo", () => {
    assert.ok(!isTypoOf("panadol", "panadol"));
  });

  it("ignores case and surrounding spaces", () => {
    assert.ok(isTypoOf("  Panadole ", "PANADOL"));
  });
});

describe("isSubsequenceOf", () => {
  it("matches type-ahead fragments in order", () => {
    assert.ok(isSubsequenceOf("amox", "amoxicillin"));
    assert.ok(isSubsequenceOf("ors", "oral rehydration salts"));
    assert.ok(isSubsequenceOf("zlft", "zoloft"));
  });

  it("rejects out-of-order fragments", () => {
    assert.ok(!isSubsequenceOf("axmo", "amoxicillin"));
    assert.ok(!isSubsequenceOf("drolapan", "panadol"));
  });

  it("rejects longer queries than candidates", () => {
    assert.ok(!isSubsequenceOf("amoxicillins", "amoxicillin"));
  });
});

describe("queryMatchQuality ladder", () => {
  it("ranks exact above everything", () => {
    assert.equal(queryMatchQuality("paracetamol", "paracetamol"), "exact");
    assert.equal(queryMatchQuality("PARACETAMOL", "paracetamol"), "exact");
  });

  it("detects prefixes", () => {
    assert.equal(queryMatchQuality("paracet", "paracetamol 500mg"), "prefix");
    assert.equal(queryMatchQuality("amox", "amoxicillin"), "prefix");
  });

  it("detects contained fragments", () => {
    assert.equal(queryMatchQuality("500", "paracetamol 500mg"), "contains");
    assert.equal(queryMatchQuality("profen", "ibuprofen"), "contains");
  });

  it("detects subsequences", () => {
    assert.equal(queryMatchQuality("pct", "paracetamol"), "subsequence");
  });

  it("detects typos as the safety net", () => {
    // substitution typo — not a subsequence of the target
    assert.equal(queryMatchQuality("amoxicollin", "amoxicillin"), "fuzzy");
    // deletion typo that is still an in-order fragment ranks higher
    assert.equal(queryMatchQuality("amoxilin", "amoxicillin"), "subsequence");
  });

  it("returns none for unrelated terms", () => {
    assert.equal(queryMatchQuality("zinc", "amoxicillin"), "none");
    assert.equal(queryMatchQuality("", "amoxicillin"), "none");
  });

  it("picks the best tier across a haystack", () => {
    assert.equal(bestMatchQuality("panadol", ["paracetamol 500mg", "ibuprofen"]), "none");
    assert.equal(bestMatchQuality("amox", ["panadol", "amoxicillin 250mg"]), "prefix");
    assert.equal(bestMatchQuality("panadol", ["panadol extra"]), "prefix");
  });
});

describe("byMatchQuality ordering", () => {
  const items = [
    "Paracetamol 500mg",
    "Ibuprofen 400mg",
    "Panadol Extra",
    "Amoxicillin 250mg",
  ];

  it("sorts stronger matches first and drops non-matches", () => {
    const ranked = byMatchQuality("panadol", items, (name) => name);
    assert.equal(ranked.length, 1);
    assert.equal(ranked[0].item, "Panadol Extra");
    assert.equal(ranked[0].quality, "prefix");
  });

  it("keeps input order within the same tier (stable)", () => {
    const ranked = byMatchQuality("l", ["Panadol", "Panadol Extra", "Flagyl"], (n) => n);
    // all contain "l"
    assert.deepEqual(
      ranked.map((r) => r.item),
      ["Panadol", "Panadol Extra", "Flagyl"],
    );
  });

  it("prefers prefix over contains across candidates", () => {
    // "pana" prefixes Panadol; Paracetamol is not a fuzzy/subsequence match
    const ranked = byMatchQuality("pana", ["Paracetamol", "Panadol"], (n) => n);
    assert.equal(ranked.length, 1);
    assert.equal(ranked[0].item, "Panadol");
    assert.equal(ranked[0].quality, "prefix");
  });

  it("accepts multi-term haystacks (name + brand + category)", () => {
    const meds = [
      { name: "Paracetamol 500mg", tags: ["painkiller"] },
      { name: "Amoxicillin 250mg", tags: ["antibiotic"] },
    ];
    const ranked = byMatchQuality("anti", meds, (m) => [m.name, ...m.tags]);
    assert.equal(ranked.length, 1);
    assert.equal(ranked[0].item.name, "Amoxicillin 250mg");
  });
});

describe("bestSuggestion (did you mean)", () => {
  const dictionary = ["amoxicillin", "paracetamol", "ibuprofen", "panadol"];

  it("suggests the closest fuzzy match", () => {
    assert.equal(bestSuggestion("amoxilin", dictionary), "amoxicillin");
    assert.equal(bestSuggestion("paracetmol", dictionary), "paracetamol");
  });

  it("suggests prefix matches from dictionaries", () => {
    assert.equal(bestSuggestion("panado", dictionary), "panadol");
  });

  it("returns null when nothing is close", () => {
    assert.equal(bestSuggestion("quantum physics", dictionary), null);
  });

  it("never suggests the exact term itself", () => {
    assert.equal(bestSuggestion("panadol", dictionary), null);
  });
});

describe("highlightRange / splitHighlight", () => {
  it("highlights literal substrings preserving original casing", () => {
    assert.deepEqual(highlightRange("Paracetamol 500mg", "paracetamol"), {
      start: 0,
      end: 11,
    });
    assert.deepEqual(splitHighlight("Amoxicillin 250mg", "amox"), {
      before: "",
      match: "Amox",
      after: "icillin 250mg",
    });
  });

  it("highlights mid-word fragments", () => {
    assert.deepEqual(highlightRange("Ibuprofen 400mg", "profen"), {
      start: 3,
      end: 9,
    });
  });

  it("falls back to subsequence spans", () => {
    assert.deepEqual(highlightRange("Paracetamol", "pct"), { start: 0, end: 7 });
  });

  it("returns null when nothing matches", () => {
    assert.equal(highlightRange("Ibuprofen", "zinc"), null);
    assert.equal(splitHighlight("Ibuprofen", ""), null);
  });
});

describe("Kenya brand ↔ generic dictionary", () => {
  it("maps brands to generics for UI hints", () => {
    assert.equal(brandToGeneric("Panadol"), "paracetamol");
    assert.equal(brandToGeneric("flagyl"), "metronidazole");
    assert.equal(brandToGeneric("ventolin"), "salbutamol");
    assert.equal(brandToGeneric("augmentin"), "amoxicillin and clavulanic acid");
    assert.equal(brandToGeneric("paracetamol"), null);
    assert.equal(brandToGeneric("chapati"), null);
  });

  it("maps generics back to brands", () => {
    assert.ok(genericToBrands("paracetamol").includes("panadol"));
    assert.ok(genericToBrands("metronidazole").includes("flagyl"));
    assert.deepEqual(genericToBrands("nonexistent"), []);
  });

  it("expands single terms into their family", () => {
    const family = synonymsForTerm("panadol");
    assert.ok(family.includes("paracetamol"));
    assert.ok(family.includes("panadol extra"));
    assert.ok(family.includes("acetaminophen"));
    assert.ok(synonymsForTerm("flagyl").includes("metronidazole"));
    assert.ok(synonymsForTerm("coartem").includes("artemether and lumefantrine"));
    assert.deepEqual(synonymsForTerm("chapati"), []);
  });

  it("expands hyphenated brands by their parts", () => {
    assert.ok(synonymsForTerm("cotecxin").includes("duo-cotecxin"));
    assert.ok(isKnownSynonymTerm("albendazole"));
  });

  it("does not let generic filler words own mappings", () => {
    assert.equal(SYNONYM_INDEX.has("extra"), false);
    assert.equal(SYNONYM_INDEX.has("acid"), false);
    assert.equal(SYNONYM_INDEX.has("salts"), false);
  });

  it("recognises known terms case-insensitively", () => {
    assert.ok(isKnownSynonymTerm("Panadol"));
    assert.ok(!isKnownSynonymTerm("roast maize"));
  });

  it("expandQuery keeps originals first, then synonyms, deduped", () => {
    const expanded = expandQuery("panadol for kids");
    assert.equal(expanded[0], "panadol");
    assert.equal(expanded[1], "for");
    assert.equal(expanded[2], "kids");
    assert.ok(expanded.includes("panadol for kids"));
    assert.ok(expanded.includes("paracetamol"));
    // dedupe: panadol appears once
    assert.equal(expanded.filter((t) => t === "panadol").length, 1);
  });

  it("expandQuery bridges brand → generic for phrases", () => {
    assert.ok(expandQuery("flagyl syrup").includes("metronidazole"));
    assert.ok(expandQuery("ventolin inhaler").includes("salbutamol"));
    assert.ok(expandQuery("brufen").includes("ibuprofen"));
    assert.ok(expandQuery("panadol").includes("acetaminophen"));
  });

  it("expandQuery is empty-safe", () => {
    assert.deepEqual(expandQuery("   "), []);
  });

  it("synonymSearchableText injects family terms into the haystack", () => {
    const haystack = synonymSearchableText("Ventolin Inhaler");
    assert.ok(haystack.includes("ventolin inhaler"));
    assert.ok(haystack.includes("salbutamol"));
    assert.ok(haystack.includes("albuterol"));
    assert.ok(haystack.includes("asmavent"));
  });

  it("synonymSearchableText handles null parts and dedupes", () => {
    const haystack = synonymSearchableText("Panadol", null, "PANADOL");
    assert.ok(haystack.includes("panadol"));
    assert.ok(haystack.includes("paracetamol"));
    // piece-level dedupe: standalone "panadol" appears once; the second
    // token comes from the multi-word brand "panadol extra"
    const pieces = haystack.split(" ");
    assert.equal(pieces.filter((p) => p === "panadol").length, 2);
    assert.equal(pieces.filter((p) => p === "paracetamol").length, 1);
  });
});

describe("catalog search glue (brand↔generic ranking)", () => {
  const rows = [
    { name: "Paracetamol 500mg", description: "Pain and fever relief", category: "pain" },
    { name: "Amoxicillin 250mg", description: "Antibiotic", category: "antibiotics" },
    { name: "Ibuprofen 400mg", description: "Anti-inflammatory", category: "pain" },
  ];

  it("scores brand queries against generic-titled rows", () => {
    // "Panadol" should find Paracetamol — the dictionary bridge
    const match = scoreCatalogItem("Panadol", {
      title: "Paracetamol 500mg",
      meta: "pain",
      body: "Pain and fever relief",
    });
    assert.ok(match);
    assert.equal(match.quality, "prefix");
  });

  it("ranks catalogue rows: exact beats typo across rows", () => {
    const ranked = rankCatalog("paracetmol", rows, (r) => ({
      title: r.name,
      meta: r.category,
      body: r.description,
    }));
    assert.equal(ranked.length, 1);
    assert.equal(ranked[0].item.name, "Paracetamol 500mg");
  });

  it("falls back to literal prose matching only", () => {
    const match = scoreCatalogItem("anti-inflammatory", {
      title: "Ibuprofen 400mg",
      body: "Anti-inflammatory painkiller tablets",
    });
    assert.ok(match);
    assert.equal(match.quality, "contains");
    assert.equal(match.titleTerm, null);
  });

  it("returns null for unrelated queries", () => {
    assert.equal(
      scoreCatalogItem("quantum physics", { title: "Paracetamol 500mg" }),
      null,
    );
  });

  it("didYouMean prefers catalogue titles, then dictionary", () => {
    assert.equal(didYouMean("paracetmol", ["Paracetamol 500mg", "Ibuprofen 400mg"]), "Paracetamol 500mg");
    // not in catalogue → dictionary answers
    assert.equal(didYouMean("panado", []), "panadol");
    assert.equal(didYouMean("zzzzqqqq", []), null);
  });

  it("brandInsight explains brand → generic", () => {
    const insight = brandInsight("Panadol");
    assert.ok(insight);
    assert.equal(insight.generic, "paracetamol");
    assert.equal(brandInsight("chapati"), null);
  });

  it("intentShortcuts maps queries to jump actions", () => {
    const refill = intentShortcuts("refill my medicine");
    assert.equal(refill[0].href, "/refill");
    const both = intentShortcuts("prescription upload for delivery");
    assert.equal(both.length, 2);
    assert.deepEqual(intentShortcuts(""), []);
  });

  it("faqAnchor is stable and slug-like", () => {
    assert.equal(
      faqAnchor("What are your opening hours?"),
      "faq-what-are-your-opening-hours",
    );
    assert.equal(faqAnchor("???"), "faq-item");
  });

  it("highlightTitle uses synonym family for highlighting", () => {
    assert.deepEqual(highlightTitle("Paracetamol 500mg", "panadol"), {
      before: "",
      match: "Paracetamol",
      after: " 500mg",
    });
    assert.equal(highlightTitle("Ibuprofen", "zinc"), null);
  });

  it("expandSearchTerms filters stop-words and never returns empty for a query", () => {
    const terms = expandSearchTerms("panadol extra strength");
    assert.ok(terms.includes("panadol"));
    assert.ok(terms.includes("paracetamol"));
    assert.ok(!terms.includes("extra"));
    // stop-word-only query falls back to the literal phrase
    assert.deepEqual(expandSearchTerms("eye drops"), ["eye drops"]);
    assert.deepEqual(expandSearchTerms("   "), []);
  });
});
