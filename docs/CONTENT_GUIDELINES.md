# Content guidelines

## What the stages mean per market

| Stage | EU | US | UK | Singapore |
|---|---|---|---|---|
| APPLICATION_SUBMITTED | Novel food application sent to the European Commission | GRAS notice or NDI notification filed with FDA | Application to FSA | Application to SFA |
| UNDER_ASSESSMENT | EFSA risk assessment ongoing | FDA reviewing | FSA assessing | SFA assessing |
| POSITIVE_SAFETY_OPINION | EFSA publishes a positive scientific opinion | – (not used, see note below) | FSA safety assessment positive | – |
| AUTHORISED | Commission implementing act adopted; added to the Union list | FDA "no questions" letter (GRAS) / NDI acknowledged without objection | Authorised in GB | Approved |
| ON_MARKET | First consumer products on sale | same | same | same |

Explain in the app, in plain language, that a positive safety opinion is **not yet** permission to sell in the EU.

**Self-affirmed GRAS is not a stage (decision 20 Nov 2026).** A US company can conclude with its own expert panel that an ingredient is GRAS and start selling. That is the company's conclusion, not an FDA step, so it doesn't change the stage. Mention it in the summary of the US event instead. Reason: FDA's review of the GRAS notice (`UNDER_ASSESSMENT`) comes *after* self-affirmation in real life, so using `POSITIVE_SAFETY_OPINION` for it would make the FDA steps look like a move backwards.

**Label for US supplement ingredients:** FDA does not "authorise" supplement ingredients. For a `SUPPLEMENT_INGREDIENT` in the US, the stage `AUTHORISED` is stored as normal but the app shows the label **"Allowed in supplements"** instead of "Authorised".

## Product groups

Products are grouped by **what the ingredient is**, never by what it is said to do (decision 20 Nov 2026). Examples: *cultivated meat*, *precision fermentation*, *insect protein*, *bacterial ingredients*, *oligosaccharides*, *NAD+ precursors*.

The groups are stored in `Product.ingredientType` (Phase 7b):

| Value | Label in the app | Examples |
|---|---|---|
| `MICROBIAL_PROTEIN` | Microbial protein | Solein |
| `CULTIVATED_MEAT` | Cultivated meat | GOOD Meat, UPSIDE Foods, Mosa Meat |
| `PRECISION_FERMENTATION` | Precision fermentation | Perfect Day, Onego Bio |
| `BACTERIAL_INGREDIENT` | Bacterial ingredients | pasteurised *Akkermansia muciniphila* |
| `NAD_PRECURSOR` | NAD+ precursors | NMN, NR |
| `POLYPHENOL_METABOLITE` | Polyphenol metabolites | urolithin A |
| `INSECT_PROTEIN` | Insect protein | dried mealworm, house cricket |
| `OLIGOSACCHARIDE` | Oligosaccharides | 2′-fucosyllactose (HMO) |
| `VITAMIN_SOURCE` | Vitamin sources | vitamin D2 mushroom powder |
| `OTHER` | Other ingredients | e.g. PQQ, spermidine, L-ergothioneine |

Don't use the word **"probiotic"**: in the EU it is treated as an implied health claim, and it means *live* bacteria – pasteurised Akkermansia is authorised as inactivated bacteria.

Never use benefit or disease groups such as "anti-ageing", "gut health" or "for Parkinson's": the app itself would then be making a health claim (ground rule 4), and health claims for foods and supplements are regulated by law. Medicines get their own category with stricter rules (`PROJECT_PLAN.md` Phase 9).

## Markets

- A market is one jurisdiction with its own regulator: a country, or the EU. Never a region like "East Asia", because each country there approves products separately.
- The app shows full market names ("Singapore", not "SG").
- The market filter groups markets by region: **Europe** (EU, UK), **Americas** (US), **Asia** (Singapore). Japan, South Korea and China can be added later as separate markets once there is sourced data.

## Dates

