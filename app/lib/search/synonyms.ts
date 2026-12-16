/**
 * Kenya pharma brand ↔ generic name dictionary.
 *
 * Kenyan customers overwhelmingly search by brand (Panadol, Brufen, Flagyl…)
 * while pharmacies index by generic name. This module bridges that gap so a
 * search for "Panadol" surfaces paracetamol products and vice versa.
 *
 * Pure data + pure functions: importable from client components and tests.
 */

export interface SynonymGroup {
  /** Canonical generic name, used as the group key and display anchor. */
  readonly generic: string;
  /** Brand names sold in Kenyan pharmacies. */
  readonly brands: readonly string[];
  /** Alternative generic spellings / international nonproprietary aliases. */
  readonly aliases?: readonly string[];
}

export const KENYA_SYNONYM_GROUPS: readonly SynonymGroup[] = [
  // ── Pain & fever ────────────────────────────────────────────────────────
  { generic: "paracetamol", brands: ["panadol", "panadol extra", "crocin", "pamol"], aliases: ["acetaminophen"] },
  { generic: "ibuprofen", brands: ["brufen", "nurofen", "ibumol", "advil"] },
  { generic: "diclofenac", brands: ["voltaren", "cataflam", "dicloflam"] },
  { generic: "aspirin", brands: ["disprin", "aspro clear", "ecosprin", "cardiprin"], aliases: ["acetylsalicylic acid"] },
  { generic: "naproxen", brands: ["synflex", "proxen"] },
  { generic: "mefenamic acid", brands: ["ponstan"] },
  { generic: "tramadol", brands: ["tramal", "tramacet"] },
  { generic: "codeine", brands: ["codeine linctus", "solpadeine"] },

  // ── Antibiotics ─────────────────────────────────────────────────────────
  { generic: "amoxicillin", brands: ["amoxil", "moxypen", "novamox"] },
  { generic: "amoxicillin and clavulanic acid", brands: ["augmentin", "clavam", "moxiclav"], aliases: ["amoxiclav", "co-amoxiclav"] },
  { generic: "azithromycin", brands: ["zithromax", "azithral", "azee"] },
  { generic: "ciprofloxacin", brands: ["cipro", "cifran", "ciplox"] },
  { generic: "cefixime", brands: ["cefix", "suprax", "taxim-o"] },
  { generic: "cefuroxime", brands: ["zinnat", "ceftum"] },
  { generic: "ceftriaxone", brands: ["rocephin", "cef-trix", "cefozone"] },
  { generic: "cephalexin", brands: ["keflex", "ceff", "sporidex"], aliases: ["cefalexin"] },
  { generic: "cefaclor", brands: ["ceclor"] },
  { generic: "clarithromycin", brands: ["klacid", "claribid"] },
  { generic: "erythromycin", brands: ["erythrocin", "erythromycin stearate"] },
  { generic: "doxycycline", brands: ["vibramycin", "doxt", "doxy-100"] },
  { generic: "metronidazole", brands: ["flagyl", "metrogyl", "amebadal"] },
  { generic: "cotrimoxazole", brands: ["bactrim", "septrin", "cotrimoxa"], aliases: ["trimethoprim and sulfamethoxazole", "tmp-smx"] },
  { generic: "nitrofurantoin", brands: ["macrobid", "nitrofur"] },
  { generic: "ciprofloxacin eye drops", brands: ["ciloxan"] },

  // ── Malaria (Kenya-critical) ────────────────────────────────────────────
  { generic: "artemether and lumefantrine", brands: ["coartem", "lumartem"], aliases: ["al", "artemether lumefantrine"] },
  { generic: "dihydroartemisinin and piperaquine", brands: ["duo-cotecxin", "p-alaxin"], aliases: ["dha-ppq"] },
  { generic: "atovaquone and proguanil", brands: ["malarone"], aliases: ["atovaquone proguanil"] },
  { generic: "mefloquine", brands: ["lariam"] },
  { generic: "sulfadoxine and pyrimethamine", brands: ["fansidar"] },
  { generic: "quinine", brands: ["quinine sulphate", "quinine bisulphate"] },
  { generic: "artesunate", brands: ["artesunate injection", "arsucam"] },

  // ── Allergy & respiratory ───────────────────────────────────────────────
  { generic: "cetirizine", brands: ["zyrtec", "cetzine", "avil-ct"] },
  { generic: "levocetirizine", brands: ["xyzal", "levocet", "5-let"] },
  { generic: "loratadine", brands: ["clarityne", "lorat"], aliases: ["claritin"] },
  { generic: "chlorpheniramine", brands: ["piriton"], aliases: ["chlorphenamine"] },
  { generic: "diphenhydramine", brands: ["benadryl"] },
  { generic: "promethazine", brands: ["phenergan"] },
  { generic: "salbutamol", brands: ["ventolin", "salbuvent", "asmavent"], aliases: ["albuterol"] },
  { generic: "budesonide and formoterol", brands: ["symbicort"] },
  { generic: "salmeterol and fluticasone", brands: ["seretide"], aliases: ["advair"] },
  { generic: "fluticasone nasal spray", brands: ["flixonase", "avamys"] },
  { generic: "montelukast", brands: ["singulair", "montair", "montek"] },
  { generic: "ipratropium", brands: ["atrovent"] },
  { generic: "budesonide", brands: ["pulmicort"] },
  { generic: "aminophylline", brands: ["cardophylin"] },

  // ── Stomach & gut ───────────────────────────────────────────────────────
  { generic: "omeprazole", brands: ["losec", "omez", "zoleri"] },
  { generic: "esomeprazole", brands: ["nexium", "esomez"] },
  { generic: "pantoprazole", brands: ["pantocid", "pantaloc"] },
  { generic: "ranitidine", brands: ["zantac"], aliases: ["h2 blocker"] },
  { generic: "antacid", brands: ["maalox", "epigastricin", "gelusil"] },
  { generic: "gaviscon", brands: ["gaviscon advance"], aliases: ["sodium alginate"] },
  { generic: "hyoscine butylbromide", brands: ["buscopan"] },
  { generic: "mebeverine", brands: ["colofac"] },
  { generic: "loperamide", brands: ["imodium", "diatabs"] },
  { generic: "domperidone", brands: ["motilium", "domistal"] },
  { generic: "metoclopramide", brands: ["maxolon", "primperan"] },
  { generic: "ondansetron", brands: ["zofran", "vomino", "ondemet"] },
  { generic: "oral rehydration salts", brands: ["ors", "diolyte", "electrolyte sachets"], aliases: ["oral rehydration solution"] },
  { generic: "lactulose", brands: ["duphalac", "laevolac"] },
  { generic: "bisacodyl", brands: ["dulcolax"] },
  { generic: "senna", brands: ["senokot"] },
  { generic: "macrogol", brands: ["movicol"], aliases: ["polyethylene glycol"] },
  { generic: "mesalazine", brands: ["asacol", "pentasa"] },

  // ── Heart & blood pressure ──────────────────────────────────────────────
  { generic: "amlodipine", brands: ["norvasc", "amlocard", "amlodac"] },
  { generic: "nifedipine", brands: ["adalat", "nifedical"] },
  { generic: "lisinopril", brands: ["zestril", "lisinop"] },
  { generic: "enalapril", brands: ["renitec"] },
  { generic: "ramipril", brands: ["tritace", "ramibez"] },
  { generic: "captopril", brands: ["capoten"] },
  { generic: "losartan", brands: ["cozaar", "losatan"] },
  { generic: "valsartan", brands: ["diovan"] },
  { generic: "candesartan", brands: ["atacand"] },
  { generic: "atenolol", brands: ["tenormin"] },
  { generic: "propranolol", brands: ["inderal"] },
  { generic: "metoprolol", brands: ["betaloc", "metolar"] },
  { generic: "bisoprolol", brands: ["concor"] },
  { generic: "carvedilol", brands: ["dilatrend", "carca"] },
  { generic: "furosemide", brands: ["lasix", "frusemide"] },
  { generic: "spironolactone", brands: ["aldactone"] },
  { generic: "hydrochlorothiazide", brands: ["esidrex"], aliases: ["hctz"] },
  { generic: "isosorbide dinitrate", brands: ["isordil"] },
  { generic: "glyceryl trinitrate", brands: ["nitrolingual", "nitrocontin"], aliases: ["nitroglycerin", "gtn"] },
  { generic: "digoxin", brands: ["lanoxin"] },
  { generic: "amiodarone", brands: ["cordarone"] },
  { generic: "warfarin", brands: ["coumadin", "warf"] },
  { generic: "clopidogrel", brands: ["plavix", "clopid"] },
  { generic: "atorvastatin", brands: ["lipitor", "atorva", "storvas"] },
  { generic: "rosuvastatin", brands: ["crestor", "rosuvas"] },
  { generic: "simvastatin", brands: ["zocor", "simvor"] },

  // ── Diabetes ────────────────────────────────────────────────────────────
  { generic: "metformin", brands: ["glucophage", "metform", "neodipar"] },
  { generic: "glibenclamide", brands: ["daonil", "glimet"], aliases: ["glyburide"] },
  { generic: "gliclazide", brands: ["diamicron", "gliclaz"] },
  { generic: "glimepiride", brands: ["amaryl", "glimepir"] },
  { generic: "sitagliptin", brands: ["januvia", "sitazit"] },
  { generic: "empagliflozin", brands: ["jardiance", "gibcofloz"] },
  { generic: "dapagliflozin", brands: ["farxiga", "forxiga"] },
  { generic: "pioglitazone", brands: ["actos"] },
  { generic: "insulin", brands: ["mixtard", "humulin", "insulatard", "novorapid", "lantus"], aliases: ["insulin aspart", "insulin glargine", "human insulin"] },

  // ── Thyroid & hormones ──────────────────────────────────────────────────
  { generic: "levothyroxine", brands: ["eltroxin", "euthyrox", "thyronorm"], aliases: ["thyroxine"] },
  { generic: "carbimazole", brands: ["neo-mercazole"] },

  // ── Mental health & neurology ───────────────────────────────────────────
  { generic: "fluoxetine", brands: ["prozac", "fluctin", "fluxet"] },
  { generic: "sertraline", brands: ["zoloft", "serlife", "sertima"] },
  { generic: "escitalopram", brands: ["lexapro", "cipralex", "nexito"] },
  { generic: "paroxetine", brands: ["seroxat", "parozone"] },
  { generic: "amitriptyline", brands: ["tryptanol", "amitrip"] },
  { generic: "venlafaxine", brands: ["effexor", "venlax"] },
  { generic: "duloxetine", brands: ["cymbalta"] },
  { generic: "olanzapine", brands: ["zyprexa", "olapin"] },
  { generic: "risperidone", brands: ["risperdal", "risdone"] },
  { generic: "quetiapine", brands: ["seroquel", "quetiap"] },
  { generic: "carbamazepine", brands: ["tegretol", "mazetol"] },
  { generic: "sodium valproate", brands: ["epilim"], aliases: ["valproate", "valproic acid"] },
  { generic: "phenytoin", brands: ["dilantin", "epanutin"] },
  { generic: "levetiracetam", brands: ["keppra", "levipil"] },
  { generic: "lamotrigine", brands: ["lamictal", "lametec"] },
  { generic: "clonazepam", brands: ["rivotril", "clonotril"] },
  { generic: "diazepam", brands: ["valium"] },
  { generic: "alprazolam", brands: ["xanax", "alprax"] },
  { generic: "zopiclone", brands: ["imovane", "zop"] },
  { generic: "zolpidem", brands: ["stilnoct", "ambien"] },
  { generic: "sumatriptan", brands: ["imigran"] },

  // ── Steroids, skin & fungal ─────────────────────────────────────────────
  { generic: "prednisolone", brands: ["deltacortril", "wysolone"] },
  { generic: "methylprednisolone", brands: ["medrol"] },
  { generic: "betamethasone", brands: ["betnovate", "betnelan"] },
  { generic: "hydrocortisone", brands: ["cortisil", "hydrocort"] },
  { generic: "clobetasol", brands: ["dermovate", "derovate"] },
  { generic: "mometasone", brands: ["elocon"] },
  { generic: "fusidic acid", brands: ["fucidin", "foban"] },
  { generic: "mupirocin", brands: ["bactroban"] },
  { generic: "clotrimazole", brands: ["canesten", "clotri"] },
  { generic: "fluconazole", brands: ["diflucan", "forcan", "flucos"] },
  { generic: "ketoconazole", brands: ["nizoral", "ketozol"] },
  { generic: "terbinafine", brands: ["lamisil", "terbicip"] },
  { generic: "itraconazole", brands: ["sporanox", "itrazole"] },
  { generic: "permethrin", brands: ["lyclear", "scabex"] },
  { generic: "benzoyl peroxide", brands: ["benzac", "panoxyl"] },
  { generic: "isotretinoin", brands: ["roaccutane", "isotroin"] },
  { generic: "salicylic acid", brands: ["salicylic", "duofilm"] },
  { generic: "silver sulfadiazine", brands: ["silverex", "silvadene"] },
  { generic: "povidone iodine", brands: ["betadine"] },
  { generic: "chloroxylenol", brands: ["dettol"] },
  { generic: "cetrimide", brands: ["savlon"] },

  // ── Worms & parasitic ───────────────────────────────────────────────────
  { generic: "albendazole", brands: ["zentel", "albenza"] },
  { generic: "mebendazole", brands: ["vermox", "bendix"] },
  { generic: "ivermectin", brands: ["stromectol", "scabo"] },
  { generic: "praziquantel", brands: ["biltricide"] },

  // ── Vitamins, minerals & supplements ────────────────────────────────────
  { generic: "ferrous sulphate", brands: ["feosol", "ferrous"], aliases: ["iron supplement", "iron tablets"] },
  { generic: "folic acid", brands: ["folate", "folic"], aliases: ["vitamin b9"] },
  { generic: "vitamin c", brands: ["redoxon", "ceecon"], aliases: ["ascorbic acid"] },
  { generic: "vitamin d", brands: ["ostovit d", "devit"], aliases: ["cholecalciferol"] },
  { generic: "vitamin b complex", brands: ["becosules", "neurobion"] },
  { generic: "calcium carbonate", brands: ["cal-c-vita", "cac-1000"], aliases: ["calcium supplement"] },
  { generic: "zinc", brands: ["zincovit", "zinc gluconate"], aliases: ["zinc sulphate"] },
  { generic: "multivitamin", brands: ["centrum", "vitabrussels", "theragran"] },

  // ── Prostate, bladder & men's health ────────────────────────────────────
  { generic: "tamsulosin", brands: ["flomax", "vltam"] },
  { generic: "finasteride", brands: ["proscar", "propecia"] },
  { generic: "sildenafil", brands: ["viagra", "manforce"] },

  // ── HIV care (Kenya national programs) ──────────────────────────────────
  { generic: "tenofovir and lamivudine", brands: ["truvada", "tdf-3tc"], aliases: ["tenofovir emtricitabine"] },
  { generic: "dolutegravir", brands: ["tivicay", "dolutegra"] },
  { generic: "dolutegravir based regimen", brands: ["tld", "ascriptega"], aliases: ["tld regimen"] },

  // ── Eye & ear ───────────────────────────────────────────────────────────
  { generic: "artificial tears", brands: ["optive", "refresh", "tears naturale"] },
  { generic: "chloramphenicol eye ointment", brands: ["chloramphenicol"] },
  { generic: "olopatadine", brands: ["opatanol", "patanol"] },
  { generic: "timolol", brands: ["timoptic", "glucomol"] },
  { generic: "latanoprost", brands: ["xalatan", "latoprost"] },

  // ── Misc essentials ──────────────────────────────────────────────────────
  { generic: "glucose", brands: ["glucose d", "dextrose"] },
  { generic: "paraffin", brands: ["white soft paraffin"] },
  { generic: "menthol balm", brands: ["mentholatum", "vicks", "deep heat"] },
  { generic: "oral contraceptive", brands: ["femiplan", "microgynon"], aliases: ["birth control pills", "contraceptive pills"] },
];

