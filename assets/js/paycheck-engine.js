/*
 * ============================================================================
 * Paychecks Calculators — CALCULATOR ENGINE (pure math, no DOM)
 * ============================================================================
 * Method: ANNUALIZED estimate. We convert everything to a full year, apply
 * the annual tax tables, then divide by the number of pay periods. This is
 * the same approach described on the /how-we-calculate/ page. It is an
 * estimate of your annual tax spread evenly across paychecks — it is NOT
 * the exact IRS wage-bracket withholding table, and results are estimates
 * only, not tax advice.
 *
 * Modelling choices (all documented on the Methodology page):
 *  - Pre-tax deductions are modelled like a traditional 401(k): they reduce
 *    federal and state income-tax wages, but NOT Social Security / Medicare
 *    wages.
 *  - The W-4 Step 3 dependents amount reduces the annual federal tax
 *    (floored at $0), mirroring how it reduces withholding in IRS Pub. 15-T.
 *  - Social Security is capped at the SSA annual wage base; the additional
 *    0.9% Medicare tax applies to wages over $200,000.
 *  - Kentucky local occupational tax (optional, Kentucky page only)
 *    likewise reuses the local-tax input, default 0.
 *  - Ohio local tax (optional, Ohio page only) is a user-entered flat % of
 *    gross wages, because municipal / school-district rates vary by address.
 *  - California: nine FTB brackets applied to income (after pre-tax
 *    deductions) minus the California standard deduction, minus the $158
 *    per-exemption credit (floored at $0), plus the 1% Mental Health
 *    Services Tax on taxable income over $1,000,000. California SDI
 *    (1.3% of all wages, no cap) is returned as its own "sdi" line — it is
 *    an employee payroll deduction, not an income tax. The exemption
 *    credit's high-income phase-out is not modelled (FTB's 2026
 *    thresholds were not yet published when this was built).
 *  - Illinois: flat 4.95% applied to income (after pre-tax deductions)
 *    minus the personal exemption allowance ($2,925 per exemption in
 *    2026, IDOR Booklet IL-700-T). The exemption is removed entirely
 *    when the income proxy is over the federal AGI limit for the filing
 *    status ($250,000, or $500,000 married filing jointly), matching
 *    the official rule. IL-W-4 Line 2 allowances are not modelled.
 *  - Georgia: flat 4.99% applied to income (after pre-tax deductions)
 *    minus the Georgia standard deduction ($15,000 single / head of
 *    household / married filing separately, $30,000 married filing
 *    jointly in 2026, Georgia DOR / HB 463). The rate is the tax-year
 *    2026 rate, retroactive to January 1, 2026 — employers withheld
 *    at 5.19% until May 11, 2026, so paychecks from the first months
 *    of 2026 may show the old rate; the annual return reconciles
 *    2026 may show the old rate; the annual return reconciles
 *    the difference. The $5,000 dependent exemption is not modelled.
 *  - Virginia: four brackets (2% / 3% / 5% / 5.75%, the same ladder
 *    for every filing status) applied to income (after pre-tax
 *    deductions) minus the Virginia standard deduction ($8,750 single /
 *    married filing separately / head of household, $17,500 married
 *    filing jointly) and the $930 personal exemption per exemption
 *    (Va. Code § 58.1-320 / § 58.1-322.03). The dependent exemptions,
 *    the age 65+ / blind exemptions and the age deduction are not
 *    modelled; Form VA-4 withholding (which gives every job only the
 *    $8,750 deduction) is not modelled either — this estimates the
 *    actual annual liability.
 *  - Arizona: flat 2.5% applied to income (after pre-tax deductions)
 *    minus the Arizona standard deduction ($16,100 single / married
 *    filing separately, $32,200 married filing jointly, $24,150 head
 *    of household in 2026, ADOR / A.R.S. 43-1041). The rate has been
 *    flat since tax year 2023. The $125-per-dependent tax credit
 *    ($25 for dependents 17 or older) and the 2026 charitable
 *    increase to the standard deduction are not modelled; Form A-4
 *    withholding (a flat percentage of gross pay, 0.5%–3.5%) is not
 *    modelled either — this estimates the actual annual liability.
 *  - North Carolina: flat 3.99% applied to income (after pre-tax
 *    deductions) minus the North Carolina standard deduction
 *    ($12,750 single / married filing separately, $25,500 married
 *    filing jointly, $19,125 head of household in 2026, NCDOR /
 *    N.C.G.S. § 105-153.5). The rate fell from 4.25% in 2025 under
 *    Session Law 2023-134. The child deduction (up to $3,000 per
 *    qualifying child, phased down by AGI) is not modelled; Form
 *    NC-4 withholding (4.09%, with $2,500 per allowance) is not
 *    modelled either — this estimates the actual annual liability.
 *  - New Jersey: TWO progressive rate tables (NJ Division of
 *    Taxation, unchanged since 2020) — Table A for single / married
 *    filing separately (7 brackets, 1.4%–10.75%), Table B for
 *    married filing jointly / head of household (8 brackets, with
 *    an extra 2.45% bracket) — applied to income (after pre-tax
 *    deductions) minus the $1,000 personal exemption per filer.
 *    New Jersey has NO standard deduction. 401(k) deferrals ARE
 *    excluded from New Jersey gross income (N.J.S.A. 54A:6-21),
 *    so pre-tax deductions reduce the New Jersey tax, unlike
 *    Pennsylvania; but 403(b)/457(b), HSA/FSA and Section 125
 *    premiums are taxed by New Jersey and are not modelled
 *    separately. No New Jersey tax at all when New Jersey gross
 *    income is $10,000 or less ($20,000 joint / head of household).
 *    Three employee payroll deductions are returned as their own
 *    lines, like CA SDI and WA Cares: UI + Workforce Development
 *    0.425% of gross wages up to $44,800 ("njUi"), Temporary
 *    Disability Insurance 0.19% up to $171,100 ("njTdi") and
 *    Family Leave Insurance 0.23% up to $171,100 ("njFli") — all
 *    charged on gross wages, so pre-tax deductions do not reduce
 *    them (NJDOL 2026). The $1,500 dependent exemption, the extra
 *    age 65+ / blind and $6,000 veteran exemptions, and Form NJ-W4
 *    withholding (tables, not a flat rate) are not modelled — this
 *    estimates the actual annual liability (Form NJ-1040).
 *  - Pennsylvania: flat 3.07% applied to GROSS wages — pre-tax
 *    deductions do NOT reduce Pennsylvania taxable income, because
 *    401(k) and other IRC 401 plan contributions are taxable
 *    compensation in Pennsylvania (PA DOR, PA Personal Income Tax
 *    Guide: Gross Compensation). There is no standard deduction and
 *    no personal exemption, so the state tax is simply 3.07% of
 *    compensation. Employee UC (0.07% of all gross wages, no cap,
 *    PA DLI, confirmed for 2026 in Payroll Memo #26-01) is returned
 *    as its own "uc" line, like CA SDI. Local EIT reuses the Ohio
 *    local-tax machinery: a user-entered flat % of gross wages
 *    (default 1% on the Pennsylvania page, with Philadelphia 3.735%
 *    and Pittsburgh 3% presets). Local EIT is also charged on gross
 *    wages — 401(k) deferrals do not reduce it either.
 *  - New York: nine 2026 brackets (3.9%–10.9%, Tax Law §601 as amended
 *    by Chapter 59 of the Laws of 2025 — the five lowest rates cut by
 *    0.10 point) applied to income (after pre-tax deductions) minus
 *    the New York standard deduction ($8,000 single / $16,050 married
 *    filing jointly / $11,200 head of household). A location selector
 *    adds, for New York City residents, the four-bracket city tax
 *    (3.078%–3.876%) on the SAME taxable income (returned as its own
 *    "city" line), or, for Yonkers residents, a surcharge of 16.75%
 *    of the net state tax (its own "yonkers" line). NY Paid Family
 *    Leave (0.432% of gross wages, capped at $411.91 for 2026) is
 *    returned as its own "pfl" line, like CA SDI. The $1,000
 *    dependent exemption and the benefit recapture above $107,650 of
 *    NY AGI are not modelled.
 *  - Michigan: flat 4.25% applied to income (after pre-tax deductions)
 *    minus the personal exemption of $5,900 per exemption for 2026
 *    (Michigan Department of Treasury, Form 446; MCL 206.51). Michigan
 *    has NO standard deduction. Dependent exemptions ($5,900 each) and
 *    the $3,400 special exemptions are not modelled. Michigan city
 *    income taxes (24 cities, e.g. Detroit 2.4% resident) reuse the
 *    Ohio local-tax machinery: a user-entered flat % of gross wages
 *    (default 0 on the Michigan page).
 *  - Oregon: four brackets (4.75% / 6.75% / 8.75% / 9.9%, Oregon DOR
 *    Publication 150-206-436) applied to income (after pre-tax
 *    deductions) minus TWO Oregon-only subtractions — the federal
 *    income tax subtraction (the federal tax this engine computes,
 *    capped at $8,750 for 2026 and stepped down to $0 at $145,000 of
 *    income single / $290,000 married or head of household, ORS
 *    316.695) and the Oregon standard deduction ($2,910 single /
 *    $5,820 married filing jointly / $4,685 head of household) — then
 *    minus the $263 personal exemption credit per exemption (floored
 *    at $0; not allowed above $100,000 of income single / $200,000
 *    married or head of household, ORS 316.085). Married filing
 *    jointly and head of household use the SAME wide bracket chart.
 *    Two employee payroll deductions are returned as their own lines,
 *    like WA Cares: the statewide transit tax, 0.1% of gross wages
 *    with no cap ("orTransit", ORS 320.550), and Paid Leave Oregon —
 *    the 1.0% total contribution on wages up to $184,500, of which
 *    the employee share is 60%, an effective 0.6% ("orPaidLeave").
 *    Dependent exemption credits, itemized deductions and employers
 *    who pay the employee's Paid Leave share are not modelled.
 *  - Maryland: ten brackets (2%–6.5%, the top two added by the 2025
 *    Budget Reconciliation and Financing Act) applied to income
 *    (after pre-tax deductions) minus the FLAT standard deduction
 *    ($3,400 single / $6,850 married filing jointly and head of
 *    household for 2026, indexed under Tax-General §10-217(c)) and
 *    the $3,200 personal exemption per exemption, which phases down
 *    ($1,600, then $800, then $0) as income rises (§10-211(c)).
 *    Every county — and Baltimore City — adds its own income tax on
 *    the SAME Maryland taxable income, returned as its own "county"
 *    line: flat 2.25%–3.30% in 22 jurisdictions, marginally
 *    bracketed in Anne Arundel, and band-rated (one flat rate chosen
 *    by income) in Frederick. The county follows RESIDENCE, not the
 *    workplace. Dependent exemptions and the $1,000 age 65+ / blind
 *    exemptions are not modelled; neither is Maryland withholding
 *    (which starts at 4.75%). FAMLI paid-leave contributions begin
 *    January 1, 2027, so there is NO FAMLI line for 2026.
 *  - Indiana: flat 2.95% for 2026 (Indiana DOR, Departmental Notice
 *    #1 — the DOR's published rate, cut early by the SEA 417 /
 *    HEA 1427 revenue trigger; the HEA 1001 schedule's 3.00% figure
 *    still shown by most secondary calculators is stale) applied to
 *    income (after pre-tax deductions) minus the $1,000 personal
 *    exemption per exemption; Indiana has NO standard deduction.
 *    All 92 counties add a Local Income Tax on the SAME Indiana AGI,
 *    returned as its own "county" line (0.50% Porter to 3.00%
 *    Randolph; Marion County / Indianapolis 2.02%), at the rate of
 *    the county of residence on January 1. The $1,500 dependent
 *    exemptions and the $3,000 adopted-child exemption are not
 *    modelled.
 *  - Washington: no state income tax, but two statewide ESD payroll
 *    premiums are deducted from the paycheck. The WA Cares Fund
 *    long-term care premium (0.58% of ALL gross wages, no cap,
 *    employee-paid) is returned as its own "waCares" line. The Paid
 *    Leave (Paid Family & Medical Leave) premium for 2026 is 1.13%
 *    of gross wages up to the $184,500 Social Security cap, of which
 *    the employee share is 71.43% — the amount normally withheld —
 *    returned as its own "waPaidLeave" line. Both premiums are
 *    charged on full gross wages: pre-tax (401(k)) deductions do not
 *    reduce them. ESD-approved WA Cares exemptions and employers who
 *    pay the employee's Paid Leave share are not modelled.
 *  - Colorado: flat 4.40% of FEDERAL TAXABLE income (CRS
 *    § 39-22-104) — the taxable income computed for the federal
 *    return (gross minus pre-tax deductions minus the federal
 *    standard deduction). Colorado has no standard deduction or
 *    personal exemption of its own and no local income tax. The
 *    FAMLI paid-leave premium's employee share — 0.44% of gross
 *    wages up to the $184,500 Social Security wage base (the 2026
 *    total premium is 0.88%, SB 25-144; most secondary sources
 *    still print the stale 0.45%) — is returned as its own
 *    "coFamli" line, like WA Paid Leave. Employers who pay the
 *    employee share are not modelled.
 *  - Utah: flat 4.45% (Utah Code § 59-10-104 as amended by
 *    S.B. 60, 2026 — the Tax Commission's own rates page still
 *    shows the stale 2025 rate of 4.5%) applied to income (after
 *    pre-tax deductions) minus the FEDERAL standard deduction.
 *    Income at or below that deduction owes $0 (§ 59-10-104.1),
 *    which falls out of the formula. The Taxpayer Tax Credit is
 *    NOT modelled (2026 amount unconfirmed — disclosed on the
 *    Utah page). No local income tax.
 *  - Wisconsin: four brackets (3.50% / 4.40% / 5.30% / 7.65%;
 *    single and head of household share Schedule A, married
 *    filing jointly uses Schedule B) applied to income (after
 *    pre-tax deductions) minus the SLIDING standard deduction —
 *    maximum $13,960 single / $25,840 married / $18,030 head of
 *    household, reduced by 12% of income over $20,120 (single)
 *    or 19.778% of income over $29,040 (married), floored at $0 —
 *    and the $700 personal exemption per exemption (Wisconsin
 *    DOR, 2026 Form 1-ES instructions). Head of household is
 *    modelled with the single schedule's phase-out parameters
 *    and the $18,030 maximum. The $250 age 65+ exemption is not
 *    modelled. No local income tax.
 *  - Alabama: three brackets (2% / 4% / 5%, Code of Alabama
 *    § 40-18-5) applied to income (after pre-tax deductions)
 *    minus THREE subtractions — the SLIDING standard deduction
 *    (maximum $3,000 single / $8,500 married / $5,200 head of
 *    household, reduced per $500 of income over $25,999 down to
 *    floors of $2,500 / $5,000 / $2,500, § 40-18-15 as amended
 *    by Act 2022-297), the personal exemption ($1,500 single,
 *    $3,000 married / head of household) and the FEDERAL income
 *    tax itself, which Alabama deducts with NO cap — one of
 *    only three states that do (Alabama DOR, 2026 withholding
 *    booklet). The federal tax deducted is the engine's own
 *    computed figure (after the W-4 Step 3 credit). Most
 *    calculators skip the federal deduction and overstate the
 *    Alabama tax by $281 a year at $65,000. The dependent
 *    exemption, city occupational taxes (Birmingham 1%,
 *    Gadsden 2%, Opelika 1%) and the Act 2026-604 overtime
 *    premium deduction are not modelled.
 *  - Oklahoma: the NEW HB 2764 structure for tax year 2026 —
 *    four bands (0% / 2.5% / 3.5% / 4.5%; married and head of
 *    household thresholds doubled) applied to income (after
 *    pre-tax deductions) minus Oklahoma's OWN standard
 *    deduction ($6,350 single / $12,700 married / $9,350 head
 *    of household — far below the federal $16,100) and the
 *    $1,000 personal exemption per exemption (Oklahoma Tax
 *    Commission, 2026 withholding tables). The stale pre-2026
 *    structure (0.25%–4.75%) would overstate the tax by about
 *    $126 a year at $65,000. Itemised deductions (capped at
 *    $17,000) are not modelled. No local income tax.
 *  - Massachusetts: flat 5.00% (Mass. DOR Circular M, 2026)
 *    applied to income (after pre-tax deductions) minus the
 *    personal exemption ($4,400 single / $8,800 married /
 *    $6,800 head of household — Massachusetts has NO standard
 *    deduction) and minus the FICA deduction: the Social
 *    Security + Medicare tax actually paid, capped at $2,000
 *    per earner (M.G.L. c. 62 § 3B(a)(3)) — worth $100 a year
 *    at $65,000 and missed by most calculators. The Fair Share
 *    surtax adds 4% on taxable income above $1,107,750. The
 *    PFML employee premium (0.46% of gross wages up to
 *    $184,500, Mass. DFML) is returned as its own "maPfml"
 *    line, like WA Paid Leave and CO FAMLI. The rental
 *    deduction, the dependent / age 65+ / blind exemptions and
 *    the no-tax-status / Limited Income Credit rules are not
 *    modelled.
 *  - Missouri: eight narrow brackets (0%–4.7%, band width $1,348;
 *    cumulative tax at $9,436 = $262.86) with the SAME thresholds for
 *    every filing status, applied to income (after pre-tax
 *    deductions) minus the standard deduction — which follows the
 *    federal amount exactly ($16,100 / $32,200 / $24,150) — the
 *    personal exemption ($2,100 / $4,200 / $3,500; the $1,200
 *    dependent exemption is not modelled) and the federal income
 *    tax deduction: only a PERCENTAGE of the federal tax, set by
 *    Missouri AGI band (35% up to $25,000, 25% to $50,000, 15% to
 *    $100,000, 5% to $125,000, 0% above), capped at $5,000 single /
 *    $10,000 married (RSMo § 143.171). At $65,000 the deduction is
 *    15% × $5,620 = $843 — NOT Alabama's full deduction. Kansas
 *    City and St. Louis each levy a 1% earnings tax on gross
 *    earnings, handled by the generic local-tax line (default 0,
 *    presets on the Missouri page); St. Louis's 0.5% employer
 *    payroll expense tax is employer-paid and not modelled.
 *    Missouri's official withholding formula ignores the federal
 *    deduction and the exemption — this estimates the annual
 *    liability (Form MO-1040), so stubs usually show slightly more
 *    withheld. Social Security is fully exempt in Missouri.
 *  - Tennessee / Nevada: NO state income tax and no employee-side
 *    state payroll line of any kind — the state tax is $0 at every
 *    income, exactly like Texas and Florida. Tennessee never taxed
 *    wages, its Hall tax on interest and dividends was repealed in
 *    2021, and its constitution bars any state or local payroll tax;
 *    its $400 professional privilege tax is paid directly by the
 *    professional, never withheld. Nevada never enacted an income
 *    tax, its constitution prohibits one, and its Modified Business
 *    Tax is an employer excise tax — never a paycheck deduction.
 *  - Minnesota: four brackets (5.35% / 6.80% / 7.85% / 9.85%, a
 *    separate schedule per filing status; Minnesota DOR December
 *    2025 indexing release; Minn. Stat. § 290.06 / § 290.0123)
 *    applied to income (after pre-tax deductions) minus
 *    Minnesota's OWN standard deduction ($15,300 single / $30,600
 *    married filing jointly / $23,000 head of household — smaller
 *    than the federal amounts; copying the federal $16,100 would
 *    understate the tax by about $43 a year at $65,000). The
 *    $5,300 dependent exemption and the deduction reduction above
 *    $244,400 of AGI are not modelled. NEW for 2026: Minnesota
 *    Paid Leave (Minnesota DEED) — the total premium is 0.88% of
 *    wages up to $184,500 and the employer must pay at least
 *    half, so the employee share withheld is up to 0.44%,
 *    returned as its own "mnPaidLeave" line, like CO FAMLI and
 *    MA PFML. Employers who pay the employee share are not
 *    modelled. No local income tax.
 *  - Iowa: flat 3.8% of FEDERAL TAXABLE income (Iowa DOR,
 *    October 21, 2025 announcement; Iowa Code § 422.5 / § 422.5A;
 *    Senate File 2442) — the IA 1040 starts from federal taxable
 *    income, so the base is exactly the federalTaxable figure
 *    computed above, like Colorado. Iowa has no standard
 *    deduction or personal exemption of its own, no brackets
 *    (the graduated system, top rate 8.53% in 2022, is gone) and
 *    no withheld local tax; the school district surtax (up to
 *    20% of the state tax) and the six-county EMS surtax are
 *    settled on the return and are not modelled.
 *  - Louisiana: flat 3% (Louisiana DOR, RIB 25-012; Act 11 of
 *    the 2024 Third Extraordinary Session; La. R.S. 47:32)
 *    applied to income (after pre-tax deductions) minus the
 *    Louisiana standard deduction — $12,838 single / $25,676
 *    married filing jointly and head of household for 2026, the
 *    RIB 26-019 amounts allowed on the RETURN. The withholding
 *    tables' $12,875 / $25,750 figures and the 3.09% withholding
 *    rate are deliberately NOT used — this estimates the annual
 *    liability, like every other state here. There is no
 *    personal exemption, and no city or parish may levy a local
 *    income tax.
 *  - Arkansas: five bands (0% / 2% / 3% / 3.4% / 3.7%, the
 *    same thresholds for every filing status; Arkansas DFA
 *    withholding formula effective January 1, 2026, reissued
 *    May 29, 2026; Ark. Code Ann. § 26-51-201 as amended by
 *    Act 1 / Act 2 of the 2026 First Extraordinary Session)
 *    applied to income (after pre-tax deductions) minus the
 *    Arkansas standard deduction ($2,470 single / head of
 *    household, $4,940 married filing jointly). The top rate
 *    was cut from 3.9% to 3.7% in May 2026, retroactive to
 *    January 1, 2026 — the stale 3.9% overstates the tax by
 *    about $108 a year at $65,000, and skipping the 0% first
 *    band ($0–$5,599) overstates it by about $112. Above
 *    $94,700 of net taxable income the upper-income table
 *    applies (2% on the first $4,700, then 3.7%, less a
 *    bracket adjustment phasing out by $97,600). There is no
 *    personal exemption: a $29 personal tax CREDIT per
 *    taxpayer is subtracted from the tax, floored at $0 (the
 *    dependent credit and the low-income tax table are not
 *    modelled). No local income tax, no employee premium.
 *  - Idaho: flat 5.3% (Idaho State Tax Commission; Idaho Code
 *    § 63-3024; House Bill 40 of 2025 cut the rate from
 *    5.695% retroactive to January 1, 2025 — the stale rate
 *    overstates the tax by about $174 a year at $65,000)
 *    applied to income (after pre-tax deductions) minus the
 *    standard deduction, which conforms to the federal
 *    amount exactly ($16,100 / $32,200 / $24,150), minus the
 *    ZERO BRACKET — the first $4,938 of Idaho taxable income
 *    ($9,876 married filing jointly / head of household) is
 *    never taxed. Skipping the zero bracket overstates the
 *    tax by about $262 a year. Idaho withholding ignores the
 *    zero bracket, so a real stub usually withholds more
 *    than this annual-liability estimate; the difference
 *    comes back at filing. No personal exemption, no local
 *    income tax, no employee premium; the $120 grocery
 *    credit is settled on the return and not modelled.
 *  - Kansas: two brackets (5.2% to $23,000, 5.58% above;
 *    $46,000 break married filing jointly; K.S.A. 79-32,110;
 *    KDOR Notices 25-06 / 26-11 — no SB 269 cut certified
 *    for 2026 or 2027) applied to income (after pre-tax
 *    deductions) minus TWO subtractions fixed in statute and
 *    not indexed: the standard deduction ($3,605 / $8,240 /
 *    $6,180) and the personal exemption ($9,160 / $18,320 /
 *    $9,160). The top rate is 5.58%, not 5.57%. Modelling
 *    only the standard deduction overstates the tax by about
 *    $511 a year at $65,000. The dependent exemption is not
 *    modelled. No local income tax, no employee premium.
 * ============================================================================
 */
