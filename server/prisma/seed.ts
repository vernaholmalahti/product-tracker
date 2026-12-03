// Seed data from docs/CONTENT_GUIDELINES.md. Run: npx prisma db seed
// Safe to run many times: it updates what exists and only adds missing events.
// StatusEvents are never deleted (DATA_MODEL.md), so this script never deletes either.
import { prisma } from "../src/data/client";
import type {
  Category,
  DatePrecision,
  IngredientType,
  Region,
  SourceType,
  SourceWatchKind,
  Stage,
} from "../src/generated/prisma/client";

// ─── Data ───────────────────────────────────────────────────────────────────

const markets: { code: string; name: string; region: Region }[] = [
  { code: "EU", name: "European Union", region: "EUROPE" },
  { code: "US", name: "United States", region: "AMERICAS" },
  { code: "UK", name: "United Kingdom", region: "EUROPE" },
  { code: "SG", name: "Singapore", region: "ASIA" },
];

type SeedEvent = {
  stage: Stage;
  date: string; // YYYY-MM-DD (for MONTH precision: the 1st of the month)
  precision: DatePrecision;
  title: string;
  summary: string;
  sourceUrl: string;
  sourceType: SourceType;
};

type SeedMarketStatus = {
  marketCode: string;
  currentStage: Stage;
  expectedNext?: string;
  events: SeedEvent[];
};

type SeedProduct = {
  slug: string;
  name: string;
  category: Category;
  ingredientType: IngredientType; // product group: what it IS, never what it does
  company: string | null;
  shortDescription: string;
  searchKeywords: string[];
  markets: SeedMarketStatus[];
};

// Official pages, built from their numbers (fewer long URLs to mistype).
// FDA's GRAS notice inventory record, e.g. GRN 625:
const fdaGrasNotice = (grn: number) =>
  `https://www.hfpappexternal.fda.gov/scripts/fdcc/index.cfm?set=GRASNotices&id=${grn}`;
// The FSA's list of novel foods authorised in Great Britain, e.g. NOVEL-119:
const fsaAuthorisedNovelFood = (number: number) =>
  `https://data.food.gov.uk/regulated-products/novel_authorisations/novel-${number}`;
// Summary for GB entries that were EU authorisations kept after Brexit (FSA "status change date" 31 Dec 2020).
const KEPT_AFTER_BREXIT =
  "The EU authorisation applied in Great Britain before Brexit and was kept afterwards. It is on Great Britain's own list of authorised novel foods.";