function groupTerms(group: SynonymGroup): string[] {
  return [group.generic, ...group.brands, ...(group.aliases ?? [])];
}

function key(term: string): string {
  return term.trim().toLowerCase();
}

/**
 * Words too generic to own a synonym mapping ("acid" spans a dozen groups,
 * "extra" is a form word, …). They never get registered standalone.
 */
const WORD_REGISTRATION_STOP = new Set([
  "extra", "advance", "acid", "salts", "tablets", "table", "injection",
  "ointment", "drops", "spray", "gluconate", "sulphate", "sulfate",
  "regimen", "based", "solution", "stearate", "trihydrate", "supplement",
  "supplements", "sachets", "soft", "white", "pills", "birth", "control",
  "blocker", "balm", "eye", "nasal", "oral", "human",
]);

/**
 * term → every term in its group (including itself), case-normalised.
 * Hyphenated and multi-word terms also register their distinctive parts,
 * so "cotecxin" resolves to duo-cotecxin and "panadol" to panadol extra.
 */
export const SYNONYM_INDEX: ReadonlyMap<string, readonly string[]> = (() => {
  const index = new Map<string, readonly string[]>();
  const register = (term: string, terms: readonly string[]) => {
    const k = key(term);
    if (!k) return;
    const merged = new Set(terms.map(key).filter(Boolean));
    for (const existing of index.get(k) ?? []) merged.add(existing);
    index.set(k, Array.from(merged));
  };
  for (const group of KENYA_SYNONYM_GROUPS) {
    const terms = groupTerms(group);
    for (const term of terms) {
      register(term, terms);
      for (const word of term.split(/[\s-]+/)) {
        const w = word.trim();
        if (w.length >= 5 && !WORD_REGISTRATION_STOP.has(w)) {
          register(w, terms);
        }
      }
    }
  }
  return index;
})();