(function (global) {
  "use strict";

  function bracketTax(taxableIncome, brackets) {
    var tax = 0;
    var lower = 0;
    for (var i = 0; i < brackets.length; i++) {
      var upTo = brackets[i][0];
      var rate = brackets[i][1];
      if (taxableIncome <= lower) break;
      var slice = Math.min(taxableIncome, upTo) - lower;
      if (slice > 0) tax += slice * rate;
      lower = upTo;
    }
    return tax;
  }

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  /*
   * County income tax for Maryland and Indiana. Both states levy the
   * county tax on the SAME taxable income as the state tax, at the
   * rate of the county of residence. A county entry is one of:
   *  - { rate } — a flat % of the taxable income (most counties);
   *  - { brackets } — true marginal brackets on the taxable income
   *    (Anne Arundel County, MD), per filing status;
   *  - { flatRateByIncome } — ONE flat rate applied to ALL of the
   *    taxable income, chosen by which income band the taxable
   *    income falls in (Frederick County, MD), per filing status.
   * An unknown or missing county code falls back to the state's
   * default county, so pages without a county selector (the home
   * page) still produce the default-county estimate.
   */
  function countyTaxFor(cfg, countyCode, taxable, status) {
    if (!cfg.counties) return 0;
    var chosen = null;
    var i;
    for (i = 0; i < cfg.counties.length; i++) {
      if (cfg.counties[i].code === countyCode) { chosen = cfg.counties[i]; break; }
    }
    if (!chosen) {
      for (i = 0; i < cfg.counties.length; i++) {
        if (cfg.counties[i].code === cfg.defaultCounty) { chosen = cfg.counties[i]; break; }
      }
    }
    if (!chosen) return 0;
    if (chosen.brackets) {
      return bracketTax(taxable, chosen.brackets[status] || chosen.brackets.single);
    }
    if (chosen.flatRateByIncome) {
      var steps = chosen.flatRateByIncome[status] || chosen.flatRateByIncome.single;
      for (var s = 0; s < steps.length; s++) {
        if (taxable <= steps[s][0]) return taxable * steps[s][1];
      }
      return 0;
    }
    return taxable * (chosen.rate || 0);
  }

  /*
   * input = {
   *   state: 'TX' | 'FL' | 'OH' | 'CA' | 'IL' | 'GA' | 'PA' | 'NY' | 'WA' | 'AZ' | 'VA' | 'NC' | 'NJ' | 'MI' | 'OR' | 'MD' | 'IN' | 'CO' | 'UT' | 'WI' | 'AL' | 'OK' | 'MA' | 'TN' | 'MO' | 'NV' | 'MN' | 'IA' | 'LA' | 'AR' | 'ID' | 'KS',
   *   payType: 'hourly' | 'salary',
   *   hourlyRate: number, hoursPerWeek: number,          // if hourly
   *   salaryAmount: number, salaryBasis: 'annual' | 'perPeriod', // if salary
   *   frequency: key of TAX_DATA.payFrequencies,
   *   filingStatus: 'single' | 'married' | 'head',
   *   dependentsAmount: number,        // W-4 Step 3 style annual $ amount
   *   preTaxPerPeriod: number,         // 401(k) etc. per paycheck
   *   extraWithholdingPerPeriod: number,
   *   localTaxRatePct: number,         // Ohio + Pennsylvania + Missouri pages, % of gross wages
   *   nyLocation: 'outside' | 'nyc' | 'yonkers',  // New York page location selector
   *   county: string                   // Maryland + Indiana pages: county code from the state config's counties list
   * }
   */
  function computePaycheck(input, TAX) {
    var periods = TAX.payFrequencies[input.frequency].periods;

    /* ---- Gross pay ---- */
    var annualGross;
    if (input.payType === "hourly") {
      annualGross = (input.hourlyRate || 0) * (input.hoursPerWeek || 0) * 52;
    } else if (input.salaryBasis === "perPeriod") {
      annualGross = (input.salaryAmount || 0) * periods;
    } else {
      annualGross = input.salaryAmount || 0;
    }
    annualGross = Math.max(0, annualGross);

    var annualPreTax = Math.max(0, (input.preTaxPerPeriod || 0) * periods);
    if (annualPreTax > annualGross) annualPreTax = annualGross;

    /* ---- Federal income tax ---- */
    var federalWages = Math.max(0, annualGross - annualPreTax);
    var stdDed = TAX.federal.standardDeduction[input.filingStatus];
    var federalTaxable = Math.max(0, federalWages - stdDed);
    var federalTax = bracketTax(federalTaxable, TAX.federal.brackets[input.filingStatus]);
    federalTax = Math.max(0, federalTax - (input.dependentsAmount || 0));
    var extraWithholdingAnnual = Math.max(0, (input.extraWithholdingPerPeriod || 0) * periods);
    federalTax += extraWithholdingAnnual;

    /* ---- FICA (on full gross wages — 401(k) does not reduce FICA) ---- */
    var ssWages = Math.min(annualGross, TAX.fica.socialSecurityWageBase);
    var socialSecurity = ssWages * TAX.fica.socialSecurityRate;
    var medicare = annualGross * TAX.fica.medicareRate;
    var extraMedicareBase = Math.max(0, annualGross - TAX.fica.additionalMedicareThreshold);
    var additionalMedicare = extraMedicareBase * TAX.fica.additionalMedicareRate;
    var medicareTotal = medicare + additionalMedicare;

    /* ---- State income tax ---- */
    var stateTax = 0;
    var stateCfg = TAX.states[input.state];
    if (stateCfg && stateCfg.incomeTax && input.state === "OH") {
      // Ohio income proxy: gross minus pre-tax deductions (Ohio starts
      // from federal AGI; wage income net of 401(k)-style deferrals).
      var ohioIncome = Math.max(0, annualGross - annualPreTax);
      var tierAmount = 0;
      for (var t = 0; t < stateCfg.exemptionTiers.length; t++) {
        if (ohioIncome <= stateCfg.exemptionTiers[t].upTo) {
          tierAmount = stateCfg.exemptionTiers[t].amount;
          break;
        }
      }
      var exemptions = tierAmount * (stateCfg.exemptionCount[input.filingStatus] || 1);
      var ohioTaxable = Math.max(0, ohioIncome - exemptions);
      if (ohioTaxable > stateCfg.zeroBracketTop) {
        stateTax = stateCfg.baseTax + stateCfg.rate * (ohioTaxable - stateCfg.zeroBracketTop);
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "CA") {
      // California income proxy: gross minus pre-tax deductions (as with
      // Ohio, wage income net of 401(k)-style deferrals), minus the
      // California standard deduction, through the nine FTB brackets.
      var caIncome = Math.max(0, annualGross - annualPreTax);
      var caTaxable = Math.max(0, caIncome - stateCfg.standardDeduction[input.filingStatus]);
      var caTax = bracketTax(caTaxable, stateCfg.brackets[input.filingStatus]);
      // Mental Health Services Tax: +1% over $1,000,000 of taxable income.
      if (caTaxable > stateCfg.mentalHealthThreshold) {
        caTax += (caTaxable - stateCfg.mentalHealthThreshold) * stateCfg.mentalHealthRate;
      }
      // Exemption CREDIT comes off the tax itself, never below $0.
      var caCredits = stateCfg.exemptionCreditPerExemption *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      stateTax = Math.max(0, caTax - caCredits);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "IL") {
      // Illinois income proxy: gross minus pre-tax deductions (as with
      // Ohio and California), minus the personal exemption allowance,
      // at the flat 4.95% rate. The exemption disappears entirely when
      // the income proxy is over the federal AGI limit for the filing
      // status ($250,000 / $500,000 married filing jointly).
      var ilIncome = Math.max(0, annualGross - annualPreTax);
      var ilExemptions = 0;
      if (ilIncome <= stateCfg.exemptionAgiLimit[input.filingStatus]) {
        ilExemptions = stateCfg.exemptionAllowance *
          (stateCfg.exemptionCount[input.filingStatus] || 1);
      }
      var ilTaxable = Math.max(0, ilIncome - ilExemptions);
      stateTax = ilTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MI") {
      // Michigan income proxy: gross minus pre-tax deductions (as with
      // Illinois — Michigan starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Michigan taxable income), minus the
      // personal exemption of $5,900 per exemption for 2026, at the
      // flat 4.25% rate (Michigan Department of Treasury, Form 446;
      // MCL 206.51). Michigan has NO standard deduction. Dependent
      // exemptions and the special exemptions are not modelled.
      // Michigan city income taxes reuse the generic local-tax line
      // below (a user-entered % of gross wages, default 0).
      var miIncome = Math.max(0, annualGross - annualPreTax);
      var miExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var miTaxable = Math.max(0, miIncome - miExemptions);
      stateTax = miTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "GA") {
      // Georgia income proxy: gross minus pre-tax deductions (as with
      // Ohio, California and Illinois), minus the Georgia standard
      // deduction, at the flat 4.99% rate for tax year 2026 (HB 463,
      // retroactive to January 1, 2026). The $5,000 dependent
      // exemption is not modelled.
      var gaIncome = Math.max(0, annualGross - annualPreTax);
      var gaTaxable = Math.max(0, gaIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = gaTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "AZ") {
      // Arizona income proxy: gross minus pre-tax deductions (as with
      // Georgia — Arizona starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Arizona taxable income), minus the
      // Arizona standard deduction, at the flat 2.5% rate in force
      // since tax year 2023 (ADOR; A.R.S. 43-1011 / 43-1041). The
      // $125-per-dependent tax credit and the 2026 charitable
      // increase to the standard deduction are not modelled.
      var azIncome = Math.max(0, annualGross - annualPreTax);
      var azTaxable = Math.max(0, azIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = azTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "VA") {
      // Virginia income proxy: gross minus pre-tax deductions (as with
      // Georgia and Arizona — Virginia starts from federal AGI, so
      // 401(k)-style deferrals DO reduce Virginia taxable income),
      // minus the Virginia standard deduction and the $930 personal
      // exemption per exemption, through the four brackets (2% / 3% /
      // 5% / 5.75%, Va. Code § 58.1-320) — the same ladder for every
      // filing status. The dependent exemptions, the age 65+ / blind
      // exemptions and the age deduction are not modelled; Form VA-4
      // withholding is not modelled either (it gives every job only
      // the $8,750 deduction, so married couples filing jointly
      // usually have more withheld than the return liability).
      var vaIncome = Math.max(0, annualGross - annualPreTax);
      var vaExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var vaTaxable = Math.max(0, vaIncome - stateCfg.standardDeduction[input.filingStatus] - vaExemptions);
      stateTax = bracketTax(vaTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "NC") {
      // North Carolina income proxy: gross minus pre-tax deductions
      // (as with Georgia, Arizona and Virginia — North Carolina
      // starts from federal AGI, so 401(k)-style deferrals DO
      // reduce North Carolina taxable income), minus the North
      // Carolina standard deduction, at the flat 3.99% rate for
      // tax year 2026 (NCDOR; N.C.G.S. § 105-153.7). North
      // Carolina has no personal exemption; the child deduction
      // (up to $3,000 per qualifying child, phased down by AGI)
      // is not modelled, and neither is Form NC-4 withholding
      // (4.09% with $2,500 per allowance).
      var ncIncome = Math.max(0, annualGross - annualPreTax);
      var ncTaxable = Math.max(0, ncIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = ncTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "LA") {
      // Louisiana income proxy: gross minus pre-tax deductions
      // (Louisiana starts from Louisiana AGI, so 401(k)-style
      // deferrals DO reduce Louisiana taxable income), minus the
      // Louisiana standard deduction, at the flat 3% rate in
      // force since January 1, 2025 (Louisiana DOR, RIB 25-012;
      // Act 11 of the 2024 Third Extraordinary Session repealed
      // the old 1.85%–4.25% brackets). The deduction used is the
      // RIB 26-019 RETURN figure — $12,838 single / $25,676
      // married and head of household — NOT the $12,875 / $25,750
      // the R-1306 withholding tables were built on (worth $1.11
      // a year at $65,000), and the rate is the 3.00% liability
      // rate, NOT the 3.09% withholding rate (the extra 0.09%
      // withheld comes back with the return). Louisiana has no
      // personal exemption and no local income tax anywhere.
      var laIncome = Math.max(0, annualGross - annualPreTax);
      var laTaxable = Math.max(0, laIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = laTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "NJ") {
      // New Jersey income proxy: gross minus pre-tax deductions —
      // 401(k) deferrals ARE excluded from New Jersey gross income
      // (N.J.S.A. 54A:6-21), so they reduce the New Jersey tax,
      // unlike Pennsylvania. (403(b)/457(b), HSA/FSA and Section
      // 125 premiums are taxed by New Jersey but are not modelled
      // separately — the pre-tax input is treated as a 401(k).)
      // No New Jersey tax at all when New Jersey gross income is
      // at or below the threshold ($10,000 single / married filing
      // separately, $20,000 joint / head of household). Otherwise:
      // NO standard deduction — subtract the $1,000 personal
      // exemption per filer, then apply the filing status's rate
      // table (Table A single, Table B married / head). The
      // $1,500 dependent exemption and the extra age 65+ / blind /
      // veteran exemptions are not modelled; Form NJ-W4
      // withholding is not modelled either — this estimates the
      // actual annual liability (Form NJ-1040).
      var njIncome = Math.max(0, annualGross - annualPreTax);
      if (njIncome <= stateCfg.noTaxThreshold[input.filingStatus]) {
        stateTax = 0;
      } else {
        var njExemptions = stateCfg.exemptionAllowance *
          (stateCfg.exemptionCount[input.filingStatus] || 1);
        var njTaxable = Math.max(0, njIncome - njExemptions);
        stateTax = bracketTax(njTaxable, stateCfg.brackets[input.filingStatus]);
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "OR") {
      // Oregon income proxy: gross minus pre-tax deductions (Oregon
      // starts from federal income, so 401(k)-style deferrals DO
      // reduce Oregon taxable income). Oregon then subtracts the
      // FEDERAL income tax itself (ORS 316.695) — the federal tax
      // computed above — up to the 2026 cap for the filer's income
      // level: the full $8,750 under $125,000 of income (single) or
      // $250,000 (married / head of household), stepping down to $0
      // at $145,000 / $290,000. Then the Oregon standard deduction,
      // then the four brackets (married and head of household share
      // the wide chart), then the $263 personal exemption CREDIT
      // per exemption comes off the tax (floored at $0) — the
      // credit is not allowed at all above $100,000 of income
      // (single) or $200,000 (married / head of household).
      var orIncome = Math.max(0, annualGross - annualPreTax);
      var orCap = 0;
      var orSteps = stateCfg.federalSubtractionSteps[input.filingStatus];
      for (var s = 0; s < orSteps.length; s++) {
        if (orIncome < orSteps[s][0] || orSteps[s][0] === Infinity) {
          orCap = orSteps[s][1];
          break;
        }
      }
      var orFedSubtraction = Math.min(federalTax, orCap);
      var orTaxable = Math.max(0, orIncome - orFedSubtraction -
        stateCfg.standardDeduction[input.filingStatus]);
      var orTax = bracketTax(orTaxable, stateCfg.brackets[input.filingStatus]);
      var orCredits = 0;
      if (orIncome <= stateCfg.exemptionCreditAgiLimit[input.filingStatus]) {
        orCredits = stateCfg.exemptionCreditPerExemption *
          (stateCfg.exemptionCount[input.filingStatus] || 1);
      }
      stateTax = Math.max(0, orTax - orCredits);
    }
    /* ---- County income tax (Maryland + Indiana; own "county" line,
     * computed inside each state's branch below, on the SAME taxable
     * income as that state's tax) ---- */
    var countyTax = 0;
    if (stateCfg && stateCfg.incomeTax && input.state === "MD") {
      // Maryland income proxy: gross minus pre-tax deductions
      // (Maryland starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Maryland taxable income), minus the
      // flat standard deduction ($3,400 single / $6,850 married
      // filing jointly and head of household for 2026, indexed
      // under Tax-General §10-217(c)), minus the $3,200 personal
      // exemption per exemption — the exemption SHRINKS as income
      // rises ($3,200 → $1,600 → $800 → $0 in filing-status steps,
      // §10-211(c)) — through the ten brackets (2%–6.5%; married
      // and head of household share the wide Schedule II chart).
      // Dependent exemptions and the extra $1,000 age 65+ / blind
      // exemptions are not modelled. The county tax is then
      // charged on the SAME Maryland taxable income (see
      // countyTaxFor): flat in 22 jurisdictions, marginally
      // bracketed in Anne Arundel, band-rated in Frederick.
      // Maryland withholding (percentage method) starts at 4.75%
      // and ignores the 2% / 3% / 4% steps — not modelled; this
      // estimates the actual annual liability (Form 502).
      var mdIncome = Math.max(0, annualGross - annualPreTax);
      var mdExemptionEach = stateCfg.personalExemption;
      var mdSteps = stateCfg.exemptionPhaseout[input.filingStatus];
      for (var m = 0; m < mdSteps.length; m++) {
        if (mdIncome <= mdSteps[m][0]) { mdExemptionEach = mdSteps[m][1]; break; }
      }
      var mdExemptions = mdExemptionEach *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var mdTaxable = Math.max(0, mdIncome -
        stateCfg.standardDeduction[input.filingStatus] - mdExemptions);
      stateTax = bracketTax(mdTaxable, stateCfg.brackets[input.filingStatus]);
      countyTax = countyTaxFor(stateCfg, input.county, mdTaxable, input.filingStatus);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "IN") {
      // Indiana income proxy: gross minus pre-tax deductions
      // (Indiana starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Indiana taxable income), minus the
      // $1,000 personal exemption per exemption — Indiana has NO
      // standard deduction — at the flat 2.95% rate the Indiana
      // DOR publishes for 2026 (Departmental Notice #1 works its
      // example at .0295; most secondary sources still show the
      // stale HEA 1001 figure of 3.00%). The county tax (Local
      // Income Tax) is charged on the SAME Indiana AGI (the DN#1
      // worked example applies the county rate to the same
      // taxable income), at the rate of the county of residence
      // on January 1. The $1,500 dependent exemptions, the
      // first-time dependent exemption and the $3,000
      // adopted-child exemption are not modelled.
      var inIncome = Math.max(0, annualGross - annualPreTax);
      var inExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var inTaxable = Math.max(0, inIncome - inExemptions);
      stateTax = inTaxable * stateCfg.rate;
      countyTax = countyTaxFor(stateCfg, input.county, inTaxable, input.filingStatus);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "CO") {
      // Colorado: flat 4.40% of FEDERAL TAXABLE income (CRS
      // § 39-22-104). Colorado starts from the federal return's
      // taxable income, so the base is exactly the federalTaxable
      // figure computed above — gross minus pre-tax deductions
      // minus the federal standard deduction. There is no
      // Colorado standard deduction or personal exemption on top,
      // and no TABOR rate cut for 2026. The FAMLI employee
      // premium is computed below as its own "coFamli" line.
      stateTax = bracketTax(federalTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "IA") {
      // Iowa: flat 3.8% of FEDERAL TAXABLE income (Iowa DOR,
      // "IDR Announces 2026 Individual Income Tax and Interest
      // Rates", Oct 21, 2025; Iowa Code § 422.5 / § 422.5A).
      // Senate File 2442 (May 2024) replaced the graduated
      // brackets (top rate 8.53% in 2022) with the flat rate from
      // January 1, 2025 — any source still showing Iowa brackets
      // is stale and would overstate the tax by hundreds of
      // dollars. The IA 1040 begins with federal taxable income,
      // so the base is exactly the federalTaxable figure computed
      // above — gross minus pre-tax deductions minus the federal
      // standard deduction — just as in Colorado. Iowa has no
      // standard deduction or personal exemption of its own, and
      // nothing local is withheld: the school district surtax
      // (up to 20% of the state tax) and the six-county EMS
      // surtax (up to 1% of the state tax) are settled on the
      // annual return and are NOT modelled.
      stateTax = federalTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "UT") {
      // Utah: flat 4.45% of Utah taxable income (Utah Code
      // § 59-10-104 as amended by S.B. 60, 2026 — NOT the stale
      // 4.5% the Tax Commission's rates page still prints). Utah
      // taxable income is the income proxy (gross minus pre-tax
      // deductions — Utah starts from federal AGI, so 401(k)-style
      // deferrals DO reduce it) minus the FEDERAL standard
      // deduction for the filing status. When the income proxy is
      // at or below that deduction the taxable income is $0 and so
      // is the tax — the § 59-10-104.1 low-income rule falls out
      // of the formula. The Taxpayer Tax Credit is NOT modelled.
      var utIncome = Math.max(0, annualGross - annualPreTax);
      var utTaxable = Math.max(0, utIncome -
        TAX.federal.standardDeduction[input.filingStatus]);
      stateTax = utTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "WI") {
      // Wisconsin: four brackets (Wisconsin DOR, 2026 Form 1-ES
      // instructions) applied to the income proxy (gross minus
      // pre-tax deductions — Wisconsin starts from federal AGI,
      // so 401(k)-style deferrals DO reduce it) minus the SLIDING
      // standard deduction and the $700 personal exemption per
      // exemption. The deduction is the filing status's maximum
      // reduced by the phase-out rate on income over the
      // threshold, floored at $0: at $65,000 single it is $8,574.40
      // — NOT the $13,960 maximum most calculators print. Head of
      // household uses the single phase-out parameters with the
      // $18,030 maximum (see tax-data.js). Social Security is
      // fully exempt in Wisconsin; there is no local income tax.
      var wiIncome = Math.max(0, annualGross - annualPreTax);
      var wiPhaseout = stateCfg.standardDeductionPhaseout[input.filingStatus];
      var wiDeduction = stateCfg.standardDeductionMax[input.filingStatus];
      if (wiIncome > wiPhaseout.threshold) {
        wiDeduction = Math.max(0, wiDeduction -
          wiPhaseout.rate * (wiIncome - wiPhaseout.threshold));
      }
      var wiExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var wiTaxable = Math.max(0, wiIncome - wiDeduction - wiExemptions);
      stateTax = bracketTax(wiTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "AL") {
      // Alabama: the three brackets (2% / 4% / 5%) applied to the
      // income proxy (gross minus pre-tax deductions) minus THREE
      // subtractions — the SLIDING standard deduction (it shrinks
      // as income rises, down to its floor: at $65,000 single it
      // is the $2,500 floor, NOT the $3,000 maximum most summary
      // tables print), the personal exemption, and the FEDERAL
      // income tax itself, which Alabama deducts with no cap —
      // the federal figure used is the tax computed above, after
      // the W-4 Step 3 credit. Skipping the federal deduction
      // overstates the tax by $281 a year at $65,000. City
      // occupational taxes and the dependent exemption are not
      // modelled.
      var alIncome = Math.max(0, annualGross - annualPreTax);
      var alSlide = stateCfg.standardDeductionSlide[input.filingStatus];
      var alDeduction = alSlide.max;
      if (alIncome > alSlide.threshold) {
        var alSteps = Math.ceil((alIncome - alSlide.threshold) / alSlide.stepSize);
        alDeduction = Math.max(alSlide.floor, alSlide.max - alSteps * alSlide.perStep);
      }
      var alTaxable = Math.max(0, alIncome - alDeduction -
        stateCfg.exemptionAmounts[input.filingStatus] - federalTax);
      stateTax = bracketTax(alTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "OK") {
      // Oklahoma: the NEW HB 2764 structure for tax year 2026 —
      // four bands (0% / 2.5% / 3.5% / 4.5%) applied to the income
      // proxy minus Oklahoma's own standard deduction ($6,350
      // single — far below the federal $16,100, which is why the
      // taxable base is so broad) and the $1,000 personal
      // exemption per exemption. The first $3,750 of taxable
      // income (single) sits in the 0% band and is not taxed at
      // all. The stale pre-2026 structure (0.25%–4.75%) would
      // overstate the tax by about $126 a year at $65,000.
      var okIncome = Math.max(0, annualGross - annualPreTax);
      var okExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var okTaxable = Math.max(0, okIncome -
        stateCfg.standardDeduction[input.filingStatus] - okExemptions);
      stateTax = bracketTax(okTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MA") {
      // Massachusetts: a flat 5.00% applied to the income proxy
      // (gross minus pre-tax deductions — 401(k)-style deferrals
      // reduce Massachusetts wages as they do federal wages)
      // minus the personal exemption — Massachusetts has NO
      // standard deduction — and minus the FICA deduction: the
      // Social Security + Medicare tax actually paid, capped at
      // $2,000 per earner (M.G.L. c. 62 § 3B(a)(3)), the line
      // most calculators miss (worth $100 a year at $65,000).
      // The model has one earner, so the deduction is taken
      // once even for a married couple. The Fair Share surtax
      // adds 4% on taxable income above $1,107,750. The PFML
      // employee premium is computed below as its own "maPfml"
      // line. The rental deduction and the no-tax-status /
      // Limited Income Credit rules are not modelled.
      var maIncome = Math.max(0, annualGross - annualPreTax);
      var maFicaDeduction = Math.min(socialSecurity + medicareTotal,
        stateCfg.ficaDeductionCap);
      var maTaxable = Math.max(0, maIncome -
        stateCfg.exemptionAmounts[input.filingStatus] - maFicaDeduction);
      stateTax = maTaxable * stateCfg.rate;
      if (maTaxable > stateCfg.surtaxThreshold) {
        stateTax += (maTaxable - stateCfg.surtaxThreshold) * stateCfg.surtaxRate;
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MO") {
      // Missouri: eight narrow brackets (0%–4.7%, the SAME thresholds
      // for every filing status — NOT doubled for married couples)
      // applied to the income proxy (gross minus pre-tax deductions)
      // minus THREE subtractions — the standard deduction, which
      // follows the federal amount exactly ($16,100 / $32,200 /
      // $24,150), the personal exemption ($2,100 / $4,200 / $3,500),
      // and the FEDERAL income tax deduction, which in Missouri is
      // only a PERCENTAGE of the federal tax set by the filer's AGI
      // band (35% / 25% / 15% / 5% / 0%), hard-capped at $5,000
      // single / $10,000 married (RSMo § 143.171). This is the mirror
      // image of Alabama: deducting the full federal tax here would
      // understate the Missouri tax by about $225 a year at $65,000,
      // and skipping the deduction would overstate it by about $40.
      // At the $65,000 anchor the deduction is 15% × $5,620 = $843.
      // Missouri's official WITHHOLDING formula ignores the federal
      // deduction and the exemption entirely — this models the annual
      // liability (the MO-1040 result), like every other state here,
      // so a real pay stub usually shows slightly MORE withheld.
      // Kansas City and St. Louis earnings taxes (1% of gross each)
      // reuse the generic local-tax line below.
      var moIncome = Math.max(0, annualGross - annualPreTax);
      var moFedPct = 0;
      var moBands = stateCfg.federalDeductionBands;
      for (var b = 0; b < moBands.length; b++) {
        if (moIncome <= moBands[b][0]) { moFedPct = moBands[b][1]; break; }
      }
      var moFedDeduction = Math.min(federalTax * moFedPct,
        stateCfg.federalDeductionCap[input.filingStatus]);
      var moTaxable = Math.max(0, moIncome -
        stateCfg.standardDeduction[input.filingStatus] -
        stateCfg.exemptionAmounts[input.filingStatus] - moFedDeduction);
      stateTax = bracketTax(moTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MN") {
      // Minnesota income proxy: gross minus pre-tax deductions
      // (Minnesota starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Minnesota taxable income), minus
      // Minnesota's OWN standard deduction — $15,300 single,
      // $30,600 married filing jointly, $23,000 head of household
      // — through the four brackets (5.35% / 6.80% / 7.85% /
      // 9.85%), with a separate schedule for each filing status
      // (Minnesota DOR, December 2025 indexing release; Minn.
      // Stat. § 290.06 / § 290.0123). Two traps avoided: copying
      // the FEDERAL $16,100 deduction would understate the tax
      // by about $43 a year at $65,000 single, and using the
      // single schedule for a married couple would overstate it
      // (at $65,000 joint the tax is $1,840.40, not $1,856.19).
      // The $5,300 dependent exemption is not modelled (the
      // engine has no dependents input for state tax), and
      // neither is the standard-deduction reduction above
      // $244,400 of AGI. The Minnesota Paid Leave employee
      // premium is computed below as its own "mnPaidLeave" line.
      var mnIncome = Math.max(0, annualGross - annualPreTax);
      var mnTaxable = Math.max(0, mnIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = bracketTax(mnTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "AR") {
      // Arkansas income proxy: gross minus pre-tax deductions
      // (Arkansas starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Arkansas taxable income), minus
      // the Arkansas standard deduction, through the five
      // bands (0% / 2% / 3% / 3.4% / 3.7% — the top rate cut
      // from 3.9% in May 2026, retroactive to January 1, 2026;
      // Arkansas DFA withholding formula reissued May 29,
      // 2026). The thresholds are the SAME for every filing
      // status. Net taxable income over $94,700 uses the
      // upper-income table instead: 2% on the first $4,700,
      // then 3.7% on the rest, less a bracket adjustment of
      // $290 falling $10 per $100 band to $0 at $97,600.
      // There is no personal exemption: the $29 personal tax
      // credit per taxpayer is subtracted from the TAX and
      // the result is floored at $0. The dependent credit and
      // the low-income tax table are not modelled.
      var arIncome = Math.max(0, annualGross - annualPreTax);
      var arTaxable = Math.max(0, arIncome - stateCfg.standardDeduction[input.filingStatus]);
      if (arTaxable > stateCfg.upperIncomeThreshold) {
        var arAdjustment = 0;
        if (arTaxable <= stateCfg.bracketAdjustmentEnd) {
          arAdjustment = Math.max(0, stateCfg.bracketAdjustment -
            Math.floor((arTaxable - stateCfg.upperIncomeThreshold) / 100) * 10);
        }
        stateTax = stateCfg.upperIncomeBase * stateCfg.upperIncomeBaseRate +
          (arTaxable - stateCfg.upperIncomeBase) * stateCfg.topRate - arAdjustment;
      } else {
        stateTax = bracketTax(arTaxable, stateCfg.brackets);
      }
      stateTax = Math.max(0, stateTax -
        stateCfg.personalCredit * (stateCfg.personalCreditCount[input.filingStatus] || 1));
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "ID") {
      // Idaho income proxy: gross minus pre-tax deductions
      // (Idaho starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Idaho taxable income), minus the
      // standard deduction — which conforms to the federal
      // amount exactly ($16,100 / $32,200 / $24,150) — minus
      // the ZERO BRACKET ($4,938 single, $9,876 married /
      // head of household), at the flat 5.3% rate in force
      // since January 1, 2025 (House Bill 40; the stale
      // 5.695% rate would overstate the tax by about $174 a
      // year at $65,000, and skipping the zero bracket by
      // about $262). Idaho withholding ignores the zero
      // bracket, so a real stub withholds more than this
      // annual-liability estimate. No personal exemption, no
      // local income tax, no employee premium.
      var idIncome = Math.max(0, annualGross - annualPreTax);
      var idTaxable = Math.max(0, idIncome -
        stateCfg.standardDeduction[input.filingStatus] -
        stateCfg.zeroBracket[input.filingStatus]);
      stateTax = idTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "KS") {
      // Kansas income proxy: gross minus pre-tax deductions
      // (Kansas starts from federal AGI, so 401(k)-style
      // deferrals DO reduce Kansas taxable income), minus
      // TWO subtractions fixed in statute and not indexed:
      // the standard deduction ($3,605 / $8,240 / $6,180)
      // and the personal exemption ($9,160 / $18,320 /
      // $9,160) — modelling only the deduction would
      // overstate the tax by about $511 a year at $65,000 —
      // then the two brackets: 5.2% to $23,000 ($46,000
      // married filing jointly), 5.58% above (K.S.A.
      // 79-32,110; the top rate is 5.58%, not 5.57%). The
      // dependent exemption is not modelled. No local income
      // tax, no employee premium.
      var ksIncome = Math.max(0, annualGross - annualPreTax);
      var ksTaxable = Math.max(0, ksIncome -
        stateCfg.standardDeduction[input.filingStatus] -
        stateCfg.exemptionAmounts[input.filingStatus]);
      stateTax = bracketTax(ksTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "KY") {
      // Kentucky: flat 3.5% (House Bill 1 of 2025, from
      // January 1, 2026 — not the stale 4.0%) applied to
      // income (after pre-tax deductions) minus the
      // standard deduction of $3,360. The deduction is the
      // SAME for every filing status, married filing
      // jointly included — it is not doubled. Kentucky has
      // no personal or dependent exemption. The local
      // occupational license tax reuses the Ohio local-tax
      // machinery below: a user-entered flat % of GROSS
      // wages (default 0 on the Kentucky page), because
      // hundreds of districts set their own rates and
      // 401(k) deferrals are added back for the local base.
      var kyIncome = Math.max(0, annualGross - annualPreTax);
      var kyTaxable = Math.max(0, kyIncome -
        stateCfg.standardDeduction[input.filingStatus]);
      stateTax = kyTaxable * stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "HI") {
      // Hawaii: twelve brackets (1.4% to 11%, HRS 235-51)
      // applied to income (after pre-tax deductions) minus
      // the Act 46 standard deduction ($8,000 single /
      // $16,000 married filing jointly / $12,000 head of
      // household for 2026 — nearly double the 2025 amount)
      // and the $1,144 personal exemption per exemption.
      // Married thresholds are twice single; head of
      // household 1.5 times single. Temporary Disability
      // Insurance is disclose-only (employer-optional,
      // capped at $7.50 a week in 2026), so there is no TDI
      // line; Booklet A withholding is not modelled — this
      // estimates the annual liability.
      var hiIncome = Math.max(0, annualGross - annualPreTax);
      var hiTaxable = Math.max(0, hiIncome -
        stateCfg.standardDeduction[input.filingStatus] -
        stateCfg.exemptionAllowance *
          stateCfg.exemptionCount[input.filingStatus]);
      stateTax = bracketTax(hiTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "NE") {
      // Nebraska: three effective rates (2.46% / 3.51% /
      // 4.55% for 2026 under the LB 754 glide-path — not
      // the stale 5.20% top rate) applied to income (after
      // pre-tax deductions) minus Nebraska's own standard
      // deduction ($8,850 single / $17,700 married filing
      // jointly / $12,950 head of household), then the
      // $176-per-exemption personal exemption CREDIT is
      // subtracted from the tax itself, floored at $0. It
      // is a credit, not a deduction. No local wage tax
      // and no employee premium.
      var neIncome = Math.max(0, annualGross - annualPreTax);
      var neTaxable = Math.max(0, neIncome -
        stateCfg.standardDeduction[input.filingStatus]);
      stateTax = Math.max(0,
        bracketTax(neTaxable, stateCfg.brackets[input.filingStatus]) -
        stateCfg.exemptionCreditPerExemption *
          stateCfg.exemptionCount[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "ME") {
      // Maine: three brackets (5.8% / 6.75% / 7.15%) applied to
      // income (after pre-tax deductions) minus Maine's own
      // standard deduction ($15,700 single / $31,400 married
      // filing jointly / $23,550 head of household for 2026
      // under LD 2212 — not the stale $8,350) and the $5,300
      // personal exemption per taxpayer/spouse. The standard
      // deduction phases out proportionally at high Maine AGI
      // (modelled); the 2% surcharge on taxable income over
      // $1,000,000 single / $1,500,000 married and head is added
      // on top. PFML (employee share up to 0.5% of gross wages
      // to the Social Security cap) is computed below as its
      // own line via the shared PFML machinery. Form W-4ME
      // withholding over-withholds about $192 a year at $65,000
      // single — this estimates the annual liability.
      var meIncome = Math.max(0, annualGross - annualPreTax);
      var meDeduction = stateCfg.standardDeduction[input.filingStatus];
      var mePhaseStart = stateCfg.deductionPhaseOut.start[input.filingStatus];
      if (meIncome > mePhaseStart) {
        var mePhaseFrac = Math.min(1,
          (meIncome - mePhaseStart) /
            stateCfg.deductionPhaseOut.range[input.filingStatus]);
        meDeduction = meDeduction * (1 - mePhaseFrac);
      }
      var meTaxable = Math.max(0, meIncome - meDeduction -
        stateCfg.exemptionAllowance *
          stateCfg.exemptionCount[input.filingStatus]);
      stateTax = bracketTax(meTaxable, stateCfg.brackets[input.filingStatus]);
      var meSurchargeOver = meTaxable -
        stateCfg.surchargeThreshold[input.filingStatus];
      if (meSurchargeOver > 0) {
        stateTax += meSurchargeOver * stateCfg.surchargeRate;
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "SC") {
      // South Carolina (Act 110 of 2026): starts from federal
      // AGI (income after pre-tax deductions — the federal
      // standard deduction does NOT carry over), minus the SC
      // Income Adjusted Deduction. The SCIAD ($15,000 single /
      // $30,000 married / $22,500 head) phases out linearly
      // with federal AGI and the reduction is rounded DOWN to
      // the nearest $10, so at $65,000 single only $8,190 of
      // it remains. Tax is 1.99% under $30,000 of taxable
      // income, else 5.21% minus $966 — the same schedule for
      // every filing status. The $5,040 dependent exemption
      // is not modelled. 2026 withholding still uses the old
      // 6% formula and over-withholds — this estimates the
      // Act 110 annual liability.
      var scAgi = Math.max(0, annualGross - annualPreTax);
      var scSciadFull = stateCfg.sciad.full[input.filingStatus];
      var scPhaseStart = stateCfg.sciad.phaseStart[input.filingStatus];
      var scSciad = scSciadFull;
      if (scAgi > scPhaseStart) {
        var scReduction = scSciadFull * (scAgi - scPhaseStart) /
          stateCfg.sciad.phaseRange[input.filingStatus];
        scReduction = Math.floor(scReduction / 10) * 10;
        scSciad = Math.max(0, scSciadFull - scReduction);
      }
      var scTaxable = Math.max(0, scAgi - scSciad);
      if (scTaxable < stateCfg.bracketThreshold) {
        stateTax = scTaxable * stateCfg.lowRate;
      } else {
        stateTax = Math.max(0,
          scTaxable * stateCfg.highRate - stateCfg.highBandOffset);
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MT") {
      // Montana: starts from FEDERAL taxable income (federal
      // wages minus the federal standard deduction) — there is
      // no Montana deduction or exemption to subtract again —
      // through two rates: 4.7% up to $47,500 single / $95,000
      // married filing jointly / $71,250 head of household,
      // 5.65% above (HB 337 for 2026; not the 2025 $21,100 /
      // 5.9% structure). Capital-gains rates, the age-65
      // subtraction and credits are not modelled.
      stateTax = bracketTax(federalTaxable,
        stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "NM") {
      // New Mexico: starts from federal AGI (income after
      // pre-tax deductions) and copies the FEDERAL standard
      // deduction — there is no New Mexico deduction or
      // general personal exemption of its own. The low- and
      // middle-income exemption (up to $2,500 per exemption,
      // phased out by federal AGI: single full to $20,000,
      // gone at $36,667; married/head full to $30,000, gone
      // at $55,000) comes off before the six brackets
      // (1.5% to 5.9%; married and head share one wider
      // schedule). The dependent deduction, refundable
      // credits and the low-income rebate are not modelled.
      // FYI-104 withholding uses only half the federal
      // standard deduction as its zero band and
      // over-withholds about $378 a year at $65,000 single
      // — this estimates the annual liability.
      var nmAgi = Math.max(0, annualGross - annualPreTax);
      var nmLowMiddle = Math.max(0,
        stateCfg.lowMiddleExemption.amount -
        stateCfg.lowMiddleExemption.phaseRate[input.filingStatus] *
          Math.max(0, nmAgi -
            stateCfg.lowMiddleExemption.threshold[input.filingStatus])) *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var nmTaxable = Math.max(0, nmAgi -
        TAX.federal.standardDeduction[input.filingStatus] - nmLowMiddle);
      stateTax = bracketTax(nmTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "MS") {
      // Mississippi: income proxy (gross minus pre-tax
      // deductions) minus the standard deduction and the
      // personal exemption, then 0% on the first $10,000
      // of taxable income and a flat 4.0% above it for
      // 2026 wages (HB 1 of 2025; the 4.4% on some DOR
      // pages is the 2025 tax-year rate). The $1,500
      // dependent exemption is not modelled. Form 89-350
      // withholding matches this liability closely.
      var msIncome = Math.max(0, annualGross - annualPreTax);
      var msTaxable = Math.max(0, msIncome -
        stateCfg.standardDeduction[input.filingStatus] -
        stateCfg.exemption[input.filingStatus]);
      stateTax = Math.max(0, msTaxable - stateCfg.zeroBracketTop) *
        stateCfg.rate;
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "DE") {
      // Delaware: income proxy (gross minus pre-tax
      // deductions — Delaware starts from federal AGI)
      // minus the small standard deduction ($3,250 single
      // and head, $6,500 married), through ONE bracket
      // schedule for every filing status (0% to $2,000,
      // then 2.2% to 6.6% over $60,000; joint brackets do
      // not double), then the $110 personal credit per
      // exemption comes off the tax itself, floored at
      // $0. Delaware Paid Leave (employee share at most
      // 0.40% of gross wages to the Social Security cap)
      // is computed below as its own line via the shared
      // PFML machinery; Wilmington's 1.25% city wage tax
      // reuses the optional local-tax line, default 0.
      var deIncome = Math.max(0, annualGross - annualPreTax);
      var deTaxable = Math.max(0, deIncome -
        stateCfg.standardDeduction[input.filingStatus]);
      var deTax = bracketTax(deTaxable, stateCfg.brackets[input.filingStatus]);
      var deCredits = stateCfg.exemptionCreditPerExemption *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      stateTax = Math.max(0, deTax - deCredits);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "RI") {
      // Rhode Island: income proxy minus standard deduction
      // and $5,250 exemption(s), both phased out in 20%
      // steps between $261,000 and $290,800, through one
      // schedule for all statuses (3.75/4.75/5.99%). RI
      // W-4 withholding over-withholds (only $1,000/yr per
      // allowance, no standard deduction in the tables);
      // this is the annual liability. TDI below own line.
      var riIncome = Math.max(0, annualGross - annualPreTax);
      var riKeep = 1;
      if (riIncome > stateCfg.phaseOut.start) {
        var riSteps = Math.ceil((riIncome - stateCfg.phaseOut.start) /
          stateCfg.phaseOut.increment);
        riKeep = Math.max(0, 1 - 0.2 * riSteps);
      }
      var riDeductions = (stateCfg.standardDeduction[input.filingStatus] +
        stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1)) * riKeep;
      var riTaxable = Math.max(0, riIncome - riDeductions);
      stateTax = bracketTax(riTaxable, stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "CT") {
      // Connecticut TPG-211 five tables: A exemption
      // (phased out $1,000 per $1,000), B brackets,
      // C 2% phase-out add-back, D recapture, then
      // E credit decimal multiplies the total down.
      var ctAgi = Math.max(0, annualGross - annualPreTax);
      var ctEx = stateCfg.exemption[input.filingStatus];
      var ctExemption = ctEx.max;
      if (ctAgi > ctEx.start) {
        ctExemption = Math.max(0, ctEx.max -
          1000 * Math.ceil((ctAgi - ctEx.start) / 1000));
      }
      var ctTaxable = Math.max(0, ctAgi - ctExemption);
      var ctTax = bracketTax(ctTaxable, stateCfg.brackets[input.filingStatus]);
      var ctAdd = stateCfg.phaseOutAddBack[input.filingStatus];
      if (ctAgi > ctAdd.start) {
        ctTax += Math.min(ctAdd.max, ctAdd.amount *
          Math.ceil((ctAgi - ctAdd.start) / ctAdd.step));
      }
      var ctRecapture = stateCfg.recapture[input.filingStatus];
      for (var ctI = 0; ctI < ctRecapture.length; ctI++) {
        if (ctAgi <= ctRecapture[ctI][0]) { ctTax += ctRecapture[ctI][1]; break; }
      }
      var ctCredit = stateCfg.creditDecimal[input.filingStatus];
      for (var ctJ = 0; ctJ < ctCredit.length; ctJ++) {
        if (ctAgi <= ctCredit[ctJ][0]) {
          ctTax = ctTax * (1 - ctCredit[ctJ][1]); break;
        }
      }
      stateTax = Math.max(0, ctTax);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "VT") {
      // Vermont: income proxy (gross minus pre-tax deductions —
      // Vermont starts from federal AGI) minus Vermont's own
      // standard deduction ($7,850 single / $15,700 married /
      // $11,800 head) and the $5,400 personal exemption(s),
      // through four brackets (3.35% / 6.60% / 7.60% / 8.75%,
      // separate schedule per filing status). Minimum tax:
      // above $150,000 of federal AGI the tax is at least 3%
      // of that AGI. Form W-4VT withholding over-withholds
      // (the GB-1210-2026 tables build in only about half the
      // single standard deduction); this is the annual
      // liability. The Child Care Contribution employee share
      // (at most 0.11% of gross wages, no cap) is computed
      // below as its own line via the shared PFML machinery.
      var vtIncome = Math.max(0, annualGross - annualPreTax);
      var vtExemptions = stateCfg.exemptionAllowance *
        (stateCfg.exemptionCount[input.filingStatus] || 1);
      var vtTaxable = Math.max(0, vtIncome -
        stateCfg.standardDeduction[input.filingStatus] - vtExemptions);
      stateTax = bracketTax(vtTaxable, stateCfg.brackets[input.filingStatus]);
      if (vtIncome > stateCfg.minimumTax.agiThreshold) {
        stateTax = Math.max(stateTax, vtIncome * stateCfg.minimumTax.rate);
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "ND") {
      // North Dakota: starts from FEDERAL taxable income
      // (federalTaxable already subtracts the federal
      // standard deduction), then 0% to $49,575 single /
      // $82,800 married / $66,400 head, 1.95% above, 2.50%
      // over $250,400 / $304,850 / $277,600 (2026 ND-1ES
      // schedules). At $65,000 single federal taxable is
      // $48,900, so ND tax is $0. Credits not modelled.
      stateTax = bracketTax(federalTaxable,
        stateCfg.brackets[input.filingStatus]);
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "WV") {
      // West Virginia: federal AGI proxy (gross minus
      // pre-tax) minus $2,000 exemption(s), no standard
      // deduction, five brackets 2.11%-4.58% (SB 392 5%
      // cut retroactive to Jan. 1, 2026), same schedule
      // for single/married/head. Earned income exclusion:
      // federal AGI <= $10,000 excludes earned income.
      var wvIncome = Math.max(0, annualGross - annualPreTax);
      if (wvIncome <= 10000) {
        stateTax = 0;
      } else {
        var wvTaxable = Math.max(0, wvIncome -
          stateCfg.exemptionAllowance *
            (stateCfg.exemptionCount[input.filingStatus] || 1));
        stateTax = bracketTax(wvTaxable,
          stateCfg.brackets[input.filingStatus]);
      }
    }
    if (stateCfg && stateCfg.incomeTax && input.state === "PA") {
      // Pennsylvania: flat 3.07% of GROSS wages. Unlike every other
      // state on this site, pre-tax deductions (401(k) etc.) do NOT
      // reduce Pennsylvania taxable income — 401(k) contributions are
      // taxable compensation in Pennsylvania (PA DOR, PA Personal
      // Income Tax Guide: Gross Compensation). No standard deduction,
      // no personal exemption, no state W-4: the tax is simply 3.07%
      // of compensation.
      stateTax = annualGross * stateCfg.rate;
    }
    var cityTax = 0;
    var yonkersTax = 0;
    if (stateCfg && stateCfg.incomeTax && input.state === "NY") {
      // New York income proxy: gross minus pre-tax deductions (as with
      // Ohio, California, Illinois and Georgia — 401(k)-style deferrals
      // DO reduce New York taxable income, unlike Pennsylvania), minus
      // the New York standard deduction, through the nine 2026
      // brackets (Tax Law §601 as amended by Chapter 59 of the Laws of
      // 2025). The $1,000 dependent exemption and the benefit
      // recapture above $107,650 of NY AGI are not modelled.
      var nyIncome = Math.max(0, annualGross - annualPreTax);
      var nyTaxable = Math.max(0, nyIncome - stateCfg.standardDeduction[input.filingStatus]);
      stateTax = bracketTax(nyTaxable, stateCfg.brackets[input.filingStatus]);
      // Location selector: New York City residents pay the city tax on
      // the SAME taxable income; Yonkers residents pay a surcharge of
      // 16.75% of the net state tax. Each is its own result line.
      if (input.nyLocation === "nyc") {
        cityTax = bracketTax(nyTaxable, stateCfg.cityBrackets[input.filingStatus]);
      } else if (input.nyLocation === "yonkers") {
        yonkersTax = stateTax * stateCfg.yonkersSurchargeRate;
      }
    }

    /* ---- California SDI (own line; % of ALL gross wages, no cap) ---- */
    var sdi = 0;
    if (stateCfg && stateCfg.hasSdi) {
      sdi = annualGross * stateCfg.sdiRate;
    }

    /* ---- Pennsylvania UC (own line; % of ALL gross wages, no cap) ---- */
    var uc = 0;
    if (stateCfg && stateCfg.hasUc) {
      uc = annualGross * stateCfg.ucRate;
    }

    /* ---- NY Paid Family Leave (own line; % of gross wages, capped) ---- */
    var pfl = 0;
    if (stateCfg && stateCfg.hasPfl) {
      pfl = Math.min(annualGross * stateCfg.pflRate, stateCfg.pflCap);
    }

    /* ---- WA Cares Fund (own line; 0.58% of ALL gross wages, no cap) ---- */
    var waCares = 0;
    if (stateCfg && stateCfg.hasWaCares) {
      waCares = annualGross * stateCfg.waCaresRate;
    }

    /* ---- WA Paid Leave, employee share (own line; the total premium
     * is 1.13% of gross wages up to the Social Security cap, and the
     * employee's 71.43% share is the part withheld from the paycheck) ---- */
    var waPaidLeave = 0;
    if (stateCfg && stateCfg.hasPaidLeave) {
      var waPaidLeaveWages = Math.min(annualGross, stateCfg.paidLeaveWageCap);
      waPaidLeave = waPaidLeaveWages * stateCfg.paidLeaveRate *
        stateCfg.paidLeaveEmployeeShare;
    }

    /* ---- NJ Unemployment + Workforce Development (own line; 0.425%
     * combined of gross wages up to the $44,800 wage base — charged on
     * gross wages, so 401(k) deferrals do not reduce it) ---- */
    var njUi = 0;
    if (stateCfg && stateCfg.hasNjUi) {
      njUi = Math.min(annualGross, stateCfg.uiWageBase) * stateCfg.uiRate;
    }

    /* ---- NJ Temporary Disability Insurance (own line; 0.19% of gross
     * wages up to the $171,100 wage base) ---- */
    var njTdi = 0;
    if (stateCfg && stateCfg.hasNjTdi) {
      njTdi = Math.min(annualGross, stateCfg.tdiWageBase) * stateCfg.tdiRate;
    }

    /* ---- NJ Family Leave Insurance (own line; 0.23% of gross wages
     * up to the $171,100 wage base, funded entirely by employees) ---- */
    var njFli = 0;
    if (stateCfg && stateCfg.hasNjFli) {
      njFli = Math.min(annualGross, stateCfg.fliWageBase) * stateCfg.fliRate;
    }

    /* ---- Oregon statewide transit tax (own line; one-tenth of 1% of
     * ALL gross wages, no wage cap — ORS 320.550) ---- */
    var orTransit = 0;
    if (stateCfg && stateCfg.hasOrTransit) {
      orTransit = annualGross * stateCfg.transitRate;
    }

    /* ---- Paid Leave Oregon, employee share (own line; the total
     * contribution is 1.0% of gross wages up to the $184,500 Social
     * Security cap for 2026, and the employee's 60% share — an
     * effective 0.6% — is the part withheld from the paycheck) ---- */
    var orPaidLeave = 0;
    if (stateCfg && stateCfg.hasOrPaidLeave) {
      var orPaidLeaveWages = Math.min(annualGross, stateCfg.paidLeaveWageCap);
      orPaidLeave = orPaidLeaveWages * stateCfg.paidLeaveRate *
        stateCfg.paidLeaveEmployeeShare;
    }

    /* ---- Colorado FAMLI, employee share (own line; 0.44% of gross
     * wages up to the $184,500 Social Security wage base — the 2026
     * total premium is 0.88%, SB 25-144. Charged on gross wages, so
     * 401(k) deferrals do not reduce it) ---- */
    var coFamli = 0;
    if (stateCfg && stateCfg.hasFamli) {
      var coFamliWages = Math.min(annualGross, stateCfg.famliWageCap);
      coFamli = coFamliWages * stateCfg.famliRate;
    }

    /* ---- PFML, employee share (Massachusetts 0.46% / Maine 0.5% of
     * gross wages up to the $184,500 Social Security wage base —
     * the 2026 total premium is 0.88%, of which the employee
     * share is family 0.18% + medical 0.28%. Charged on gross
     * wages, so 401(k) deferrals do not reduce it) ---- */
    var maPfml = 0;
    if (stateCfg && stateCfg.hasPfml) {
      var maPfmlWages = Math.min(annualGross, stateCfg.pfmlWageCap);
      maPfml = maPfmlWages * stateCfg.pfmlRate;
    }

    /* ---- Minnesota Paid Leave, employee share (own line; UP TO
     * 0.44% of gross wages up to the $184,500 Social Security wage
     * base — the program starts January 1, 2026, the total premium
     * is 0.88%, and the employer must pay at least half, so 0.44%
     * is the standard withheld share. Small employers pay a
     * reduced 0.66% total, but the employee share stays 0.44%.
     * Charged on gross wages, so 401(k) deferrals do not reduce
     * it) ---- */
    var mnPaidLeave = 0;
    if (stateCfg && stateCfg.hasMnPaidLeave) {
      var mnPaidLeaveWages = Math.min(annualGross, stateCfg.mnPaidLeaveWageCap);
      mnPaidLeave = mnPaidLeaveWages * stateCfg.mnPaidLeaveRate;
    }

    /* ---- Alaska employee UI (own line; 0.50% of first $54,200) ---- */
    var akUi = 0;
    if (stateCfg && stateCfg.hasAkUi) {
      akUi = Math.min(annualGross, stateCfg.uiWageBase) * stateCfg.uiRate;
    }

    /* ---- Rhode Island TDI/TCI (own line; 1.1% of first $100,000) ---- */
    var riTdi = 0;
    if (stateCfg && stateCfg.hasRiTdi) {
      riTdi = Math.min(annualGross, stateCfg.tdiWageBase) * stateCfg.tdiRate;
    }

    /* ---- Optional local tax (Ohio, Pennsylvania, Michigan, Missouri + Kentucky page inputs, % of gross wages) ---- */
    var localTax = annualGross * Math.max(0, (input.localTaxRatePct || 0)) / 100;

    /* ---- Net ---- */
    var netAnnual = annualGross - annualPreTax - federalTax - socialSecurity -
      medicareTotal - stateTax - countyTax - sdi - uc - pfl - cityTax - yonkersTax - localTax -
      waCares - waPaidLeave - njUi - njTdi - njFli - orTransit - orPaidLeave - coFamli - maPfml -
      mnPaidLeave - akUi - riTdi;

    function per(annual) { return round2(annual / periods); }

    return {
      periods: periods,
      annual: {
        gross: round2(annualGross),
        preTax: round2(annualPreTax),
        federal: round2(federalTax),
        socialSecurity: round2(socialSecurity),
        medicare: round2(medicareTotal),
        state: round2(stateTax),
        county: round2(countyTax),
        sdi: round2(sdi),
        uc: round2(uc),
        pfl: round2(pfl),
        city: round2(cityTax),
        yonkers: round2(yonkersTax),
        local: round2(localTax),
        waCares: round2(waCares),
        waPaidLeave: round2(waPaidLeave),
        njUi: round2(njUi),
        njTdi: round2(njTdi),
        njFli: round2(njFli),
        orTransit: round2(orTransit),
        orPaidLeave: round2(orPaidLeave),
        coFamli: round2(coFamli),
        maPfml: round2(maPfml),
        mnPaidLeave: round2(mnPaidLeave),
        akUi: round2(akUi),
        riTdi: round2(riTdi),
        net: round2(netAnnual)
      },
      perPeriod: {
        gross: per(annualGross),
        preTax: per(annualPreTax),
        federal: per(federalTax),
        socialSecurity: per(socialSecurity),
        medicare: per(medicareTotal),
        state: per(stateTax),
        county: per(countyTax),
        sdi: per(sdi),
        uc: per(uc),
        pfl: per(pfl),
        city: per(cityTax),
        yonkers: per(yonkersTax),
        local: per(localTax),
        waCares: per(waCares),
        waPaidLeave: per(waPaidLeave),
        njUi: per(njUi),
        njTdi: per(njTdi),
        njFli: per(njFli),
        orTransit: per(orTransit),
        orPaidLeave: per(orPaidLeave),
        coFamli: per(coFamli),
        maPfml: per(maPfml),
        mnPaidLeave: per(mnPaidLeave),
        akUi: per(akUi),
        riTdi: per(riTdi),
        net: per(netAnnual)
      }
    };
  }

  var api = { computePaycheck: computePaycheck, bracketTax: bracketTax };
  global.PaycheckEngine = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