- If the exact day of an event is known, use it (`eventDatePrecision = DAY`).
- If only the month is known (e.g. "Sep 2022"), store the 1st of the month and set `eventDatePrecision = MONTH`. The app then shows "Sep 2022", never an invented day.
- Use the date of the real-world event (e.g. the day EFSA's panel adopted an opinion), not the date a news article was published.

## Wording rules

- Neutral and factual: "EFSA concluded it is safe under the proposed conditions of use" – not "proven safe" or "healthy".
- **Supplements: no health claims, no dosing advice, no "anti-ageing" promises.** Show legal status and link to sources/research.
- Mark company forecasts clearly: "Company estimate: authorisation June–August 2027".
- Always show source + "last checked" date.
- Short quotes only (under 25 words); otherwise summarise in our own words.
- Don't use photos of real people; use our own images or licensed ones.

## Supplement disclaimer (shown on supplement pages)

> Ripe shows regulatory status only. It is not medical advice. Talk to a doctor or pharmacist before starting any supplement.

## Seed data (verify each fact against its source before launch)

Facts collected in November 2026. Claude Code: put these in `prisma/seed.ts`, and add the source URLs as `sourceUrl`.

### Solein (Solar Foods) – `NOVEL_FOOD`
Protein powder made from microbes grown using CO₂ and hydrogen (gas fermentation).

| Market | Stage | Event | Date | Source |
|---|---|---|---|---|
| SG | ON_MARKET | Approved as novel food in Singapore; products later launched (e.g. with Ajinomoto) | Sep 2022 | foodbev.com / Solar Foods press releases |
| US | APPLICATION_SUBMITTED | GRAS notice filed with FDA, "no questions" letter pending. Summary mentions self-affirmed GRAS since Sep 2024 (company conclusion, not a stage) | 2025-09-16 | Solar Foods press release |
| EU | APPLICATION_SUBMITTED | Novel food application submitted | 2021-10-29 | proteinproductiontechnology.com |
| EU | POSITIVE_SAFETY_OPINION | EFSA positive safety opinion published; Commission vote next. Company estimate: authorisation Jun–Aug 2027. Fazer ready to launch products after approval. | Nov 2026 | foodingredientsfirst.com/news/solar-foods-efsa-solein-fazer.html |

### NMN (nicotinamide mononucleotide) – `SUPPLEMENT_INGREDIENT`

| Market | Stage | Event | Date | Source |
|---|---|---|---|---|
| US | AUTHORISED | FDA reversed its earlier position; NMN is again a lawful dietary supplement ingredient (NDI status restored for SyncoZymes) | 2025-12-02 | cirs-group.com |
| EU | POSITIVE_SAFETY_OPINION | EFSA positive safety opinion on EffePharm's β-NMN. Not yet authorised: cannot be sold legally as food/supplement in the EU until the Commission adopts an implementing act. | 2026-05-11 | nutraingredients.com (2026-05-13 article) |

Note for NMN: EU authorisation, if granted, may apply to one applicant's specific NMN product first. Show this in the summary.

### Phase 7b batch a) – researched and reviewed 3 Dec 2026

Dates are the real-world event dates (EFSA: the date the opinion was **adopted**). "Checked" = read on the official page itself; "search only" = found through search results, the official page couldn't be read automatically.

#### Pasteurised *Akkermansia muciniphila* (The Akkermansia Company, formerly A-Mansia Biotech) – `SUPPLEMENT_INGREDIENT`, `BACTERIAL_INGREDIENT`
Bacteria grown without oxygen, then pasteurised (inactivated) and freeze-dried; for use in food supplements.

| Market | Stage | Event | Date | Source | Verified |
|---|---|---|---|---|---|
| EU | APPLICATION_SUBMITTED | Novel food application submitted by A-Mansia Biotech | Oct 2019 (MONTH) | EFSA opinion (efsa.europa.eu/en/efsajournal/pub/6780) | search only |
| EU | POSITIVE_SAFETY_OPINION | EFSA: safe under the proposed conditions of use (adults; not pregnant or lactating women) | 2021-07-07 | EFSA Journal 2021;19(9):6780 | checked (PMC8409316: "Adopted: 7 July 2021") |
| EU | AUTHORISED | Added to the Union list by Implementing Regulation (EU) 2022/168. Summary mentions 2026/391 (23 Feb 2026): use extended to ages 12–17, holder renamed The Akkermansia Company | 2022-02-08 | eur-lex.europa.eu/eli/reg_impl/2022/168/oj | search only |
| UK | APPLICATION_SUBMITTED | Application to FSA (RP1468) | Feb 2022 (MONTH) | science.food.gov.uk article 125531 | checked |
| UK | POSITIVE_SAFETY_OPINION | FSA/FSS safety assessment: safe under the proposed conditions of use. Register status: risk management (not yet authorised in GB) | 2024-12-05 | science.food.gov.uk article 125531; data.food.gov.uk RP-1468 | checked |

US: **no row.** FDA's GRAS inventory (all 1,377 notices, checked) has no Akkermansia notice. Other companies' Akkermansia strains went through NDI notifications – different products, so not shown.

#### NR – nicotinamide riboside chloride (ChromaDex, "Niagen") – `SUPPLEMENT_INGREDIENT`, `NAD_PRECURSOR`

| Market | Stage | Event | Date | Source | Verified |
|---|---|---|---|---|---|
| US | AUTHORISED | GRN 635: "FDA has no questions" (shown as "Allowed in supplements") | 2016-08-03 | FDA GRAS notice inventory, GRN 635 | checked |
| EU | POSITIVE_SAFETY_OPINION | EFSA: safe up to 300 mg/day for adults (not pregnant or lactating women) | 2019-07-04 | EFSA Journal (PMC7009190) | checked ("Adopted: 4 July 2019") |
| EU | AUTHORISED | Implementing Regulation (EU) 2020/16 – food supplements for adults. Applicant-only (data protection) for 5 years | 2020-01-10 | eur-lex.europa.eu/eli/reg_impl/2020/16/oj | checked (via legislation.gov.uk title) |
| UK | AUTHORISED | 2020/16 applied in GB during the Brexit transition and was kept as GB law (status date 31 Dec 2020); since 1 Apr 2025 on GB's own list as NOVEL-96 (S.I. 2025/361) | 2020-01-10 | data.food.gov.uk/regulated-products/novel_authorisations/novel-96 | checked ("Status: Authorised – Applies in: England, Scotland, Wales") |

#### Urolithin A (Amazentis / Timeline, "Mitopure") – `SUPPLEMENT_INGREDIENT`, `POLYPHENOL_METABOLITE`
Made by chemical synthesis; the same compound gut bacteria make from ellagitannins (e.g. in pomegranate).

| Market | Stage | Event | Date | Source | Verified |
|---|---|---|---|---|---|
| US | AUTHORISED | GRN 791: "FDA has no questions" (food uses incl. shakes, bars, yoghurt; shown as "Allowed in supplements") | 2018-12-20 | FDA GRAS notice inventory, GRN 791 | checked |
| EU | APPLICATION_SUBMITTED | Novel food application 2018/0538 | 2018-08-31 | food.ec.europa.eu summary of application 2018/0538 | search only |
| UK | APPLICATION_SUBMITTED | Application to FSA (RP1777) | Oct 2022 (MONTH) | acnfp.food.gov.uk/UrolithinADiscussionPaper | search only |
| UK | UNDER_ASSESSMENT | ACNFP (Sep 2025 meeting) found data gaps and asked the applicant for more data | 2025-09-24 | acnfp.food.gov.uk 173rd meeting minutes | search only |

**Decisions (3 Dec 2026):**
1. **Urolithin A in the EU:** trade press (nutraingredients.com, 2 Feb 2026) says EFSA gave a positive opinion, but no EFSA Journal opinion could be found (PubMed, EFSA search). The EU stage stays `APPLICATION_SUBMITTED`; `expectedNext` mentions the press report. The AI worker can add the opinion when it is published.
2. **NR in GB:** confirmed on the FSA's list of authorised novel foods (NOVEL-96, authorised in England, Scotland and Wales). Seeded as `AUTHORISED` 2020-01-10 with the FSA page as source.
3. **Singapore:** no SFA approvals were found for these three, so no SG rows.
4. **Akkermansia in the US:** no row (no FDA GRAS notice; other companies' strains are different products).

### More products – added 3 Dec 2026

Sources for every event are in `server/prisma/seed.ts` (`sourceUrl`). Checked on official lists where possible: FDA's GRAS notice inventory (all notices), the FSA's list of novel foods authorised in Great Britain, EU acts via legislation.gov.uk and the EU Publications Office, the European Commission's insect page. Cultivated meat and Singapore statuses come from trade press (the SFA's own list blocks automated downloads).

| Product | Group | Markets with a verified status |
|---|---|---|
| S-acetyl glutathione | Other | EU (positive EFSA opinion, Sep 2026) |
| Spermidine (wheat germ extract) | Other | EU, UK |
| L-ergothioneine (Tetrahedron) | Other | EU, UK |
| PQQ | Other | EU, UK, US |
| 1-MNA (Pharmena) | Other | EU, UK |
| Fisetin | Other | none yet |
| 2′-fucosyllactose | Oligosaccharides | EU, UK, US |
| Vitamin D2 mushroom powder | Vitamin sources | EU, UK |
| Fy protein (Nature's Fynd) | Microbial protein | US |
| Bioalbumen (Onego Bio) | Precision fermentation | US |
| Animal-free whey (Vivici; Perfect Day) | Precision fermentation | US |
| Mosa Meat | Cultivated meat | EU (application) |
| Gourmey / Parima | Cultivated meat | EU, UK (applications), SG (approved) |
| Aleph Farms | Cultivated meat | SG (approved) |
| Mealworm, migratory locust, house cricket, lesser mealworm | Insect protein | EU, SG |

**Decisions (3 Dec 2026):**
- A market whose status couldn't be verified is **left out** rather than shown as a guess (no "not verified" flag in the data model). Left out for now: Fy in the EU (application date), Perfect Day in the UK (ACNFP page gone), fisetin in the EU (only the non-binding novel food catalogue), anything in Singapore without a trade-press report, insects in GB (transitional arrangements, no authorisation).
- **Calcium alpha-ketoglutarate** is not added: the EU catalogue lists it as "not novel in food supplements", which doesn't fit any stage.
- GB authorisations kept after Brexit use the EU date, with the FSA list (NOVEL-…) as source.
- Products are grouped by what they are; "longevity" or "gut health" are never used as groups (see Product groups).