/** All known searchable synonym terms (for "did you mean" suggestions). */
export const ALL_SYNONYM_TERMS: readonly string[] = (() => {
  const seen = new Set<string>();
  for (const terms of SYNONYM_INDEX.values()) {
    for (const t of terms) seen.add(t);
  }
  return Array.from(seen);
})();

/** Expand one term into its full synonym family. */
export function synonymsForTerm(term: string): readonly string[] {
  return SYNONYM_INDEX.get(key(term)) ?? [];
}

/**
 * Expand a whole user query. Each token is expanded to its synonym family,
 * the original tokens come first, order is preserved, duplicates removed.
 *
 *   "panadol for kids" → ["panadol", "panadol extra", "paracetamol", …, "for", "kids"]
 */
export function expandQuery(query: string): readonly string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (value: string) => {
    const k = key(value);
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(k);
  };
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Original phrase first so literal matches stay top of the ladder…
  for (const token of tokens) push(token);
  const phrase = tokens.join(" ");
  push(phrase);
  // …then synonym expansions.
  for (const token of tokens) {
    for (const synonym of SYNONYM_INDEX.get(token) ?? []) push(synonym);
  }
  for (const synonym of SYNONYM_INDEX.get(phrase) ?? []) push(synonym);
  return out;
}

/**
 * Build a haystack for a medication so one `includes` pass covers both the
 * literal name and its brand/generic family.
 */