const products: SeedProduct[] = [
  {
    slug: "solein",
    name: "Solein",
    category: "NOVEL_FOOD",
    ingredientType: "MICROBIAL_PROTEIN",
    company: "Solar Foods",
    shortDescription:
      "Protein powder made from microbes grown using CO₂ and hydrogen (gas fermentation).",
    searchKeywords: ["Solein", "Solar Foods", "Xanthobacter", "air protein"],
    markets: [
      {
        marketCode: "SG",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2022-09-01",
            precision: "MONTH",
            title: "Singapore Food Agency approves Solein",
            summary:
              "Singapore was the first country to approve Solein as a novel food, allowing food products containing it to be sold there.",
            sourceUrl: "https://solarfoods.com/solar-foods-receives-novel-food-reg",
            sourceType: "COMPANY",
          },
        ],
      },
      {
        marketCode: "US",
        currentStage: "APPLICATION_SUBMITTED",
        expectedNext: "Company estimate: FDA \"no questions\" letter by the end of 2026",
        events: [
          {
            // Self-affirmed GRAS (Sep 2024) is not a stage – CONTENT_GUIDELINES.md, decision 20 Nov 2026.
            stage: "APPLICATION_SUBMITTED",
            date: "2025-09-16",
            precision: "DAY",
            title: "Solar Foods files GRAS notice with the FDA",
            summary:
              "Solar Foods asked the FDA to review its conclusion that Solein is generally recognised as safe (GRAS). Since September 2024 Solein has had self-affirmed GRAS status – the company's own expert conclusion, not an FDA decision – which allows it to be sold in the US.",
            sourceUrl:
              "https://solarfoods.com/solar-foods-has-submitted-a-gras-notification-on-solein-in-the-united-states-to-obtain-a-no-questions-letter-from-the-fda/",
            sourceType: "COMPANY",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "POSITIVE_SAFETY_OPINION",
        expectedNext: "Company estimate: authorisation June–August 2027",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2021-10-29",
            precision: "DAY",
            title: "Novel food application submitted",
            summary:
              "Solar Foods submitted a novel food application for Solein to the European Commission.",
            sourceUrl:
              "https://solarfoods.com/solein-submitted-to-the-european-commission-for-novel-food-approval/",
            sourceType: "COMPANY",
          },
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2026-08-31",
            precision: "DAY",
            title: "EFSA adopts positive safety opinion",
            summary:
              "EFSA's expert panel concluded Solein is safe under the proposed conditions of use (announced 9 Nov 2026). This is not yet permission to sell: the European Commission and EU countries still have to vote.",
            sourceUrl: "https://www.foodingredientsfirst.com/news/solar-foods-efsa-solein-fazer.html",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  },
  {
    slug: "nmn",
    name: "NMN (nicotinamide mononucleotide)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "NAD_PRECURSOR",
    company: null, // several manufacturers
    shortDescription:
      "A compound related to vitamin B3 that is sold as a supplement ingredient in some markets. Its legal status differs between countries.",
    searchKeywords: ["NMN", "nicotinamide mononucleotide", "β-NMN", "beta-NMN"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED", // shown as "Allowed in supplements" (CONTENT_GUIDELINES.md)
        events: [
          {
            stage: "AUTHORISED",
            date: "2025-12-02",
            precision: "DAY",
            title: "FDA confirms NMN may be used in dietary supplements",
            summary:
              "FDA reversed its 2022 position that NMN was excluded from dietary supplements, and confirmed this in letters to ingredient companies. Each company must still notify FDA before selling NMN as a new dietary ingredient.",
            sourceUrl:
              "https://www.nutraingredients.com/Article/2025/12/09/fda-reinstates-ndi-status-of-nmn-with-new-letters-to-ingredient-players/",
            sourceType: "NEWS",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "POSITIVE_SAFETY_OPINION",
        expectedNext: "European Commission decision pending – no date announced",
        events: [
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2026-03-04",
            precision: "DAY",
            title: "EFSA adopts positive safety opinion on one company's NMN",
            summary:
              "EFSA's opinion covers EffePharm's β-NMN only, not NMN in general (published May 2026). NMN is not yet authorised in the EU and cannot legally be sold as food or a food supplement until the European Commission adopts an implementing act.",
            sourceUrl:
              "https://effepharm.com/nmn-novel-food-updates-uthever-nmn-moves-closer-to-eu-market-compliance/",
            sourceType: "COMPANY",
          },
        ],
      },
    ],
  },

  // ─── Phase 7b batch a) – researched 3 Dec 2026 (CONTENT_GUIDELINES.md → Phase 7b batch a) ───
  {
    slug: "akkermansia",
    name: "Pasteurised Akkermansia muciniphila",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "BACTERIAL_INGREDIENT",
    company: "The Akkermansia Company",
    shortDescription:
      "A gut bacterium grown in fermenters, then pasteurised (inactivated) and freeze-dried, for use in food supplements.",
    searchKeywords: ["Akkermansia muciniphila", "pasteurised Akkermansia", "pasteurized Akkermansia", "A-Mansia"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2019-10-01",
            precision: "MONTH",
            title: "Novel food application submitted",
            summary: "A-Mansia Biotech (now The Akkermansia Company) applied to authorise pasteurised Akkermansia muciniphila as a novel food.",
            sourceUrl: "https://www.efsa.europa.eu/en/efsajournal/pub/6780",
            sourceType: "OFFICIAL",
          },
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2021-07-07",
            precision: "DAY",
            title: "EFSA adopts positive safety opinion",
            summary:
              "EFSA concluded it is safe under the proposed conditions of use in food supplements for adults, not including pregnant or breastfeeding women.",
            sourceUrl: "https://www.efsa.europa.eu/en/efsajournal/pub/6780",
            sourceType: "OFFICIAL",
          },
          {
            stage: "AUTHORISED",
            date: "2022-02-08",
            precision: "DAY",
            title: "Added to the EU list of authorised novel foods",
            summary:
              "Commission Implementing Regulation (EU) 2022/168 authorised it for food supplements. In February 2026 (Regulation 2026/391) the use was extended to ages 12–17.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2022/168/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "POSITIVE_SAFETY_OPINION",
        expectedNext: "FSA recommendation to ministers (risk management) – no date announced",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2022-02-01",
            precision: "MONTH",
            title: "Application to the Food Standards Agency",
            summary: "The Akkermansia Company applied for authorisation in Great Britain (application RP1468).",
            sourceUrl:
              "https://science.food.gov.uk/article/125531-safety-assessment-on-pasteurised-akkermansia-muciniphila-used-as-a-food-supplement-rp1468",
            sourceType: "OFFICIAL",
          },
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2024-12-05",
            precision: "DAY",
            title: "FSA and FSS safety assessment published",
            summary:
              "The Food Standards Agency and Food Standards Scotland concluded it is safe under the proposed conditions of use. This is not yet permission to sell: ministers still have to authorise it.",
            sourceUrl:
              "https://science.food.gov.uk/article/125531-safety-assessment-on-pasteurised-akkermansia-muciniphila-used-as-a-food-supplement-rp1468",
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "nicotinamide-riboside",
    name: "NR (nicotinamide riboside chloride)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "NAD_PRECURSOR",
    company: "ChromaDex",
    shortDescription: "A form of vitamin B3 sold as a supplement ingredient, for example under the name Niagen.",
    searchKeywords: ["nicotinamide riboside", "nicotinamide riboside chloride", "NR chloride", "Niagen"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED", // shown as "Allowed in supplements"
        events: [
          {
            stage: "AUTHORISED",
            date: "2016-08-03",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary:
              "FDA had no questions about ChromaDex's conclusion that NR is generally recognised as safe (GRAS notice 635) as a source of vitamin B3 in foods such as drinks and bars.",
            sourceUrl: "https://www.fda.gov/food/gras-notice-inventory/agency-response-letter-gras-notice-no-grn-000635",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2019-07-04",
            precision: "DAY",
            title: "EFSA adopts positive safety opinion",
            summary:
              "EFSA concluded it is safe under the proposed conditions of use in food supplements for adults, not including pregnant or breastfeeding women.",
            sourceUrl: "https://www.efsa.europa.eu/en/efsajournal/pub/5775",
            sourceType: "OFFICIAL",
          },
          {
            stage: "AUTHORISED",
            date: "2020-01-10",
            precision: "DAY",
            title: "Added to the EU list of authorised novel foods",
            summary:
              "Commission Implementing Regulation (EU) 2020/16 authorised it for food supplements for adults. For the first five years only the applicant, ChromaDex, could sell it.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2020/16/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2020-01-10",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary:
              "The EU authorisation applied in Great Britain during the Brexit transition and was kept afterwards. Since April 2025 it is on Great Britain's own list of authorised novel foods (NOVEL-96).",
            sourceUrl: "https://data.food.gov.uk/regulated-products/novel_authorisations/novel-96",
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "urolithin-a",
    name: "Urolithin A",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "POLYPHENOL_METABOLITE",
    company: "Amazentis (Timeline)",
    shortDescription:
      "A compound that gut bacteria make from ellagitannins, found for example in pomegranates. The ingredient is made by chemical synthesis and sold as Mitopure.",
    searchKeywords: ["urolithin A", "Mitopure", "Amazentis", "Timeline urolithin"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED", // shown as "Allowed in supplements"
        events: [
          {
            stage: "AUTHORISED",
            date: "2018-12-20",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary:
              "FDA had no questions about Amazentis's conclusion that urolithin A is generally recognised as safe (GRAS notice 791) for use in foods such as protein shakes, bars and yoghurts.",
            sourceUrl: "https://www.hfpappexternal.fda.gov/scripts/fdcc/index.cfm?set=GRASNotices&id=791",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "APPLICATION_SUBMITTED",
        expectedNext:
          "Trade press reports a positive EFSA opinion (Feb 2026); not yet published in the EFSA Journal",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2018-08-01",
            precision: "MONTH",
            title: "Novel food application submitted",
            summary: "Amazentis applied to authorise urolithin A as a novel food in the EU (application 2018/0538).",
            sourceUrl:
              "https://food.ec.europa.eu/document/download/8f10d273-65cb-4450-85cb-4bf389d8670c_en?filename=novel-food_sum_ongoing-app_2018-0538.pdf",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "UNDER_ASSESSMENT",
        expectedNext: "The applicant has been asked for more data – no date announced",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2022-10-01",
            precision: "MONTH",
            title: "Application to the Food Standards Agency",
            summary: "Amazentis applied for authorisation in Great Britain (application RP1777).",
            sourceUrl: "https://acnfp.food.gov.uk/UrolithinADiscussionPaper",
            sourceType: "OFFICIAL",
          },
          {
            stage: "UNDER_ASSESSMENT",
            date: "2025-09-24",
            precision: "DAY",
            title: "Expert committee asks for more data",
            summary:
              "The UK's Advisory Committee on Novel Foods and Processes discussed the application and asked the applicant for more data before it can finish the safety assessment.",
            sourceUrl: "https://acnfp.food.gov.uk/Minutesofthe173rdMeetingheldonthe24thand25thSeptember2025",
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },

  // ─── Supplement ingredients, added 3 Dec 2026 (sources checked that day) ───
  {
    slug: "s-acetyl-glutathione",
    name: "S-acetyl glutathione",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: "Gnosis by Lesaffre (Emothion)",
    shortDescription: "A chemically modified form of glutathione, a compound made of three amino acids, for use in food supplements.",
    searchKeywords: ["S-acetyl glutathione", "S-acetyl-L-glutathione", "SAG", "Emothion"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "POSITIVE_SAFETY_OPINION",
        expectedNext: "European Commission decision pending – no date announced",
        events: [
          {
            stage: "POSITIVE_SAFETY_OPINION",
            date: "2026-09-01",
            precision: "MONTH",
            title: "EFSA publishes positive safety opinion",
            summary:
              "EFSA concluded it is safe under the proposed conditions of use in food supplements for adults. It is not yet authorised: the European Commission still has to decide.",
            sourceUrl:
              "https://www.nutraingredients.com/Article/2026/09/11/gnosis-novel-form-of-glutathione-gets-green-light-from-efsa/",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  },
  {
    slug: "spermidine",
    name: "Spermidine (wheat germ extract)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: null,
    shortDescription: "An extract of wheat germ that is rich in spermidine, a compound found in many foods.",
    searchKeywords: ["spermidine", "spermidine-rich wheat germ extract", "spermidineLIFE"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2017-12-20",
            precision: "DAY",
            title: "On the EU list of authorised novel foods",
            summary:
              "Spermidine-rich wheat germ extract is on the Union list of authorised novel foods, set up by Commission Implementing Regulation (EU) 2017/2470.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2017/2470/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2017-12-20",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-130)`,
            sourceUrl: fsaAuthorisedNovelFood(130),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "l-ergothioneine",
    name: "L-ergothioneine",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: "Tetrahedron (Ergoneine)",
    shortDescription: "An amino acid derivative found in mushrooms and other foods. This form is made by chemical synthesis.",
    searchKeywords: ["L-ergothioneine", "ergothioneine", "Ergoneine", "Tetrahedron"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2017-07-13",
            precision: "DAY",
            title: "Authorised as a novel food in the EU",
            summary:
              "Commission Implementing Decision (EU) 2017/1281 authorised Tetrahedron's L-ergothioneine for food supplements. Regulation (EU) 2018/462 later added more food categories.",
            sourceUrl: "https://eur-lex.europa.eu/eli/dec_impl/2017/1281/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2017-07-13",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-78)`,
            sourceUrl: fsaAuthorisedNovelFood(78),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "pqq",
    name: "PQQ (pyrroloquinoline quinone disodium salt)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: null, // several manufacturers
    shortDescription: "A compound found in small amounts in foods such as kiwi fruit and soybeans. The ingredient is made by fermentation.",
    searchKeywords: ["PQQ", "pyrroloquinoline quinone", "pyrroloquinoline quinone disodium salt", "BioPQQ"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED", // shown as "Allowed in supplements"
        events: [
          {
            stage: "AUTHORISED",
            date: "2016-08-18",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary:
              "FDA had no questions about Nascent Health Sciences' GRAS notice 625 for PQQ disodium salt. Several other companies have received the same answer since.",
            sourceUrl: fdaGrasNotice(625),
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2018-08-10",
            precision: "DAY",
            title: "Authorised as a novel food in the EU",
            summary: "Commission Implementing Regulation (EU) 2018/1122 authorised it for food supplements, not for pregnant or breastfeeding women.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2018/1122/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2018-08-10",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-119)`,
            sourceUrl: fsaAuthorisedNovelFood(119),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "1-mna",
    name: "1-MNA (1-methylnicotinamide chloride)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: "Pharmena",
    shortDescription: "A compound the body makes from vitamin B3 (nicotinamide). The ingredient is made by chemical synthesis.",
    searchKeywords: ["1-MNA", "1-methylnicotinamide", "1-methylnicotinamide chloride", "Pharmena"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2018-08-10",
            precision: "DAY",
            title: "Authorised as a novel food in the EU",
            summary: "Commission Implementing Regulation (EU) 2018/1123 authorised Pharmena's 1-MNA for food supplements for adults.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2018/1123/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2018-08-10",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-3)`,
            sourceUrl: fsaAuthorisedNovelFood(3),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    // No market rows yet: the EU novel food catalogue lists fisetin as "not yet authorised",
    // but whether an application exists couldn't be verified (decision 3 Dec 2026: no guessing).
    slug: "fisetin",
    name: "Fisetin",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OTHER",
    company: null,
    shortDescription: "A plant compound (flavonoid) found in strawberries, apples and other fruit.",
    searchKeywords: ["fisetin", "fisetin novel food"],
    markets: [],
  },
  {
    slug: "2-fucosyllactose",
    name: "2′-fucosyllactose (2′-FL)",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "OLIGOSACCHARIDE",
    company: null, // several manufacturers
    shortDescription:
      "A sugar found in human breast milk (a human milk oligosaccharide, HMO). The ingredient is made by fermentation or chemical synthesis.",
    searchKeywords: ["2'-fucosyllactose", "2′-FL", "2'-FL", "human milk oligosaccharide", "HMO"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED", // shown as "Allowed in supplements"
        events: [
          {
            stage: "AUTHORISED",
            date: "2015-09-16",
            precision: "DAY",
            title: "FDA has no questions about the first GRAS notice",
            summary:
              "FDA had no questions about Glycom's GRAS notice 546, the first of more than 20 notices for 2′-FL from different companies.",
            sourceUrl: fdaGrasNotice(546),
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2016-03-11",
            precision: "DAY",
            title: "Authorised as a novel food ingredient in the EU",
            summary:
              "Commission Implementing Decision (EU) 2016/376 authorised it, including in food supplements for the general population (not for infants).",
            sourceUrl: "https://eur-lex.europa.eu/eli/dec_impl/2016/376/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2016-03-11",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-4)`,
            sourceUrl: fsaAuthorisedNovelFood(4),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "vitamin-d2-mushroom-powder",
    name: "Vitamin D2 mushroom powder",
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "VITAMIN_SOURCE",
    company: null, // several manufacturers
    shortDescription: "Powder from mushrooms that were exposed to UV light, which raises their vitamin D2 content.",
    searchKeywords: ["vitamin D2 mushroom powder", "UV-treated mushroom powder", "mushroom vitamin D2"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2020-08-06",
            precision: "DAY",
            title: "Authorised as a novel food in the EU",
            summary:
              "Commission Implementing Regulation (EU) 2020/1163 authorised it. Later regulations added versions from other applicants.",
            sourceUrl: "https://eur-lex.europa.eu/eli/reg_impl/2020/1163/oj",
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2020-08-06",
            precision: "DAY",
            title: "Authorised in Great Britain",
            summary: `${KEPT_AFTER_BREXIT} (NOVEL-145; another applicant's version was authorised in GB in May 2023, NOVEL-161)`,
            sourceUrl: fsaAuthorisedNovelFood(145),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },

  // ─── Novel foods: proteins made by fermentation, added 3 Dec 2026 ───
  {
    // EU: application 2021/1350 exists, but its date couldn't be verified → no EU row yet.
    slug: "fy-protein",
    name: "Fy protein",
    category: "NOVEL_FOOD",
    ingredientType: "MICROBIAL_PROTEIN",
    company: "Nature's Fynd",
    shortDescription: "Protein-rich fungus (Fusarium strain flavolapis) grown by fermentation, used in foods such as plant-based patties.",
    searchKeywords: ["Fy protein", "Nature's Fynd", "Fusarium flavolapis", "Fynder Group"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2021-03-26",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary: "FDA had no questions about Nature's Fynd's conclusion that its fungal protein is generally recognised as safe (GRAS notice 904).",
            sourceUrl: fdaGrasNotice(904),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "bioalbumen",
    name: "Bioalbumen (animal-free egg protein)",
    category: "NOVEL_FOOD",
    ingredientType: "PRECISION_FERMENTATION",
    company: "Onego Bio (Finland)",
    shortDescription: "Ovalbumin, the main egg white protein, made by a fungus (Trichoderma reesei) through fermentation instead of by hens.",
    searchKeywords: ["Bioalbumen", "Onego Bio", "animal-free egg protein", "precision fermentation ovalbumin"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2025-09-16",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary: "FDA had no questions about Onego Bio's conclusion that its ovalbumin is generally recognised as safe (GRAS notice 1249).",
            sourceUrl: fdaGrasNotice(1249),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    slug: "vivici-beta-lactoglobulin",
    name: "Animal-free whey protein (Vivici)",
    category: "NOVEL_FOOD",
    ingredientType: "PRECISION_FERMENTATION",
    company: "Vivici",
    shortDescription: "Beta-lactoglobulin, the main whey protein in milk, made by a yeast through fermentation instead of by cows.",
    searchKeywords: ["Vivici", "beta-lactoglobulin", "animal-free whey", "precision fermentation whey"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2025-02-28",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary: "FDA had no questions about Vivici's conclusion that its beta-lactoglobulin is generally recognised as safe (GRAS notice 1200).",
            sourceUrl: fdaGrasNotice(1200),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },
  {
    // UK: an application from April 2022 is mentioned in search results, but the ACNFP page is gone → no UK row yet.
    slug: "perfect-day-beta-lactoglobulin",
    name: "Animal-free whey protein (Perfect Day)",
    category: "NOVEL_FOOD",
    ingredientType: "PRECISION_FERMENTATION",
    company: "Perfect Day",
    shortDescription: "Beta-lactoglobulin, the main whey protein in milk, made by a fungus (Trichoderma reesei) through fermentation instead of by cows.",
    searchKeywords: ["Perfect Day", "beta-lactoglobulin", "animal-free whey", "non-animal whey protein"],
    markets: [
      {
        marketCode: "US",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2020-03-25",
            precision: "DAY",
            title: "FDA has no questions about the GRAS notice",
            summary: "FDA had no questions about Perfect Day's conclusion that its beta-lactoglobulin is generally recognised as safe (GRAS notice 863).",
            sourceUrl: fdaGrasNotice(863),
            sourceType: "OFFICIAL",
          },
        ],
      },
    ],
  },

  // ─── Novel foods: cultivated meat, one entry per company, added 3 Dec 2026 ───
  {
    slug: "mosa-meat",
    name: "Mosa Meat cultivated beef fat",
    category: "NOVEL_FOOD",
    ingredientType: "CULTIVATED_MEAT",
    company: "Mosa Meat",
    shortDescription: "Beef fat grown from cow cells in a bioreactor, meant to be mixed with plant-based ingredients.",
    searchKeywords: ["Mosa Meat", "cultivated beef fat", "cultivated fat", "cultivated meat"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "APPLICATION_SUBMITTED",
        expectedNext: "EFSA safety assessment – no date announced",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2025-01-22",
            precision: "DAY",
            title: "Novel food application submitted",
            summary: "Mosa Meat submitted its first EU novel food application, for cultivated beef fat, to the European Commission.",
            sourceUrl: "https://www.foodnavigator.com/Article/2025/01/22/mosa-meat-submits-application-to-eu/",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  },
  {
    slug: "gourmey",
    name: "Gourmey cultivated duck (foie gras)",
    category: "NOVEL_FOOD",
    ingredientType: "CULTIVATED_MEAT",
    company: "Gourmey (Parima)",
    shortDescription:
      "Duck meat grown from duck cells, made into a foie gras style product. Gourmey became Parima after buying Vital Meat in 2025.",
    searchKeywords: ["Gourmey", "Parima", "cultivated foie gras", "cultivated duck"],
    markets: [
      {
        marketCode: "EU",
        currentStage: "APPLICATION_SUBMITTED",
        expectedNext: "EFSA safety assessment – no date announced",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2024-07-26",
            precision: "DAY",
            title: "First cultivated meat application in the EU",
            summary: "Gourmey applied for EU authorisation of its cultivated duck – the first cultivated meat application in the EU.",
            sourceUrl: "https://www.greenqueen.com.hk/gourmey-lab-grown-meat-cultivated-foie-gras-eu-regulatory-approval/",
            sourceType: "NEWS",
          },
        ],
      },
      {
        marketCode: "UK",
        currentStage: "APPLICATION_SUBMITTED",
        events: [
          {
            stage: "APPLICATION_SUBMITTED",
            date: "2024-07-26",
            precision: "DAY",
            title: "Application to the Food Standards Agency",
            summary:
              "The application was submitted on the same day as in the EU. The FSA formally accepted it and chose Gourmey for its sandbox for cell-cultivated products.",
            sourceUrl:
              "https://european-biotechnology.com/latest-news/uk-food-standards-agency-accepts-gourmeys-application-for-cultivated-foie-gras/",
            sourceType: "NEWS",
          },
        ],
      },
      {
        marketCode: "SG",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2026-04-15",
            precision: "DAY",
            title: "Approved in Singapore",
            summary: "Parima (formerly Gourmey) announced that the Singapore Food Agency approved its cultivated duck product.",
            sourceUrl: "https://www.foodnavigator.com/Article/2026/04/15/parima-gets-regulatory-approval-for-cultivated-foie-gras/",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  },
  {
    slug: "aleph-farms",
    name: "Aleph Farms cultivated beef",
    category: "NOVEL_FOOD",
    ingredientType: "CULTIVATED_MEAT",
    company: "Aleph Farms",
    shortDescription:
      "Thin-cut beef steak grown from cow cells. First approved in Israel in January 2024, which is not one of Ripe's markets.",
    searchKeywords: ["Aleph Farms", "cultivated beef", "Aleph Cuts", "cultivated meat"],
    markets: [
      {
        marketCode: "SG",
        currentStage: "AUTHORISED",
        expectedNext: "Company plans restaurant launch in 2027",
        events: [
          {
            stage: "AUTHORISED",
            date: "2026-08-01",
            precision: "MONTH",
            title: "Approved in Singapore",
            summary: "The Singapore Food Agency approved Aleph Farms' cultivated thin-cut steak, about four years after the company applied.",
            sourceUrl: "https://www.foodingredientsfirst.com/news/aleph-farms-singapore-cultivated-beef-approval.html",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  },

  // ─── Novel foods: insects, added 3 Dec 2026 ───
  insectProduct({
    slug: "mealworm",
    name: "Mealworm (Tenebrio molitor)",
    description: "Larvae of the yellow mealworm beetle, sold dried, frozen or as powder.",
    keywords: ["mealworm", "Tenebrio molitor", "yellow mealworm", "insect protein"],
    euRegulation: "2021/882",
    euDate: "2021-06-01",
  }),
  insectProduct({
    slug: "migratory-locust",
    name: "Migratory locust (Locusta migratoria)",
    description: "A locust species, sold frozen, dried or as powder.",
    keywords: ["migratory locust", "Locusta migratoria", "locust", "insect protein"],
    euRegulation: "2021/1975",
    euDate: "2021-11-12",
  }),
  insectProduct({
    slug: "house-cricket",
    name: "House cricket (Acheta domesticus)",
    description: "A cricket species, sold frozen, dried or as powder.",
    keywords: ["house cricket", "Acheta domesticus", "cricket powder", "insect protein"],
    euRegulation: "2022/188",
    euDate: "2022-02-10",
  }),
  insectProduct({
    slug: "lesser-mealworm",
    name: "Lesser mealworm (Alphitobius diaperinus)",
    description: "Larvae of the lesser mealworm beetle, sold frozen, as paste, dried or as powder.",
    keywords: ["lesser mealworm", "Alphitobius diaperinus", "buffalo worm", "insect protein"],
    euRegulation: "2023/58",
    euDate: "2023-01-05",
  }),
];

// The four insects share their history: an EU implementing regulation each, and
// Singapore's July 2024 approval of 16 insect species (which includes all four).
function insectProduct(insect: {
  slug: string;
  name: string;
  description: string;
  keywords: string[];
  euRegulation: string; // e.g. "2021/882"
  euDate: string; // the regulation's date
}): SeedProduct {
  return {
    slug: insect.slug,
    name: insect.name,
    category: "NOVEL_FOOD",
    ingredientType: "INSECT_PROTEIN",
    company: null,
    shortDescription: insect.description,
    searchKeywords: insect.keywords,
    markets: [
      {
        marketCode: "EU",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: insect.euDate,
            precision: "DAY",
            title: "Authorised as a novel food in the EU",
            summary: `Commission Implementing Regulation (EU) ${insect.euRegulation} added it to the Union list of authorised novel foods.`,
            sourceUrl: `https://eur-lex.europa.eu/eli/reg_impl/${insect.euRegulation}/oj`,
            sourceType: "OFFICIAL",
          },
        ],
      },
      {
        marketCode: "SG",
        currentStage: "AUTHORISED",
        events: [
          {
            stage: "AUTHORISED",
            date: "2024-07-01",
            precision: "MONTH",
            title: "Allowed as food in Singapore",
            summary: "The Singapore Food Agency approved 16 insect species for import and sale as food, including this one.",
            sourceUrl: "https://www.food-safety.com/articles/9623-singapore-makes-edible-insect-sales-imports-easier-determines-16-safe-species",
            sourceType: "NEWS",
          },
        ],
      },
    ],
  };
}

// Official pages the worker checks without AI (docs/AI_UPDATE_PIPELINE.md section 3).
// productSlug = null means a general source for all products.
// The EFSA RSS feed is added once its exact feed URL is confirmed.
// The ACNFP Solein pages were removed (404/410 in Nov 2026); UK status is covered by the FSA register.
const sourceWatches: {
  label: string;
  url: string;
  marketCode: string;
  kind: SourceWatchKind;
  productSlug: string | null;
}[] = [
  {
    label: "EU – Commission: summaries of novel food applications",
    url: "https://food.ec.europa.eu/safety/novel-food/authorisations/summary-applications-and-notifications_en",
    marketCode: "EU",
    kind: "PAGE_HASH",
    productSlug: null,
  },
  {
    label: "EU – Commission: Union list of novel foods",
    url: "https://food.ec.europa.eu/food-safety/novel-food/authorisations/union-list-novel-foods_en",
    marketCode: "EU",
    kind: "PAGE_HASH",
    productSlug: null,
  },
  {
    label: "US – FDA: recently published GRAS notices and letters",
    url: "https://www.fda.gov/food/gras-notice-inventory/recently-published-gras-notices-and-fda-letters",
    marketCode: "US",
    kind: "PAGE_HASH",
    productSlug: null,
  },
  {
    label: "UK – FSA: register of regulated product applications",
    url: "https://data.food.gov.uk/regulated-product-applications",
    marketCode: "UK",
    kind: "SEARCH_PAGE",
    productSlug: null,
  },
  {
    label: "UK – FSA: authorised novel foods",
    url: "https://data.food.gov.uk/regulated-products/novel_authorisations",
    marketCode: "UK",
    kind: "PAGE_HASH",
    productSlug: null,
  },
  {
    label: "SG – SFA: novel food (links the list of approved novel foods)",
    url: "https://www.sfa.gov.sg/food-information/novel-food",
    marketCode: "SG",
    kind: "PAGE_HASH",
    productSlug: null,
  },
  // Phase 7b batch a): the FSA register entries of the two open UK applications.
  // A change here (e.g. status "Authorised") makes the worker ask the AI about that product.
  {
    label: "UK – FSA register: pasteurised Akkermansia muciniphila (RP1468)",
    url: "https://data.food.gov.uk/regulated-product-applications/id/application/RP-1468",
    marketCode: "UK",
    kind: "PAGE_HASH",
    productSlug: "akkermansia",
  },
  {
    label: "UK – FSA register: urolithin A (RP1777)",
    url: "https://data.food.gov.uk/regulated-product-applications/id/application/RP-1777",
    marketCode: "UK",
    kind: "PAGE_HASH",
    productSlug: "urolithin-a",
  },
];

// ─── Seeding functions ──────────────────────────────────────────────────────

// Creates or updates each watched page. Never touches lastHash/lastCheckedAt,
// so re-running the seed doesn't reset what the worker has learned.
async function seedSourceWatches(): Promise<number> {
  for (const watch of sourceWatches) {
    const product = watch.productSlug
      ? await prisma.product.findUniqueOrThrow({ where: { slug: watch.productSlug }, select: { id: true } })
      : null;
    const fields = { label: watch.label, marketCode: watch.marketCode, kind: watch.kind, productId: product?.id ?? null };
    await prisma.sourceWatch.upsert({
      where: { url: watch.url },
      update: fields,
      create: { url: watch.url, ...fields },
    });
  }
  return sourceWatches.length;
}

async function seedMarkets(): Promise<void> {
  for (const market of markets) {
    await prisma.market.upsert({
      where: { code: market.code },
      update: { name: market.name, region: market.region },
      create: market,
    });
  }
}

// Adds the event only if this status has no SEED event for the same stage yet.
async function seedEvent(productMarketStatusId: string, event: SeedEvent): Promise<boolean> {
  const existing = await prisma.statusEvent.findFirst({
    where: { productMarketStatusId, stage: event.stage, publishedBy: "SEED" },
  });
  if (existing) return false;

  await prisma.statusEvent.create({
    data: {
      productMarketStatusId,
      stage: event.stage,
      eventDate: new Date(event.date),
      eventDatePrecision: event.precision,
      title: event.title,
      summary: event.summary,
      sourceUrl: event.sourceUrl,
      sourceType: event.sourceType,
      publishedBy: "SEED",
    },
  });
  return true;
}

async function seedProduct(product: SeedProduct): Promise<number> {
  const { markets: productMarkets, ...productFields } = product;
  const saved = await prisma.product.upsert({
    where: { slug: product.slug },
    update: productFields,
    create: productFields,
  });

  let eventsAdded = 0;
  for (const status of productMarkets) {
    const savedStatus = await prisma.productMarketStatus.upsert({
      where: { productId_marketCode: { productId: saved.id, marketCode: status.marketCode } },
      update: { currentStage: status.currentStage, expectedNext: status.expectedNext ?? null },
      create: {
        productId: saved.id,
        marketCode: status.marketCode,
        currentStage: status.currentStage,
        expectedNext: status.expectedNext ?? null,
      },
    });
    for (const event of status.events) {
      if (await seedEvent(savedStatus.id, event)) eventsAdded++;
    }
  }
  return eventsAdded;
}

async function main(): Promise<void> {
  await seedMarkets();
  for (const product of products) {
    const added = await seedProduct(product);
    console.log(`Seeded ${product.name}: ${product.markets.length} markets, ${added} new events`);
  }
  // After products, because some watches belong to a product.
  console.log(`Seeded ${await seedSourceWatches()} source watches`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