export function synonymSearchableText(...parts: (string | null | undefined)[]): string {
  const pieces: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    const lower = part.toLowerCase();
    pieces.push(lower);
    for (const token of lower.split(/\s+/)) {
      for (const synonym of SYNONYM_INDEX.get(token) ?? []) {
        pieces.push(synonym);
      }
    }
    for (const synonym of SYNONYM_INDEX.get(lower) ?? []) {
      pieces.push(synonym);
    }
  }
  return Array.from(new Set(pieces)).join(" ");
}

/**
 * For UI hints: if `term` is a brand name, return its generic, else null.
 *   brandToGeneric("Panadol") → "paracetamol"
 */
export function brandToGeneric(term: string): string | null {
  const k = key(term);
  if (!k) return null;
  for (const group of KENYA_SYNONYM_GROUPS) {
    const isBrand = group.brands.some((b) => key(b) === k);
    if (isBrand) return group.generic;
  }
  return null;
}

/** For UI hints: if `term` is a generic, list its known brands. */
export function genericToBrands(term: string): readonly string[] {
  const k = key(term);
  if (!k) return [];
  for (const group of KENYA_SYNONYM_GROUPS) {
    if (key(group.generic) === k) return group.brands;
    if ((group.aliases ?? []).some((a) => key(a) === k)) return group.brands;
  }
  return [];
}

/** True when the term is recognised by the synonym dictionary. */
export function isKnownSynonymTerm(term: string): boolean {
  return SYNONYM_INDEX.has(key(term));
}

/**
 * Terms for literal (contains) matching — original tokens first, then their
 * brand/generic family, stop-words skipped, capped for query cost.
 * Never returns an empty list for a non-empty query (falls back to the raw
 * query) so a stop-word-only search still filters literally.
 */
export function expandSearchTerms(query: string, max = 12): readonly string[] {
  const q = key(query);
  if (!q) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const term of expandQuery(q)) {
    if (term.length < 3 || WORD_REGISTRATION_STOP.has(term) || seen.has(term)) continue;
    seen.add(term);
    out.push(term);
    if (out.length >= max) break;
  }
  return out.length > 0 ? out : [q];
}
