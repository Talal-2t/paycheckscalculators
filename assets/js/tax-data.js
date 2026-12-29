/*
 * ============================================================================
 * Paychecks Calculators — TAX DATA CONFIG (Tax Year 2027)
 * ============================================================================
 * ALL tax numbers for the site live in this ONE file. Every January, update
 * the figures here (and the "lastUpdated" label) — no other file needs to
 * change for a new tax year.
 *
 * Sources (verified 17 Nov 2026):
 *  - Federal brackets + standard deduction: IRS Revenue Procedure 2025-32
 *    (IRS release IR-2025-103, 9 Oct 2025), irs.gov.
 *  - Social Security wage base 2026 ($184,500): Social Security
 *    Administration, "Contribution and Benefit Base", ssa.gov/oact/cola/cbb.html
 *  - FICA rates (6.2% / 1.45% / +0.9% over $200,000 withholding threshold):
 *    IRS Topic No. 751, irs.gov.
 *  - Ohio: Ohio Revised Code 5747.02 as amended by House Bill 96 (2025) —
 *    flat 2.75% above $26,050 of Ohio taxable income, computed as
 *    $332 + 2.75% of the excess; personal exemption amounts per ORC 5747.025
 *    (2025 amounts, inflation indexing suspended for 2026 by HB 96).
 *    Ohio Dept. of Taxation, tax.ohio.gov (Annual Tax Rates).
 *  - Texas / Florida: no state income tax (rate = 0).
 *  - California brackets, standard deduction and exemption credits:
 *    California Franchise Tax Board (FTB), Tax News, October 2026 —
 *    "2026 Indexing" (California CPI +3.4%, June 2025 to June 2026) and
 *    the 2026 California Tax Rate Schedules (Schedules X, Y and Z),
 *    ftb.ca.gov. Standard deduction $5,900 single / $11,800 married
 *    filing jointly and head of household; personal exemption credit
 *    $158 per exemption ($316 joint). The additional 1% Mental Health
 *    Services Tax (now also called the Behavioral Health Services Tax)
 *    applies to California taxable income over $1,000,000 for every
 *    filing status; the $1,000,000 threshold is not inflation-indexed.
 *    NOTE: FTB had not yet published the 2026 exemption-credit phase-out
 *    thresholds when this file was built (they are expected in late
 *    December 2026), so the phase-out of the exemption credit at high
 *    incomes is NOT modelled — see the California page.
 *  - California SDI (State Disability Insurance): California Employment
 *    Development Department (EDD), "Contribution Rates, Withholding
 *    Schedules, and Meals and Lodging Values", edd.ca.gov — the SDI
 *    withholding rate for 2026 is 1.3% of all wages; Senate Bill 951
 *    removed the taxable wage limit effective January 1, 2024, so there
 *    is no cap.
 *  - Illinois: Illinois Department of Revenue (IDOR), Booklet IL-700-T
 *    (R-12/25), "2026 Illinois Withholding Tax Tables" (effective
 *    January 1, 2026), tax.illinois.gov — flat income tax rate of 4.95%
 *    (unchanged since July 1, 2017) and a personal exemption allowance
 *    of $2,925 per exemption for 2026 (Form IL-W-4, Line 1; up from
 *    $2,850 in 2025). Illinois has no standard deduction and no
 *    brackets. Each IL-W-4 Line 2 allowance is worth $1,000 (not
 *    modelled here). The exemption is not allowed at all when federal
 *    AGI is over $250,000 ($500,000 married filing jointly).
 *  - Georgia: Georgia Department of Revenue (DOR), 2026 Employer's
 *    Tax Guide (revised September 2026) and 2026 Summary of Enacted
 *    Legislation (House Bill 463) — flat income tax rate of 4.99%
 *    for tax year 2026, retroactive to January 1, 2026 (HB 463 cut
 *    the rate from 5.19%; employers withheld at 5.19% until May 11,
 *    2026, then 4.99%). Standard deduction $15,000 single / head of
 *    household / married filing separately and $30,000 married filing
 *    jointly (raised from $12,000 / $24,000 by the same Act).
 *    Dependent exemption $5,000 per dependent (not modelled here).
 *    Georgia has no local wage income tax and no SDI.
 *  - Pennsylvania: Pennsylvania Department of Revenue (DOR), Employer
 *    Withholding (pa.gov) — flat income tax rate of 3.07% of compensation,
 *    unchanged since 2004, with no standard deduction, no personal
 *    exemptions and no state W-4. Employee Unemployment Compensation (UC):
 *    Pennsylvania Department of Labor & Industry (DLI), confirmed in the
 *    Commonwealth's Payroll Memo #26-01 (January 13, 2026, pa.gov) — the
 *    employee UC contribution "will remain at .07 percent for 2026", 0.07%
 *    of gross wages with no wage cap. Local Earned Income Tax (EIT) under
 *    Act 32 of 2008: set by municipality + school district (PSD code),
 *    most common combined rate 1% (DCED EIT register); Pittsburgh 3%
 *    (1% city + 2% school district). Philadelphia is outside Act 32:
 *    City Wage Tax 3.735% resident / 3.425% non-resident from July 1,
 *    2026 (3.74% / 3.43% January–June 2026), City of Philadelphia
 *    Department of Revenue (phila.gov). 401(k) and other IRC 401 plan
 *    contributions are taxable compensation in Pennsylvania (PA DOR, PA
 *    Personal Income Tax Guide: Gross Compensation) — unlike federal tax,
 *    they do NOT reduce PA taxable income.
 *  - New York: New York State Department of Taxation and Finance,
 *    Publication NYS-50-T-NYS (1/26) and Form IT-2105-I (2026),
 *    tax.ny.gov — nine brackets from 3.9% to 10.9% under Tax Law §601
 *    as amended by Chapter 59 of the Laws of 2025 (Part A), which cut
 *    the five lowest rates by 0.10 point for 2026 (4.00→3.90,
 *    4.50→4.40, 5.25→5.15, 5.50→5.40, 6.00→5.90); thresholds
 *    unchanged. Standard deduction $8,000 single / married filing
 *    separately, $16,050 married filing jointly, $11,200 head of
 *    household (IT-2105-I, p.2). Dependent exemption $1,000 each (not
 *    modelled). The benefit recapture / tax computation worksheets
 *    above $107,650 of New York AGI are not modelled.
 *  - New York City resident tax: NYS Publication NYS-50-T-NYC (1/26)
 *    (unchanged for 2026) — four brackets, 3.078% / 3.762% / 3.819% /
 *    3.876%, applied to the same New York taxable income as the state
 *    tax (IT-201 line 47 = line 38). Residents of the five boroughs
 *    only; commuters pay no city tax.
 *  - Yonkers: NYS Publication NYS-50-T-Y (1/26) — resident surcharge
 *    of 16.75% of the net New York State tax. The 0.5% Yonkers
 *    nonresident earnings tax is not modelled.
 *  - New York Paid Family Leave (PFL): NYS Paid Family Leave
 *    (paidfamilyleave.ny.gov) and the NYS Department of Financial
 *    Services 2026 premium-rate decision (August 29, 2025) — the
 *    employee contribution for 2026 is 0.432% of gross wages, up to a
 *    maximum annual employee contribution of $411.91. Like CA SDI and
 *    PA UC, it is an employee insurance deduction, not an income tax,
 *    so the engine returns it as its own line ("pfl").
 *  - Washington: no state income tax (like Texas and Florida), and no
 *    city income tax. Two statewide payroll premiums are collected by
 *    the Washington Employment Security Department (ESD) instead:
 *  - WA Cares Fund (Washington's long-term care program, LTSS Trust
 *    Act, ch. 50B.04 RCW): WA Cares Fund (wacaresfund.wa.gov) and ESD
 *    (paidleave.wa.gov, "Your role and responsibilities") — the
 *    premium is 0.58% of gross wages, paid entirely by the employee,
 *    with NO wage cap (unlike Paid Leave, it is not capped at the
 *    Social Security maximum). Collection began July 1, 2023; the
 *    Pension Funding Council kept the rate at 0.58% for 2026. Some
 *    workers hold ESD-approved exemptions (see the Washington page).
 *    It is an employee insurance premium, not an income tax, so the
 *    engine returns it as its own line ("waCares").
 *  - Washington Paid Family & Medical Leave ("Paid Leave"), ESD
 *    (paidleave.wa.gov, "Your role and responsibilities" and the
 *    premium estimator): the total premium for 2026 is 1.13% of
 *    gross wages (tips excluded) up to the 2026 Social Security cap
 *    of $184,500. Employees pay 71.43% of the premium (100% of the
 *    family-leave share + 45% of the medical-leave share), an
 *    effective 0.8072% of wages; employers with 50+ employees pay
 *    the remaining 28.57%. An employer may pay some or all of the
 *    employee share — this estimator models the standard case, where
 *    the employee share is withheld from the paycheck. It is an
 *    employee insurance premium, not an income tax, so the engine
 *    returns it as its own line ("waPaidLeave").
 *  - Arizona: Arizona Department of Revenue (ADOR), withholding page
 *    (azdor.gov) and A.R.S. 43-1011 / 43-1041 — a FLAT 2.5% rate on
 *    Arizona taxable income for tax year 2023 and beyond, applied to
 *    income after pre-tax deductions minus the Arizona standard
 *    deduction: $16,100 single / married filing separately, $32,200
 *    married filing jointly, $24,150 head of household for 2026
 *    (indexed in the same manner as the federal deduction; the 2026
 *    figures match the federal amounts in IRS Rev. Proc. 2025-32 and
 *    were confirmed against multiple 2026 sources on 2026-11-27 —
 *    ADOR had not separately published a 2026 figure at build time).
 *    Arizona starts from federal AGI, so pre-tax deductions lower
 *    Arizona taxable income. No city or county income tax on wages,
 *    no state disability insurance and no employee-paid state
 *    paid-leave premium. Not modelled: the $125-per-dependent tax
 *    credit ($25 for dependents 17 or older), the 2026 charitable
 *    increase to the standard deduction (actual contributions added,
 *    capped at $1,000 single / $2,000 joint), and Form A-4
 *    withholding (a flat percentage of gross pay the worker elects,
 *    0.5%–3.5%, default 2.0% if no A-4 is filed — the calculator
 *  - Virginia: Virginia Department of Taxation (tax.virginia.gov) and
 *    Va. Code § 58.1-320 / § 58.1-322.03 — four brackets, 2% / 3% / 5% /
 *    5.75%, unchanged since 1990, the same ladder for every filing
 *    status; standard deduction $8,750 single / married filing
 *    separately / head of household, $17,500 married filing jointly
 *    (the $8,500 figure still printed by some 2026 calculators was the
 *    2024 amount — the statute as amended sets $8,750 / $17,500 for tax
 *    years beginning 1 Jan 2025 but before 1 Jan 2027); personal
 *    exemption $930 per exemption ($800 extra for age 65+ / blind).
 *    Virginia starts from federal AGI, so pre-tax deductions lower
 *    Virginia taxable income. No local wage income tax anywhere in
 *    Virginia (Va. Code § 58.1-300 forbids localities from taxing
 *    incomes), no SDI and no state paid-leave premium. Not modelled:
 *    dependent exemptions ($930 each), age 65+ / blind exemptions
 *    ($800 each) and the age deduction (up to $12,000, phased out at
 *    higher incomes), Form VA-4 withholding (which gives every job
 *    only the $8,750 deduction, so married couples filing jointly
 *    usually have about $503 a year more withheld than the return
 *    liability on $65,000 — refunded on Form 760), reciprocity with
 *    DC, Maryland, West Virginia, Pennsylvania and Kentucky, and bonus
 *    withholding at a flat 5.75%. The $8,750 / $17,500 deduction is
 *    scheduled to revert to $3,000 / $6,000 after tax year 2026 unless
 *    extended — re-check in the January update round.
 *    estimates the actual annual liability instead).
 *  - North Carolina: North Carolina Department of Revenue (NCDOR),
 *    Tax Rate Schedules and the 2026 NC-30 withholding booklet
 *    (ncdor.gov); N.C.G.S. § 105-153.7 (rate) and § 105-153.5
 *    (deductions) — a FLAT 3.99% rate on North Carolina taxable
 *    income for tax years after 2025 (Session Law 2023-134), down
 *    from 4.25% in 2025 and 4.5% in 2024; further step-downs toward
 *    a 2.49% floor depend on state revenue triggers. Standard
 *    deduction $12,750 single / married filing separately, $25,500
 *    married filing jointly, $19,125 head of household — set by
 *    statute, unchanged since 2022, NOT the federal amounts. North
 *    Carolina has no personal exemption; a child deduction of up
 *    to $3,000 per qualifying child (N.C.G.S. § 105-153.5(a1),
 *    phased down as AGI rises) replaces it and is not modelled
 *    here. Form NC-4 withholding uses 4.09% (the 3.99% rate plus a
 *    0.10-point cushion) on wages minus the standard deduction and
 *    $2,500 per allowance — not modelled; the calculator estimates
 *    the actual annual liability (Form D-400). North Carolina has
 *    not adopted the 2025–2028 federal deductions for tips and
 *    overtime premium pay — tips and overtime are taxed in full.
 *    A filed bill proposing a $13,000 standard deduction for 2026
 *    did NOT become law; the enacted figure is $12,750. Minimum
 *    wage $7.25 an hour (the federal floor, N.C.G.S. § 95-25.3,
 *    unchanged since July 24, 2009); tipped cash wage $2.13.
 *    Overtime 1.5× for hours over 40 a week, no daily overtime
 *    (N.C.G.S. § 95-25.4). Paydays: wages are due on the employer's
 *    regular payday, and pay periods may be daily, weekly,
 *    bi-weekly, semi-monthly or monthly (N.C.G.S. § 95-25.6); the
 *    final paycheck is due on or before the next regular payday.
 *  - New Jersey: New Jersey Division of Taxation (nj.gov/taxation),
 *    Gross Income Tax rate schedules ("2020 and After") and the
 *    2026 NJ-1040-ES instructions — TWO progressive rate tables,
 *    unchanged since 2020 and NOT indexed for inflation: Table A
 *    (single / married filing separately) 1.4% to 10.75% over 7
 *    brackets; Table B (married filing jointly / head of household /
 *    qualifying surviving spouse) 1.4% to 10.75% over 8 brackets
 *    (the 2.45% bracket at $50,000–$70,000 exists only in Table B).
 *    New Jersey has NO standard deduction; instead a personal
 *    exemption of $1,000 per filer ($2,000 joint) is subtracted
 *    before the rates apply. Not modelled: the $1,500 dependent
 *    exemption (+$1,000 per dependent in college), the extra $1,000
 *    exemptions for age 65+ / blind / disabled, and the $6,000
 *    veteran exemption. No New Jersey tax at all when New Jersey
 *    gross income is $10,000 or less ($20,000 joint / head of
 *    household / surviving spouse) — the engine DOES apply this
 *    floor. 401(k) deferrals ARE excluded from New Jersey gross
 *    income (N.J.S.A. 54A:6-21, like federal — unlike Pennsylvania),
 *    but 403(b) and 457(b) contributions, HSA/FSA contributions and
 *    Section 125 health premiums are TAXED by New Jersey (not
 *    modelled separately — the engine's single pre-tax input is
 *    treated as a 401(k)). No local income tax on wages anywhere in
 *    New Jersey. Form NJ-W4 withholding (tables, not a flat rate)
 *    is not modelled — the calculator estimates the actual annual
 *    liability (Form NJ-1040), as on the Arizona, Virginia and
 *    North Carolina pages. New Jersey has not adopted the 2025–2028
 *    federal deductions for tips and overtime premium pay.
 *  - New Jersey payroll deductions (NJDOL, nj.gov/labor — Employer
 *    Accounts rate information and the Division of Temporary
 *    Disability and Family Leave Insurance, verified 2026-11-30):
 *    employee Unemployment Insurance + Workforce Development /
 *    Supplemental Workforce (UI/WF) 0.425% combined (0.3825% +
 *    0.0425%) on the first $44,800 of wages — maximum $190.40 a
 *    year; employee Temporary Disability Insurance (TDI) 0.19% on
 *    wages up to $171,100 — maximum $325.09 a year (NJDOL's own
 *    figure; a $380.42 maximum printed by one payroll vendor does
 *    not match 0.19% × $171,100 and is NOT used); employee Family
 *    Leave Insurance (FLI) 0.23% on wages up to $171,100 — maximum
 *    $393.53 a year, funded entirely by employees. Each is an
 *    employee payroll deduction, not an income tax, so the engine
 *    returns them as their own lines ("njUi", "njTdi", "njFli"),
 *    like WA Cares and NY PFL. The TDI and FLI rates change every
 *    January (TDI was 0.23% in 2025, FLI 0.33%) — this state MUST
 *    be re-checked in the January update round. Minimum wage
 *    $15.92 an hour for 2026 (most employers). Overtime 1.5× for
 *    hours over 40 a week, no daily overtime (FLSA). Paydays:
 *    N.J.S.A. 34:11-4.2 — wages must be paid at least twice during
 *    each calendar month, on regular paydays designated in advance
 *    (bona fide executive, supervisory and other special
 *    classifications may be paid once a month); if a payday falls
 *    on a nonwork day, payment is made on the preceding work day.
 *  - Michigan: Michigan Department of Treasury (michigan.gov/taxes),
 *    Form 446, "2026 Michigan Income Tax Withholding Guide", and
 *    MCL 206.51 — a FLAT 4.25% rate (unchanged for 2026; the
 *    revenue-trigger cut to 4.05% applied to tax year 2023 only)
 *    and a personal exemption of $5,900 per exemption for 2026
 *    ($5,800 in 2025), indexed for inflation. Michigan has NO
 *    standard deduction. City income taxes exist in 24 Michigan
 *    cities (Detroit 2.4% resident / 1.2% nonresident, Grand
 *    Rapids 1.5% / 0.75%) — offered as the optional local-rate
 *    input, like Ohio. Minimum wage $13.73 an hour from January 1,
 *    2026 (tipped cash wage $5.49, 40%), rising to $15.00 on
 *    January 1, 2027 (Michigan Department of Labor and Economic
 *    Opportunity; 2025 PA 1). No SDI or paid-leave premium.
 *  - Oregon: Oregon Department of Revenue (oregon.gov/dor),
 *    "Oregon Withholding Tax Formulas", Publication 150-206-436
 *    (Rev. 12-31-25) — four brackets (4.75% / 6.75% / 8.75% /
 *    9.9%); single thresholds $4,550 / $11,400 / $125,000, and
 *    married filing jointly AND head of household share the wide
 *    chart ($9,100 / $22,800 / $250,000). Standard deduction
 *    $2,910 single / $5,820 married filing jointly / $4,685 head
 *    of household (DOR 2026 Combined Payroll Tax Report
 *    instructions). Federal tax subtraction (ORS 316.695) capped
 *    at $8,750 for 2026, stepping down to $0 at $145,000 of AGI
 *    single ($290,000 joint / head of household). Personal
 *    exemption credit (ORS 316.085) $263 per exemption for 2026,
 *    not allowed above $100,000 of AGI single / $200,000 joint
 *    or head of household. Statewide transit tax 0.1% of wages,
 *    no cap (ORS 320.550; DOR Statewide Transit Tax page).
 *    Paid Leave Oregon (Oregon Employment Department): 2026
 *    total contribution 1.0% of wages up to $184,500, employee
 *    share 60% (an effective 0.6%). Oregon minimum wage (BOLI):
 *    three tiers — from July 1, 2026, $15.55 standard, $16.80
 *    Portland metro, $14.55 nonurban counties. Oregon has no
 *    sales tax and no employee-withheld local income tax;
 *    TriMet / Lane Transit payroll taxes are employer-paid.
 *  - Colorado: Colorado Legislative Council Staff, Individual Income
 *    Tax page (content.leg.colorado.gov) and CRS § 39-22-104 — a
 *    FLAT 4.40% on federal taxable income for 2026 (no separate
 *    state standard deduction or personal exemption; the federal
 *    standard deduction already reduces the base). No TABOR rate
 *    cut for 2026 (the State Controller certified revenues below
 *    the Referendum C cap). Colorado FAMLI (Colorado Department of
 *    Labor and Employment, FAMLI Division, famli.colorado.gov):
 *    the 2026 premium is 0.88% of wages in total (SB 25-144), of
 *    which the EMPLOYEE share is 0.44% of gross wages up to the
 *    $184,500 Social Security wage base — an employee payroll
 *    premium, not an income tax, so the engine returns it as its
 *    own line ("coFamli"), like WA Paid Leave. Most secondary
 *    calculators still print the stale pre-2026 0.45% employee
 *    share — NOT used. No city or county income tax in Colorado.
 *    NOTE: voters approved Amendment 87 (Nov 2026) replacing the
 *    flat rate with graduated brackets from tax year 2027 — the
 *    January re-verification must rebuild this rate table.
 *  - Utah: Utah Code § 59-10-104, as amended by S.B. 60 (2026
 *    General Session, signed 23 Mar 2026, retrospective to
 *    January 1, 2026) — a FLAT 4.45% on Utah taxable income
 *    (federal AGI minus the federal standard deduction). The Utah
 *    State Tax Commission's own tax-rates page still lists the
 *    stale 2025 rate of 4.5% — NOT used; the statute controls.
 *    Utah taxable income at or below the base federal standard
 *    deduction owes $0 of Utah tax (§ 59-10-104.1). The Taxpayer
 *    Tax Credit is NOT modelled: secondary sources disagree on
 *    the 2026 amount and the 2026 TC-40 instructions were not yet
 *    published when this was built — disclosed on the Utah page;
 *    the January re-verification must confirm it from the TC-40
 *    booklet. No local income tax anywhere in Utah.
 *  - Wisconsin: Wisconsin Department of Revenue, 2026 Form 1-ES
 *    instructions (revenue.wi.gov) — four brackets (3.50% / 4.40% /
 *    5.30% / 7.65%); single and head of household share Schedule A
 *    ($15,110 / $51,950 / $332,720), married filing jointly uses
 *    Schedule B ($20,150 / $69,260 / $443,630). The standard
 *    deduction SLIDES: maximum $13,960 single / $25,840 married
 *    filing jointly / $18,030 head of household, reduced by 12% of
 *    income over $20,120 (single) or 19.778% of income over
 *    $29,040 (married filing jointly), reaching $0 at about
 *    $136,453 / $159,690 of income. Personal exemption $700 per
 *    exemption, plus $250 at age 65+ (not modelled). Social
 *    Security benefits are fully exempt (DOR Publication 126).
 *    No city or county income tax in Wisconsin.
 *  - Minnesota: Minnesota Department of Revenue, "Minnesota Income
 *    Tax Brackets, Standard Deduction and Dependent Exemption
 *    Amounts for Tax Year 2026" (December 2025 indexing release,
 *    revenue.state.mn.us) — four brackets, 5.35% / 6.80% / 7.85% /
 *    9.85%, with a separate schedule per filing status (indexed
 *    +2.369% for 2026); Minn. Stat. § 290.06 (rates) and
 *    § 290.0123 (standard deduction). Minnesota's standard
 *    deduction is its OWN — $15,300 single / married filing
 *    separately, $30,600 married filing jointly, $23,000 head of
 *    household — smaller than the federal amounts. The $5,300
 *    dependent exemption is NOT modelled (the engine has no
 *    dependents input for state tax). Minnesota Paid Leave
 *    (Minnesota DEED, Paid Leave Division, mn.gov/deed): the
 *    program starts January 1, 2026 — total premium 0.88% of
 *    wages up to the $184,500 Social Security cap, the employer
 *    pays at least half, so the employee share withheld is up to
 *    0.44% ($286.00 a year at $65,000); small employers (30 or
 *    fewer workers) pay a reduced 0.66% total, but the employee
 *    share stays 0.44%. It is an employee payroll premium, not
 *    an income tax, so the engine returns it as its own line
 *    ("mnPaidLeave"), like Colorado FAMLI.
 *  - Iowa: Iowa Department of Revenue, "IDR Announces 2026
 *    Individual Income Tax and Interest Rates" (October 21,
 *    2025) — a FLAT 3.8% on all Iowa taxable income (Senate File
 *    2442, May 2024; Iowa Code § 422.5 / § 422.5A), in force
 *    since January 1, 2025. Iowa has NO standard deduction or
 *    personal exemption of its own: the IA 1040 starts from
 *    FEDERAL TAXABLE income, so the federal standard deduction
 *    is already in the base and the engine applies the rate to
 *    federal taxable income, exactly like Colorado. The school
 *    district surtax (up to 20% of the state tax, settled on the
 *    return, never withheld) and the six-county EMS surtax are
 *    NOT modelled — disclosed on the page only.
 *  - Louisiana: Louisiana Department of Revenue, Revenue
 *    Information Bulletin No. 25-012 (March 7, 2025) — Act 11 of
 *    the 2024 Third Extraordinary Session repealed the graduated
 *    rates (1.85%–4.25%) in favour of a FLAT 3% on all taxable
 *    income from January 1, 2025 (La. R.S. 47:32); RIB 26-019
 *    (September 28, 2026) — the 2026 standard deduction allowed
 *    on the return is $12,838 single / married filing separately
 *    and $25,676 married filing jointly / head of household /
 *    qualifying surviving spouse. The engine uses the RIB 26-019
 *    RETURN figures, NOT the $12,875 / $25,750 the 2026
 *    withholding tables (R-1306) were built on, and the 3.00%
 *    liability rate, NOT the 3.09% withholding rate — the extra
 *    0.09% withheld is refunded at filing. There is no personal
 *    exemption (Act 11 repealed the extra $1,000 deductions),
 *    and no city or parish may levy a local income tax.
 *  - Arkansas: Arkansas Department of Finance and Administration
 *    (DFA), Withholding Tax Formula effective January 1, 2026
 *    (reissued May 29, 2026 after the May special session);
 *    Ark. Code Ann. § 26-51-201 as amended by Act 1 (HB 1001)
 *    and Act 2 (SB 1) of the 2026 First Extraordinary Session.
 *    The top rate was cut from 3.9% to 3.7%, retroactive to
 *    January 1, 2026 — any source still showing 3.9% is stale.
 *    Standard table (net taxable income up to $94,700, same
 *    thresholds for every filing status): 0% to $5,599, 2% to
 *    $11,199, 3% to $15,999, 3.4% to $26,399, 3.7% above.
 *    Above $94,700 the upper-income table applies (2% on the
 *    first $4,700, then 3.7%, less a bracket adjustment that
 *    phases out by $97,600). Standard deduction $2,470 single
 *    / head of household / married filing separately, $4,940
 *    married filing jointly (the DFA 2026 withholding-formula
 *    figure; the final 2026 AR1000F return figure is flagged
 *    for January re-verification). No personal exemption —
 *    instead a $29 personal tax CREDIT per taxpayer (and per
 *    dependent, not modelled) subtracted from the tax. The
 *    low-income tax table is not modelled. No city or county
 *    income tax anywhere in Arkansas, and no employee-paid
 *    state premium.
 *  - Idaho: Idaho State Tax Commission, Individual Income Tax
 *    Rate Schedule and Table for Percentage Computation Method
 *    of Withholding (EPB00744, July 23, 2026); Idaho Code
 *    § 63-3024 (flat rate + zero bracket) and § 63-3022(j)
 *    (standard deduction = the federal amount); House Bill 40
 *    (2025). FLAT 5.3% — cut from 5.695% retroactive to
 *    January 1, 2025; any source still showing 5.695% or 5.8%
 *    is stale. The standard deduction conforms to the federal
 *    amount exactly ($16,100 / $32,200 / $24,150 for 2026),
 *    and the first slice of Idaho taxable income is never
 *    taxed: the zero bracket is $4,938 single / married filing
 *    separately and $9,876 married filing jointly / head of
 *    household for 2026 (CPI-computed from the statutory
 *    formula; the published 2026 Form 40 figure is flagged for
 *    January re-verification). No personal exemption. Idaho
 *    withholding ignores the zero bracket, so a real stub
 *    usually withholds more than the annual liability — this
 *    engine models the liability (Form 40). No local income
 *    tax and no employee-paid state premium; the $120 grocery
 *    credit is claimed on the return, never withheld.
 *  - Kansas: Kansas Department of Revenue, Form K-40ES (2026
 *    estimated tax) and the Individual Income Tax booklet;
 *    K.S.A. 79-32,110 (rates), 79-32,119 (standard deduction),
 *    79-32,121 (personal exemption); KDOR Notices 25-06 and
 *    26-11 (no SB 269 rate cut certified for 2026 or 2027).
 *    Two brackets: 5.2% on the first $23,000 of Kansas
 *    taxable income ($46,000 married filing jointly), 5.58%
 *    above — the top rate is 5.58%, NOT the 5.57% some
 *    secondary sources print. TWO subtractions, both fixed
 *    in statute and NOT indexed: the standard deduction
 *    ($3,605 single, $8,240 married filing jointly, $6,180
 *    head of household, $4,120 married filing separately) AND
 *    the personal exemption ($9,160 single / head of
 *    household / married filing separately, $18,320 married
 *    filing jointly; +$2,320 per dependent, not modelled).
 *    Dropping the exemption overstates the tax by about $511
 *    a year at $65,000. No local income tax and no
 *    employee-paid state premium.
 * ============================================================================
 */
(function (global) {
  "use strict";

  var TAX_DATA = {
    taxYear: 2027,
    lastUpdated: "December 2026 (2027 tables)",

    /* ---- Federal income tax (IRS Rev. Proc. 2025-32) -------------------- */
    federal: {
      standardDeduction: {
        single: 16600,
        married: 33200, // married filing jointly
        head: 24925 // head of household
      },
      // Brackets are [upper limit of taxable income, marginal rate].
      // The last bracket has no upper limit (Infinity).
      brackets: {
        single: [
          [12800, 0.10], [52025, 0.12], [109125, 0.22], [208325, 0.24],
          [264550, 0.32], [661375, 0.35], [Infinity, 0.37]
        ],
        married: [
          [25600, 0.10], [104050, 0.12], [218250, 0.22], [416650, 0.24],
          [529100, 0.32], [793650, 0.35], [Infinity, 0.37]
        ],
        head: [
          [18250, 0.10], [69650, 0.12], [109100, 0.22], [208300, 0.24],
          [264550, 0.32], [661350, 0.35], [Infinity, 0.37]
        ]
      }
    },

    /* ---- FICA (Social Security + Medicare) ------------------------------ */
    fica: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 192300, // SSA 2027 contribution & benefit base
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      // Employers must withhold the additional 0.9% on wages over $200,000
      // in a calendar year, regardless of filing status (IRS Topic 751).
      additionalMedicareThreshold: 200000
    },

    /* ---- States ---------------------------------------------------------- */
    states: {
      TX: {
        code: "TX",
        name: "Texas",
        incomeTax: false, // Texas has NO state income tax
        flatNote: "No state income tax"
      },
      FL: {
        code: "FL",
        name: "Florida",
        incomeTax: false, // Florida has NO state income tax
        flatNote: "No state income tax"
      },
      OH: {
        code: "OH",
        name: "Ohio",
        incomeTax: true,
        // Ohio 2026 (ORC 5747.02, as amended by HB 96): after the personal
        // exemption, Ohio taxable income up to $26,050 is taxed at 0%;
        // above that the tax is $332 + 2.75% of the excess over $26,050.
        zeroBracketTop: 26050,
        baseTax: 332,
        rate: 0.0275,
        // Personal exemption per exemption, by Ohio income tier
        // (ORC 5747.025; 2025 amounts — indexing suspended for 2026).
        exemptionTiers: [
          { upTo: 40000, amount: 2400 },
          { upTo: 80000, amount: 2150 },
          { upTo: 500000, amount: 1900 },
          { upTo: Infinity, amount: 0 } // no exemption at $500,000+ MAGI
        ],
        // Number of personal exemptions by filing status in this estimator.
        exemptionCount: { single: 1, married: 2, head: 1 },
        // Ohio also has municipal + school district income taxes that vary
        // by address. They are NOT built into the state rate — the Ohio page
        // offers an optional local tax rate % input (default 0).
        hasLocalTaxInput: true
      },
      CA: {
        code: "CA",
        name: "California",
        incomeTax: true,
        // California 2026 (FTB Tax News, October 2026; 2026 California Tax
        // Rate Schedules X/Y/Z). California starts from income after
        // pre-tax deductions (like Ohio, a proxy for wages net of
        // 401(k)-style deferrals), subtracts the CALIFORNIA standard
        // deduction — much smaller than the federal one — then applies
        // nine brackets. Brackets are [upper limit of taxable income,
        // marginal rate]; the last bracket has no upper limit.
        standardDeduction: {
          single: 5900,
          married: 11800, // married filing jointly
          head: 11800 // head of household
        },
        brackets: {
          single: [
            [11456, 0.01], [27157, 0.02], [42861, 0.04], [59498, 0.06],
            [75197, 0.08], [384109, 0.093], [460927, 0.103],
            [768213, 0.113], [Infinity, 0.123]
          ],
          married: [
            [22912, 0.01], [54314, 0.02], [85722, 0.04], [118996, 0.06],
            [150394, 0.08], [768218, 0.093], [921854, 0.103],
            [1536426, 0.113], [Infinity, 0.123]
          ],
          head: [
            [22927, 0.01], [54316, 0.02], [70018, 0.04], [86654, 0.06],
            [102356, 0.08], [522385, 0.093], [626864, 0.103],
            [1044771, 0.113], [Infinity, 0.123]
          ]
        },
        // California has NO personal exemption deduction. Instead it gives
        // an exemption CREDIT of $158 per exemption (2026), subtracted from
        // the tax itself. Exemption counts mirror the Ohio model on this
        // site: single 1, married filing jointly 2 ($316 total), head of
        // household 1. The credit's high-income phase-out is not modelled
        // (FTB's 2026 phase-out thresholds were not yet published).
        exemptionCreditPerExemption: 158,
        exemptionCount: { single: 1, married: 2, head: 1 },
        // Mental Health Services Tax (Behavioral Health Services Tax):
        // +1% on California taxable income over $1,000,000, all statuses.
        mentalHealthThreshold: 1000000,
        mentalHealthRate: 0.01,
        // CA SDI (State Disability Insurance), EDD: 1.3% of ALL wages for
        // 2026, no wage cap since January 1, 2024 (SB 951). It is an
        // employee payroll deduction, not an income tax, so the engine
        // returns it as its own line ("sdi"), not inside the state tax.
        sdiRate: 0.014,
        hasSdi: true
      },
      IL: {
        code: "IL",
        name: "Illinois",
        incomeTax: true,
        // Illinois 2026 (IDOR Booklet IL-700-T, R-12/25): a FLAT 4.95%
        // rate — the Illinois constitution requires a single,
        // non-graduated rate, so there are no brackets — applied to
        // income after pre-tax deductions and the personal exemption
        // allowance. Illinois has NO standard deduction; instead each
        // exemption shelters $2,925 of wages in 2026 (the Form IL-W-4
        // Line 1 allowance). Exemption counts mirror the Ohio and
        // California models on this site: single 1, married filing
        // jointly 2, head of household 1. IL-W-4 Line 2 allowances
        // ($1,000 each, for age 65+, blindness and deductions) and
        // dependent allowances are not modelled.
        rate: 0.0495,
        exemptionAllowance: 3025,
        exemptionCount: { single: 1, married: 2, head: 1 },
        // The exemption is not allowed AT ALL when federal AGI is over
        // $250,000 ($500,000 married filing jointly) — it disappears
        // rather than phasing out. The engine applies this cut-off to
        // the income proxy (gross minus pre-tax deductions).
        exemptionAgiLimit: { single: 250000, married: 500000, head: 250000 }
        // No local wage income tax anywhere in Illinois (no city or
        // county income tax is withheld from wages), and no SDI.
      },
      GA: {
        code: "GA",
        name: "Georgia",
        incomeTax: true,
        // Georgia 2026 (Georgia DOR, 2026 Employer's Tax Guide, rev.
        // September 2026; HB 463, 2026 Summary of Enacted Legislation):
        // a FLAT 4.99% rate for tax year 2026, retroactive to January 1,
        // 2026 — HB 463 cut the rate from 5.19% (employers withheld at
        // 5.19% until May 11, 2026, then 4.99%). Applied to income
        // after pre-tax deductions minus the Georgia standard deduction:
        // $15,000 single / head of household / married filing
        // separately, $30,000 married filing jointly (raised from
        // $12,000 / $24,000 by the same Act). Georgia has no personal
        // exemption for the filer or spouse (none since 2024); the
        // $5,000 dependent exemption is NOT modelled (consistent with
        // how dependent amounts are treated on the Ohio/California/
        // Illinois pages) — a worker claiming dependents will see
        // slightly lower real withholding than this estimate.
        rate: 0.0499,
        standardDeduction: {
          single: 15000,
          married: 30000, // married filing jointly
          head: 15000 // head of household
        }
        // No local wage income tax anywhere in Georgia (no city or
        // county income tax is withheld from wages), and no SDI.
      },
      PA: {
        code: "PA",
        name: "Pennsylvania",
        incomeTax: true,
        // Pennsylvania 2026 (PA Department of Revenue, Employer
        // Withholding): a FLAT 3.07% rate on compensation — no brackets,
        // no standard deduction, no personal exemptions, no state W-4
        // form. The rate is unchanged since 2004.
        rate: 0.0307,
        // Employee Unemployment Compensation (UC), PA Department of
        // Labor & Industry: 0.07% of gross wages, no wage cap, confirmed
        // for 2026 in the Commonwealth's Payroll Memo #26-01 (January 13,
        // 2026). It is an employee payroll deduction, not an income tax,
        // so the engine returns it as its own line ("uc"), like CA SDI.
        ucRate: 0.0007,
        hasUc: true,
        // Local Earned Income Tax (EIT) under Act 32 of 2008: the rate is
        // set by municipality + school district (PSD code) and varies by
        // address. The most common combined rate is 1% (1,820 of 2,627
        // rows in the DCED EIT register), so the Pennsylvania page offers
        // a local-tax input defaulting to 1%, with presets for
        // Philadelphia (3.735% resident Wage Tax from July 1, 2026) and
        // Pittsburgh (3%). Philadelphia is outside Act 32 — it levies a
        // City Wage Tax instead of EIT.
        hasLocalTaxInput: true,
        localDefaultPct: 1,
        localPresets: [
          { label: "Most PA cities", rate: 1 },
          { label: "Philadelphia (resident)", rate: 3.735 },
          { label: "Pittsburgh", rate: 3 }
        ]
        // No SDI in Pennsylvania. The $5,000-style dependent exemption
        // does not exist in Pennsylvania (no exemptions at all).
      },
      NY: {
        code: "NY",
        name: "New York",
        incomeTax: true,
        // New York 2026 (NYS Dept. of Taxation and Finance, Publication
        // NYS-50-T-NYS (1/26); Form IT-2105-I (2026), p.10 rate
        // schedules and p.2 deductions): nine brackets under Tax Law
        // §601 as amended by Chapter 59 of the Laws of 2025 (Part A) —
        // the five lowest rates were cut 0.10 point for 2026 (3.9%,
        // 4.4%, 5.15%, 5.4%, 5.9%); the top four (6.85%, 9.65%, 10.3%,
        // 10.9%) and all thresholds are unchanged. Applied to income
        // after pre-tax deductions minus the New York standard
        // deduction. Brackets are [upper limit of taxable income,
        // marginal rate]; the last bracket has no upper limit.
        // "married" is married filing jointly; married filing
        // separately uses the single schedule and the $8,000 deduction,
        // which is how the "single" figures below are used on this site.
        standardDeduction: {
          single: 8000,
          married: 16050, // married filing jointly
          head: 11200 // head of household
        },
        brackets: {
          single: [
            [8500, 0.038], [11700, 0.043], [13900, 0.0505],
            [80650, 0.053], [215400, 0.058], [1077550, 0.0685],
            [5000000, 0.0965], [25000000, 0.103], [Infinity, 0.109]
          ],
          married: [
            [17150, 0.038], [23600, 0.043], [27900, 0.0505],
            [161550, 0.053], [323200, 0.058], [2155350, 0.0685],
            [5000000, 0.0965], [25000000, 0.103], [Infinity, 0.109]
          ],
          head: [
            [12800, 0.038], [17650, 0.043], [20900, 0.0505],
            [107650, 0.053], [269300, 0.058], [1616450, 0.0685],
            [5000000, 0.0965], [25000000, 0.103], [Infinity, 0.109]
          ]
        },
        // New York City resident tax (NYS Publication NYS-50-T-NYC
        // (1/26), unchanged for 2026): four brackets applied to the
        // SAME New York taxable income as the state tax (IT-201 line
        // 47 = line 38 — there is no separate city standard deduction
        // on the return). Residents of the five boroughs only.
        cityBrackets: {
          single: [
            [12000, 0.03078], [25000, 0.03762], [50000, 0.03819],
            [Infinity, 0.03876]
          ],
          married: [
            [21600, 0.03078], [45000, 0.03762], [90000, 0.03819],
            [Infinity, 0.03876]
          ],
          head: [
            [14400, 0.03078], [30000, 0.03762], [60000, 0.03819],
            [Infinity, 0.03876]
          ]
        },
        // Yonkers resident surcharge (NYS Publication NYS-50-T-Y
        // (1/26)): 16.75% of the net New York State tax — a surcharge
        // on the tax, not a separate bracket schedule. The 0.5%
        // Yonkers nonresident earnings tax is not modelled.
        yonkersSurchargeRate: 0.1675,
        // The New York page offers a location selector (Outside NYC /
        // New York City resident / Yonkers resident) because the city
        // tax is a full second schedule, not a single rate.
        hasLocationSelect: true,
        // NY Paid Family Leave (PFL), paidfamilyleave.ny.gov and the
        // DFS 2026 premium-rate decision: the employee contribution
        // for 2026 is 0.432% of gross wages, capped at a maximum
        // annual employee contribution of $411.91. An employee
        // insurance deduction, not an income tax — the engine returns
        // it as its own line ("pfl"), like CA SDI and PA UC.
        pflRate: 0.00452,
        pflCap: 451.81,
        hasPfl: true
        // Not modelled (disclosed on the page): the $1,000 dependent
        // exemption, the benefit recapture / tax computation
        // worksheets above $107,650 of NY AGI, the NYC school tax
        // credit, and the statutory disability (DBL) employee
        // contribution (0.5% of wages, max $0.60/week, often paid by
        // the employer).
      },
      WA: {
        code: "WA",
        name: "Washington",
        incomeTax: false, // Washington has NO state income tax
        flatNote: "No state income tax",
        // WA Cares Fund (wacaresfund.wa.gov; ESD): the long-term care
        // premium is 0.58% of ALL gross wages, paid entirely by the
        // employee, with NO wage cap. It is an employee insurance
        // premium, not an income tax, so the engine returns it as its
        // own line ("waCares"), like CA SDI and PA UC. Workers with
        // an ESD-approved exemption do not pay it (not modelled —
        // disclosed on the Washington page), and an employer may
        // elect to pay it on the employee's behalf.
        waCaresRate: 0.0058,
        hasWaCares: true,
        // Washington Paid Leave (Paid Family & Medical Leave), ESD
        // (paidleave.wa.gov): the total premium for 2026 is 1.13% of
        // gross wages up to the Social Security cap ($184,500 for
        // 2026). The employee share is 71.43% of the premium — an
        // effective 0.8072% of wages — and is the amount normally
        // withheld from the paycheck; employers with 50+ employees
        // pay the other 28.57%, and any employer may pay some or all
        // of the employee share instead (not modelled — disclosed on
        // the Washington page). An employee insurance premium, not an
        // income tax, so the engine returns it as its own line
        // ("waPaidLeave").
        paidLeaveRate: 0.012,
        paidLeaveEmployeeShare: 0.707,
        paidLeaveWageCap: 192300,
        hasPaidLeave: true
        // No local income tax anywhere in Washington (Seattle's
        // payroll expense tax is paid by employers, not withheld
        // from employees), and no standard-deduction style state tax
        // of any kind.
      },
      AZ: {
        code: "AZ",
        name: "Arizona",
        incomeTax: true,
        // Arizona 2026 (ADOR withholding page; A.R.S. 43-1011-era
        // flat-rate law, in force since tax year 2023): a FLAT 2.5%
        // rate on Arizona taxable income — income after pre-tax
        // deductions minus the Arizona standard deduction:
        // $16,100 single / married filing separately, $32,200
        // married filing jointly, $24,150 head of household
        // (A.R.S. 43-1041, indexed in the same manner as the
        // federal deduction; 2026 figures confirmed against
        // multiple 2026 sources on 2026-11-27). Arizona starts
        // from federal AGI, so 401(k)-style pre-tax deductions
        // DO reduce Arizona taxable income, exactly like Georgia.
        // The $125-per-dependent tax credit ($25 for dependents
        // 17 or older) and the 2026 charitable increase to the
        // standard deduction (capped at $1,000 single / $2,000
        // joint) are NOT modelled — disclosed on the Arizona page.
        rate: 0.025,
        standardDeduction: {
          single: 16600,
          married: 33200, // married filing jointly
          head: 24925 // head of household
        }
        // No local wage income tax anywhere in Arizona (no city
        // or county income tax is withheld from wages), no SDI
        // and no state paid-leave premium.
      },
      VA: {
        code: "VA",
        name: "Virginia",
        incomeTax: true,
        // Virginia 2026 (Va. Code § 58.1-320; 2026 Form 760ES tax rate
        // schedule; VA Tax Employer Withholding Instructions, Rev.
        // 10/26): four brackets — 2% on the first $3,000 of taxable
        // income, 3% on $3,001–$5,000, 5% on $5,001–$17,000 and 5.75%
        // above $17,000 — the SAME ladder for every filing status
        // (brackets unchanged since 1990). Applied to income after
        // pre-tax deductions minus the Virginia standard deduction
        // and the $930 personal exemption per exemption.
        standardDeduction: {
          single: 9200,
          married: 18400, // married filing jointly
          head: 9200 // head of household
        },
        brackets: {
          single: [
            [3000, 0.02], [5000, 0.03], [17000, 0.05], [Infinity, 0.0575]
          ],
          married: [
            [3000, 0.02], [5000, 0.03], [17000, 0.05], [Infinity, 0.0575]
          ],
          head: [
            [3000, 0.02], [5000, 0.03], [17000, 0.05], [Infinity, 0.0575]
          ]
        },
        // Personal exemption, Va. Code § 58.1-322.03: $930 per
        // exemption (yourself, spouse, each dependent); $800 extra
        // each for age 65+ / blind. Exemption counts mirror the Ohio
        // and California models on this site: single 1, married
        // filing jointly 2, head of household 1. Dependent
        // exemptions are NOT modelled (the engine has no dependents
        // input for state tax), nor are the age 65+ / blind
        // exemptions or the age deduction.
        exemptionAllowance: 930,
        exemptionCount: { single: 1, married: 2, head: 1 }
        // No local wage income tax anywhere in Virginia (Va. Code
        // § 58.1-300 — no locality may impose a tax on incomes), no
        // SDI and no state paid-leave premium.
      },
      NC: {
        code: "NC",
        name: "North Carolina",
        incomeTax: true,
        // North Carolina 2026 (NCDOR Tax Rate Schedules; N.C.G.S.
        // § 105-153.7 and § 105-153.5): a FLAT 3.99% rate on North
        // Carolina taxable income for tax years after 2025 — down
        // from 4.25% in 2025 and 4.5% in 2024 under Session Law
        // 2023-134; further step-downs toward a 2.49% floor depend
        // on state revenue triggers. Applied to income after
        // pre-tax deductions minus the North Carolina standard
        // deduction: $12,750 single / married filing separately,
        // $25,500 married filing jointly, $19,125 head of
        // household — set by statute (N.C.G.S. § 105-153.5(a)(1)),
        // unchanged since 2022, and NOT the federal amounts.
        // North Carolina starts from federal AGI, so 401(k)-style
        // pre-tax deductions DO reduce North Carolina taxable
        // income, exactly like Georgia, Arizona and Virginia.
        // North Carolina has NO personal exemption; instead it
        // allows a child deduction of up to $3,000 per qualifying
        // child (N.C.G.S. § 105-153.5(a1)), phased down as AGI
        // rises — NOT modelled here (consistent with the dependent
        // amounts on the Georgia and New York pages). Also not
        // modelled: Form NC-4 withholding (4.09% — the rate plus a
        // 0.10-point cushion — on wages minus the standard
        // deduction and $2,500 per NC-4 allowance), North Carolina
        // itemized deductions (limited to a few categories) and
        // the proposed-but-not-enacted $13,000 standard deduction
        // (the enacted figure is $12,750). North Carolina has not
        // adopted the 2025–2028 federal deductions for tips and
        // overtime premium pay — tips and overtime are taxed in
        // full.
        rate: 0.0349,
        standardDeduction: {
          single: 12750,
          married: 25500, // married filing jointly
          head: 19125 // head of household
        }
        // No local wage income tax anywhere in North Carolina (no
        // city or county income tax is withheld from wages), no
        // SDI and no state paid-leave premium.
      },
      NJ: {
        code: "NJ",
        name: "New Jersey",
        incomeTax: true,
        // New Jersey 2026 (NJ Division of Taxation rate schedules,
        // "2020 and After"; 2026 NJ-1040-ES instructions): TWO
        // progressive tables, unchanged since 2020, not indexed.
        // Table A — single / married filing separately: 7 brackets.
        // Table B — married filing jointly / head of household /
        // qualifying surviving spouse: 8 brackets (the extra 2.45%
        // bracket at $50,000–$70,000). Brackets are [upper limit of
        // taxable income, marginal rate]; the last bracket has no
        // upper limit. "single" on this site is also how married
        // filing separately is modelled (Table A), and "head" uses
        // Table B with ONE personal exemption (below).
        brackets: {
          single: [
            [20000, 0.014], [35000, 0.0175], [40000, 0.035],
            [75000, 0.05525], [500000, 0.0637], [1000000, 0.0897],
            [Infinity, 0.1075]
          ],
          married: [
            [20000, 0.014], [50000, 0.0175], [70000, 0.0245],
            [80000, 0.035], [150000, 0.05525], [500000, 0.0637],
            [1000000, 0.0897], [Infinity, 0.1075]
          ],
          head: [
            [20000, 0.014], [50000, 0.0175], [70000, 0.0245],
            [80000, 0.035], [150000, 0.05525], [500000, 0.0637],
            [1000000, 0.0897], [Infinity, 0.1075]
          ]
        },
        // New Jersey has NO standard deduction. Instead a personal
        // exemption of $1,000 per filer is subtracted before the
        // rates apply: $1,000 single / head of household, $2,000
        // married filing jointly (exemption counts mirror the Ohio,
        // California, Illinois and Virginia models on this site).
        // The $1,500 dependent exemption (+$1,000 in college), the
        // extra $1,000 age 65+ / blind exemptions and the $6,000
        // veteran exemption are NOT modelled.
        exemptionAllowance: 1000,
        exemptionCount: { single: 1, married: 2, head: 1 },
        // No New Jersey tax at all when New Jersey gross income
        // (gross wages minus 401(k)-style pre-tax deferrals, which
        // New Jersey excludes under N.J.S.A. 54A:6-21) is at or
        // below $10,000 single / married filing separately, or
        // $20,000 married filing jointly / head of household.
        noTaxThreshold: { single: 10000, married: 20000, head: 20000 },
        // Employee UI + Workforce Development / Supplemental
        // Workforce (NJDOL): 0.425% combined (0.3825% UI + 0.0425%
        // WF/SWF) on the first $44,800 of gross wages — maximum
        // $190.40 a year. An employee payroll deduction, not an
        // income tax, so the engine returns it as its own line
        // ("njUi"). Charged on gross wages: 401(k) deferrals do
        // not reduce it.
        uiRate: 0.00425,
        uiWageBase: 46400,
        hasNjUi: true,
        // Employee Temporary Disability Insurance, TDI (NJDOL):
        // 0.19% of gross wages up to $171,100 — maximum $325.09 a
        // year for 2026 (0.23% in 2025). Own line ("njTdi").
        tdiRate: 0.0024,
        tdiWageBase: 177100,
        hasNjTdi: true,
        // Employee Family Leave Insurance, FLI (NJDOL): 0.23% of
        // gross wages up to $171,100 — maximum $393.53 a year for
        // 2026 (0.33% in 2025), funded entirely by employees. Own
        // line ("njFli").
        fliRate: 0.0024,
        fliWageBase: 177100,
        hasNjFli: true
        // No local wage income tax anywhere in New Jersey.
      },
      MI: {
        code: "MI",
        name: "Michigan",
        incomeTax: true,
        // Michigan 2026 (Michigan Department of Treasury, Form 446,
        // "2026 Michigan Income Tax Withholding Guide"; MCL 206.51):
        // a FLAT 4.25% rate on Michigan taxable income — Michigan
        // has no brackets and NO standard deduction. Instead, each
        // personal / dependency exemption shelters $5,900 of income
        // in 2026 ($5,800 in 2025; the amount is indexed for
        // inflation each year). Michigan starts from federal AGI,
        // so 401(k)-style pre-tax deductions DO reduce Michigan
        // taxable income. Exemption counts mirror the Illinois and
        // Virginia models on this site: single 1, married filing
        // jointly 2, head of household 1. Dependent exemptions
        // ($5,900 each) and the special exemptions (deaf, blind,
        // disabled — $3,400) are NOT modelled. Form MI-W4
        // withholding applies the same 4.25% rate to compensation
        // after the exemption allowance claimed on the MI-W4.
        rate: 0.0425,
        exemptionAllowance: 5900,
        exemptionCount: { single: 1, married: 2, head: 1 },
        // Michigan DOES have city income taxes: 24 cities levy one
        // (Detroit 2.4% for residents / 1.2% for nonresidents,
        // Grand Rapids 1.5% / 0.75%, Lansing 1% / 0.5%, Flint 1% /
        // 0.5%, Pontiac 1% / 0.5%, Saginaw 1.5% / 0.75%, among
        // others; each city also allows a small exemption of its
        // own, e.g. Detroit $600 — not modelled). Like Ohio, the
        // rate varies by where you live and work, so the Michigan
        // page offers the same optional local tax rate % input
        // (default 0), charged on gross wages.
        hasLocalTaxInput: true
        // No SDI and no state paid-leave premium in Michigan.
      },
      OR: {
        code: "OR",
        name: "Oregon",
        incomeTax: true,
        // Oregon 2026 (Oregon Department of Revenue, "Oregon
        // Withholding Tax Formulas", Publication 150-206-436,
        // Rev. 12-31-25, effective January 1, 2026; standard
        // deduction confirmed in the DOR 2026 Combined Payroll Tax
        // Report instructions): four brackets — 4.75% / 6.75% /
        // 8.75% / 9.9% — indexed for inflation. Single filers (and
        // married filing separately) use the narrow chart; married
        // filing jointly AND head of household use the SAME wide
        // chart (Oregon does not give head of household its own
        // bracket schedule). Brackets are [upper limit of taxable
        // income, marginal rate]; the last has no upper limit.
        standardDeduction: {
          single: 2910,
          married: 5820, // married filing jointly
          head: 4685 // head of household
        },
        brackets: {
          single: [
            [4550, 0.0475], [11400, 0.0675], [125000, 0.0875],
            [Infinity, 0.099]
          ],
          married: [
            [9100, 0.0475], [22800, 0.0675], [250000, 0.0875],
            [Infinity, 0.099]
          ],
          head: [
            [9100, 0.0475], [22800, 0.0675], [250000, 0.0875],
            [Infinity, 0.099]
          ]
        },
        // Oregon's signature feature: a SUBTRACTION for federal
        // income tax. Oregon taxable income is reduced by the
        // federal income tax liability, up to a cap of $8,750 for
        // 2026 ($8,500 in 2025; ORS 316.695). The cap steps DOWN as
        // federal AGI rises and reaches $0 at $145,000 single /
        // married filing separately and $290,000 married filing
        // jointly / head of household (Pub. 150-206-436):
        //   single:  full $8,750 under $125,000 of AGI, then
        //   $7,000 / $5,250 / $3,500 / $1,750 in $5,000 steps.
        //   married & head: the same amounts in $10,000 steps from
        //   $250,000. The steps below are [AGI ceiling, cap].
        federalSubtractionSteps: {
          single: [
            [125000, 8750], [130000, 7000], [135000, 5250],
            [140000, 3500], [145000, 1750], [Infinity, 0]
          ],
          married: [
            [250000, 8750], [260000, 7000], [270000, 5250],
            [280000, 3500], [290000, 1750], [Infinity, 0]
          ],
          head: [
            [250000, 8750], [260000, 7000], [270000, 5250],
            [280000, 3500], [290000, 1750], [Infinity, 0]
          ]
        },
        // Personal exemption CREDIT (ORS 316.085): $263 per
        // exemption for 2026 ($256 in 2025), subtracted from the
        // tax itself, never below $0. Exemption counts mirror the
        // California model on this site: single 1, married filing
        // jointly 2, head of household 1; dependent credits are
        // NOT modelled. The credit is not allowed at all when
        // federal AGI is over $100,000 (single / married filing
        // separately) or $200,000 (married filing jointly / head
        // of household) — the engine applies this cut-off to the
        // income proxy (gross minus pre-tax deductions).
        exemptionCreditPerExemption: 263,
        exemptionCount: { single: 1, married: 2, head: 1 },
        exemptionCreditAgiLimit: { single: 100000, married: 200000, head: 200000 },
        // Oregon statewide transit tax (ORS 320.550; Oregon DOR,
        // "Statewide Transit Tax"): one-tenth of 1% (0.1%) of
        // wages, withheld from every Oregon paycheck since July 1,
        // 2018, with NO wage cap. It is a payroll tax, not an
        // income tax, so the engine returns it as its own line
        // ("orTransit"), like WA Cares. Modelled on gross wages,
        // like the other payroll lines on this site. The TriMet
        // (Portland area, 0.8237% for 2026) and Lane Transit
        // District payroll taxes are paid by EMPLOYERS, never
        // withheld from employees — disclosed on the page, not
        // modelled.
        transitRate: 0.001,
        hasOrTransit: true,
        // Paid Leave Oregon (Oregon Employment Department,
        // paidleave.oregon.gov; 2026 contribution rates): the
        // total contribution for 2026 is 1.0% of gross wages up to
        // the Social Security wage base ($184,500 for 2026).
        // Employees pay 60% of the contribution — an effective
        // 0.6% of wages — and employers with 25+ employees pay
        // the other 40%; an employer may pay some or all of the
        // employee share (not modelled — disclosed on the page).
        // An employee payroll deduction, not an income tax, so
        // the engine returns it as its own line ("orPaidLeave"),
        // like WA Paid Leave.
        paidLeaveRate: 0.01,
        paidLeaveEmployeeShare: 0.6,
        paidLeaveWageCap: 192300,
        hasOrPaidLeave: true
        // Oregon has no local income tax on wages for employees
        // (the Portland / Multnomah County income taxes apply to
        // high earners via their own returns, not paycheck
        // withholding — see the Oregon page) and no sales tax.
      },
      MD: {
        code: "MD",
        name: "Maryland",
        incomeTax: true,
        // Maryland 2026 (Comptroller of Maryland, "2026 Employer
        // Withholding Guide", Rev. Dec 2025; Central Payroll Bureau
        // memo "Payroll Changes Effective January 1, 2026";
        // Md. Code, Tax-General §10-207, §10-211, §10-217 and
        // §10-906): TEN brackets from 2% to 6.5% — the 2025 Budget
        // Reconciliation and Financing Act (HB 352, Ch. 604) added
        // the two top brackets (6.25% over $500,000 single /
        // $600,000 joint; 6.5% over $1,000,000 / $1,200,000) and
        // replaced the old percentage-of-income standard deduction
        // with FLAT amounts, indexed for inflation from 2026 under
        // §10-217(c): $3,400 single / married filing separately and
        // $6,850 married filing jointly / head of household for
        // 2026 (the un-indexed statutory bases are $3,350 / $6,700;
        // the indexed joint figure is the one returned by the
        // Comptroller's official 2026 estimated tax calculator).
        // Maryland starts from federal AGI, so 401(k)-style
        // pre-tax deductions DO reduce Maryland taxable income.
        // Brackets are [upper limit of taxable income, marginal
        // rate]; the last has no upper limit. Married filing
        // jointly and head of household use the SAME wide chart
        // (Tax Rate Schedule II).
        standardDeduction: {
          single: 3400,
          married: 6850, // married filing jointly
          head: 6850 // head of household
        },
        brackets: {
          single: [
            [1000, 0.02], [2000, 0.03], [3000, 0.04],
            [100000, 0.0475], [125000, 0.05], [150000, 0.0525],
            [250000, 0.055], [500000, 0.0575], [1000000, 0.0625],
            [Infinity, 0.065]
          ],
          married: [
            [1000, 0.02], [2000, 0.03], [3000, 0.04],
            [150000, 0.0475], [175000, 0.05], [225000, 0.0525],
            [300000, 0.055], [600000, 0.0575], [1200000, 0.0625],
            [Infinity, 0.065]
          ],
          head: [
            [1000, 0.02], [2000, 0.03], [3000, 0.04],
            [150000, 0.0475], [175000, 0.05], [225000, 0.0525],
            [300000, 0.055], [600000, 0.0575], [1200000, 0.0625],
            [Infinity, 0.065]
          ]
        },
        // Personal exemption: $3,200 per exemption (Tax-General
        // §10-211), REDUCED as federal AGI rises — $1,600 per
        // exemption, then $800, then $0 — in steps that differ by
        // filing status (Comptroller's 2026 estimated tax
        // worksheet, Form PVW; Central Payroll Bureau memo of
        // Jan 16, 2026). The steps below are [federal AGI ceiling,
        // exemption amount per exemption]; the engine applies them
        // to the income proxy (gross minus pre-tax deductions).
        // Exemption counts mirror the other states on this site:
        // single 1, married filing jointly 2, head of household 1.
        // Dependent exemptions ($3,200 each, under the same
        // phase-out) and the extra $1,000 age 65+ / blind
        // exemptions (which do NOT phase out) are NOT modelled.
        personalExemption: 3200,
        exemptionCount: { single: 1, married: 2, head: 1 },
        exemptionPhaseout: {
          single: [
            [100000, 3200], [125000, 1600], [150000, 800],
            [Infinity, 0]
          ],
          married: [
            [150000, 3200], [175000, 1600], [200000, 800],
            [Infinity, 0]
          ],
          head: [
            [150000, 3200], [175000, 1600], [200000, 800],
            [Infinity, 0]
          ]
        },
        // County income tax (Tax-General §10-103; CY 2026 rates
        // published by the Maryland Department of Legislative
        // Services from Comptroller data, "Local Income Tax Rates
        // in Maryland"): EVERY Maryland county — and Baltimore
        // City, a county-equivalent — levies its own income tax on
        // the SAME Maryland taxable income as the state tax, at
        // the rate of the county of RESIDENCE (not workplace).
        // Rates run from 2.25% (Worcester) to 3.30% (Dorchester
        // and Kent). Two counties are graduated instead of flat
        // (Comptroller's 2026 local withholding memo, Feb 4,
        // 2026): Anne Arundel applies three MARGINAL brackets,
        // while Frederick applies ONE flat rate — chosen by the
        // size of the Maryland taxable income — to all of it.
        // The engine returns the county tax as its own line
        // ("county"). The Maryland page offers a county selector,
        // defaulting to Montgomery County (3.20% — the most
        // populous county). Maryland's FAMLI paid-leave program
        // does NOT appear here: contributions only begin on
        // January 1, 2027 (0.9% total, up to 0.45% withheld from
        // employees), so there is no 2026 deduction line.
        hasCountySelect: true,
        famliRate: 0.0045,
        famliWageCap: 192300,
        famliLabel: "Maryland FAMLI (0.45%)",
        hasFamli: true,
        defaultCounty: "montgomery",
        counties: [
          { code: "allegany", name: "Allegany County", rate: 0.032 },
          { code: "anne-arundel", name: "Anne Arundel County", brackets: {
            single: [[50000, 0.027], [400000, 0.0294], [Infinity, 0.032]],
            married: [[75000, 0.027], [480000, 0.0294], [Infinity, 0.032]],
            head: [[75000, 0.027], [480000, 0.0294], [Infinity, 0.032]]
          } },
          { code: "baltimore-city", name: "Baltimore City", rate: 0.032 },
          { code: "baltimore-county", name: "Baltimore County", rate: 0.032 },
          { code: "calvert", name: "Calvert County", rate: 0.032 },
          { code: "caroline", name: "Caroline County", rate: 0.032 },
          { code: "carroll", name: "Carroll County", rate: 0.0303 },
          { code: "cecil", name: "Cecil County", rate: 0.0274 },
          { code: "charles", name: "Charles County", rate: 0.0303 },
          { code: "dorchester", name: "Dorchester County", rate: 0.033 },
          { code: "frederick", name: "Frederick County", flatRateByIncome: {
            single: [[25000, 0.0225], [50000, 0.0275], [150000, 0.0296], [Infinity, 0.032]],
            married: [[25000, 0.0225], [100000, 0.0275], [250000, 0.0296], [Infinity, 0.032]],
            head: [[25000, 0.0225], [100000, 0.0275], [250000, 0.0296], [Infinity, 0.032]]
          } },
          { code: "garrett", name: "Garrett County", rate: 0.0265 },
          { code: "harford", name: "Harford County", rate: 0.0306 },
          { code: "howard", name: "Howard County", rate: 0.032 },
          { code: "kent", name: "Kent County", rate: 0.033 },
          { code: "montgomery", name: "Montgomery County", rate: 0.032 },
          { code: "prince-georges", name: "Prince George's County", rate: 0.032 },
          { code: "queen-annes", name: "Queen Anne's County", rate: 0.032 },
          { code: "st-marys", name: "St. Mary's County", rate: 0.032 },
          { code: "somerset", name: "Somerset County", rate: 0.032 },
          { code: "talbot", name: "Talbot County", rate: 0.024 },
          { code: "washington", name: "Washington County", rate: 0.0295 },
          { code: "wicomico", name: "Wicomico County", rate: 0.032 },
          { code: "worcester", name: "Worcester County", rate: 0.0225 }
        ]
      },
      IN: {
        code: "IN",
        name: "Indiana",
        incomeTax: true,
        // Indiana 2026 (Indiana Department of Revenue, "Rates,
        // Fees & Penalties", in.gov/dor; Departmental Notice #1,
        // effective Oct. 1, 2026, R47/10-26): a FLAT 2.95% state
        // rate for 2026. NOTE: the rate schedule enacted by
        // HEA 1001 (2023) says 3.00% for 2026, but the DOR — the
        // taxing authority — publishes 2.95% and works its DN#1
        // withholding example at .0295 (the SEA 417 / HEA 1427
        // revenue trigger cut the rate early); most secondary
        // calculators still show the stale 3.00%. The rate falls
        // to 2.90% for 2027 if the trigger holds. Indiana has NO
        // standard deduction: Indiana AGI is federal AGI minus
        // exemptions. The personal exemption is $1,000 per
        // exemption per year (Form WH-4, line 5; DN#1 Table A:
        // $38.46 bi-weekly per exemption). Indiana starts from
        // federal AGI, so 401(k)-style pre-tax deductions DO
        // reduce Indiana taxable income. Exemption counts mirror
        // the other states on this site: single 1, married filing
        // jointly 2, head of household 1. The additional dependent
        // exemptions ($1,500 each, DN#1 Table B), the supplemental
        // first-time dependent exemption ($1,500) and the
        // adopted-child exemption ($3,000 each, Table C) are NOT
        // modelled.
        rate: 0.029,
        exemptionAllowance: 1000,
        exemptionCount: { single: 1, married: 2, head: 1 },
        // County income tax — Indiana's Local Income Tax (LIT)
        // (DN#1 county rate table, effective Oct. 1, 2026): ALL
        // 92 counties levy one, on the SAME Indiana AGI as the
        // state tax (the DN#1 worked example applies the county
        // rate to the same taxable income), at the rate of the
        // county of RESIDENCE on January 1 — or, for someone who
        // lives out of state on January 1, of the county of
        // principal work. Rates run from 0.50% (Porter) to 3.00%
        // (Randolph) and may change in January and October (only
        // Boone, 1.71%, carries an asterisk in the Oct. 2026
        // notice — changed since Jan. 1, 2026). The engine
        // returns the county tax as its own line ("county"). The
        // Indiana page offers a county selector, defaulting to
        // Marion County (2.02% — Indianapolis, the most populous
        // county).
        hasCountySelect: true,
        defaultCounty: "marion",
        counties: [
          { code: "adams", name: "Adams County", rate: 0.016 },
          { code: "allen", name: "Allen County", rate: 0.0159 },
          { code: "bartholomew", name: "Bartholomew County", rate: 0.0175 },
          { code: "benton", name: "Benton County", rate: 0.0179 },
          { code: "blackford", name: "Blackford County", rate: 0.025 },
          { code: "boone", name: "Boone County", rate: 0.0171 },
          { code: "brown", name: "Brown County", rate: 0.025234 },
          { code: "carroll", name: "Carroll County", rate: 0.024733 },
          { code: "cass", name: "Cass County", rate: 0.0295 },
          { code: "clark", name: "Clark County", rate: 0.02 },
          { code: "clay", name: "Clay County", rate: 0.0235 },
          { code: "clinton", name: "Clinton County", rate: 0.0265 },
          { code: "crawford", name: "Crawford County", rate: 0.0165 },
          { code: "daviess", name: "Daviess County", rate: 0.015 },
          { code: "dearborn", name: "Dearborn County", rate: 0.014 },
          { code: "decatur", name: "Decatur County", rate: 0.0245 },
          { code: "dekalb", name: "DeKalb County", rate: 0.0213 },
          { code: "delaware", name: "Delaware County", rate: 0.015 },
          { code: "dubois", name: "Dubois County", rate: 0.012 },
          { code: "elkhart", name: "Elkhart County", rate: 0.02 },
          { code: "fayette", name: "Fayette County", rate: 0.0282 },
          { code: "floyd", name: "Floyd County", rate: 0.0189 },
          { code: "fountain", name: "Fountain County", rate: 0.021 },
          { code: "franklin", name: "Franklin County", rate: 0.017 },
          { code: "fulton", name: "Fulton County", rate: 0.0288 },
          { code: "gibson", name: "Gibson County", rate: 0.013 },
          { code: "grant", name: "Grant County", rate: 0.0275 },
          { code: "greene", name: "Greene County", rate: 0.0235 },
          { code: "hamilton", name: "Hamilton County", rate: 0.011 },
          { code: "hancock", name: "Hancock County", rate: 0.0194 },
          { code: "harrison", name: "Harrison County", rate: 0.01 },
          { code: "hendricks", name: "Hendricks County", rate: 0.017 },
          { code: "henry", name: "Henry County", rate: 0.0202 },
          { code: "howard", name: "Howard County", rate: 0.0235 },
          { code: "huntington", name: "Huntington County", rate: 0.0195 },
          { code: "jackson", name: "Jackson County", rate: 0.021 },
          { code: "jasper", name: "Jasper County", rate: 0.02864 },
          { code: "jay", name: "Jay County", rate: 0.025 },
          { code: "jefferson", name: "Jefferson County", rate: 0.0103 },
          { code: "jennings", name: "Jennings County", rate: 0.025 },
          { code: "johnson", name: "Johnson County", rate: 0.014 },
          { code: "knox", name: "Knox County", rate: 0.017 },
          { code: "kosciusko", name: "Kosciusko County", rate: 0.01 },
          { code: "lagrange", name: "LaGrange County", rate: 0.0165 },
          { code: "lake", name: "Lake County", rate: 0.015 },
          { code: "laporte", name: "LaPorte County", rate: 0.0145 },
          { code: "lawrence", name: "Lawrence County", rate: 0.0175 },
          { code: "madison", name: "Madison County", rate: 0.0225 },
          { code: "marion", name: "Marion County", rate: 0.0202 },
          { code: "marshall", name: "Marshall County", rate: 0.0125 },
          { code: "martin", name: "Martin County", rate: 0.025 },
          { code: "miami", name: "Miami County", rate: 0.0254 },
          { code: "monroe", name: "Monroe County", rate: 0.0214 },
          { code: "montgomery", name: "Montgomery County", rate: 0.0265 },
          { code: "morgan", name: "Morgan County", rate: 0.0272 },
          { code: "newton", name: "Newton County", rate: 0.01 },
          { code: "noble", name: "Noble County", rate: 0.0175 },
          { code: "ohio", name: "Ohio County", rate: 0.02 },
          { code: "orange", name: "Orange County", rate: 0.0175 },
          { code: "owen", name: "Owen County", rate: 0.025 },
          { code: "parke", name: "Parke County", rate: 0.0265 },
          { code: "perry", name: "Perry County", rate: 0.014 },
          { code: "pike", name: "Pike County", rate: 0.012 },
          { code: "porter", name: "Porter County", rate: 0.005 },
          { code: "posey", name: "Posey County", rate: 0.0145 },
          { code: "pulaski", name: "Pulaski County", rate: 0.0285 },
          { code: "putnam", name: "Putnam County", rate: 0.023 },
          { code: "randolph", name: "Randolph County", rate: 0.03 },
          { code: "ripley", name: "Ripley County", rate: 0.0238 },
          { code: "rush", name: "Rush County", rate: 0.0215 },
          { code: "st-joseph", name: "St. Joseph County", rate: 0.0175 },
          { code: "scott", name: "Scott County", rate: 0.0216 },
          { code: "shelby", name: "Shelby County", rate: 0.017 },
          { code: "spencer", name: "Spencer County", rate: 0.008 },
          { code: "starke", name: "Starke County", rate: 0.0171 },
          { code: "steuben", name: "Steuben County", rate: 0.0199 },
          { code: "sullivan", name: "Sullivan County", rate: 0.017 },
          { code: "switzerland", name: "Switzerland County", rate: 0.0145 },
          { code: "tippecanoe", name: "Tippecanoe County", rate: 0.0128 },
          { code: "tipton", name: "Tipton County", rate: 0.026 },
          { code: "union", name: "Union County", rate: 0.0275 },
          { code: "vanderburgh", name: "Vanderburgh County", rate: 0.0125 },
          { code: "vermillion", name: "Vermillion County", rate: 0.015 },
          { code: "vigo", name: "Vigo County", rate: 0.02 },
          { code: "wabash", name: "Wabash County", rate: 0.029 },
          { code: "warren", name: "Warren County", rate: 0.0212 },
          { code: "warrick", name: "Warrick County", rate: 0.01 },
          { code: "washington", name: "Washington County", rate: 0.02 },
          { code: "wayne", name: "Wayne County", rate: 0.0125 },
          { code: "wells", name: "Wells County", rate: 0.021 },
          { code: "white", name: "White County", rate: 0.0232 },
          { code: "whitley", name: "Whitley County", rate: 0.016829 }
        ]
      },
      CO: {
        code: "CO",
        name: "Colorado",
        incomeTax: true,
        // Colorado 2026 (CRS § 39-22-104; Colorado Legislative
        // Council Staff): a FLAT 4.40% of FEDERAL TAXABLE income.
        // Colorado starts from the federal figure, so there is no
        // separate state standard deduction and no personal
        // exemption — the engine applies the rate to the federal
        // taxable income it has already computed. No TABOR rate cut
        // for 2026. No city or county income tax in Colorado.
        brackets: {
          single: [[25000,0.037],[100000,0.042],[500000,0.044],[750000,0.074],[1000000,0.079],[Infinity,0.084]],
          married: [[25000,0.037],[100000,0.042],[500000,0.044],[750000,0.074],[1000000,0.079],[Infinity,0.084]],
          head: [[25000,0.037],[100000,0.042],[500000,0.044],[750000,0.074],[1000000,0.079],[Infinity,0.084]]
        },
        // Colorado FAMLI (paid family and medical leave insurance,
        // CDLE FAMLI Division): the 2026 premium is 0.88% of wages
        // in total (SB 25-144); the EMPLOYEE share — the part
        // withheld from the paycheck — is 0.44% of gross wages up
        // to the $184,500 Social Security wage base. An employee
        // payroll premium, not an income tax, so the engine returns
        // it as its own line ("coFamli"), like WA Paid Leave. Most
        // secondary calculators still print the stale pre-2026
        // employee share of 0.45% — NOT used. Employers with fewer
        // than 10 employees owe no employer share but must still
        // withhold the employee share; an employer may pay the
        // employee share as a perk (not modelled).
        famliRate: 0.0043,
        famliLabel: "Colorado FAMLI (0.43%)",
        famliWageCap: 192300,
        hasFamli: true
      },
      UT: {
        code: "UT",
        name: "Utah",
        incomeTax: true,
        // Utah 2026 (Utah Code § 59-10-104, as amended by S.B. 60,
        // 2026 General Session): a FLAT 4.45% of Utah taxable
        // income — federal AGI minus the FEDERAL standard
        // deduction ($16,100 single / $32,200 married filing
        // jointly / $24,150 head of household), which the engine
        // takes from the federal table. If Utah taxable income is
        // at or below that base deduction the Utah tax is $0
        // (§ 59-10-104.1) — that falls out of the formula. The
        // Tax Commission's tax-rates page still shows the stale
        // 2025 rate of 4.5% — NOT used. The Taxpayer Tax Credit is
        // NOT modelled (2026 amount unconfirmed; disclosed on the
        // Utah page). No local income tax anywhere in Utah.
        rate: 0.0445
      },
      WI: {
        code: "WI",
        name: "Wisconsin",
        incomeTax: true,
        // Wisconsin 2026 (Wisconsin DOR, 2026 Form 1-ES
        // instructions): four brackets. Single and head of
        // household share Schedule A; married filing jointly uses
        // Schedule B. Brackets are [upper limit, marginal rate].
        brackets: {
          single: [
            [15110, 0.035], [51950, 0.044], [332720, 0.053], [Infinity, 0.0765]
          ],
          married: [
            [20150, 0.035], [69260, 0.044], [443630, 0.053], [Infinity, 0.0765]
          ],
          head: [
            [15110, 0.035], [51950, 0.044], [332720, 0.053], [Infinity, 0.0765]
          ]
        },
        // The standard deduction SLIDES with income (it is NOT the
        // maximum for most workers): the maximum below is reduced
        // by the phase-out rate on income over the threshold,
        // floored at $0. Single: $13,960 max, 12% over $20,120
        // ($0 at about $136,453). Married filing jointly: $25,840
        // max, 19.778% over $29,040 ($0 at $159,690). Head of
        // household: $18,030 max, modelled with the single
        // schedule's phase-out parameters (12% over $20,120) — the
        // 1-ES instructions publish the single and joint formulas;
        // the January re-verification should confirm the head of
        // household phase-out against the Form 1 booklet.
        standardDeductionMax: {
          single: 13960,
          married: 25840,
          head: 18030
        },
        standardDeductionPhaseout: {
          single: { threshold: 20120, rate: 0.12 },
          married: { threshold: 29040, rate: 0.19778 },
          head: { threshold: 20120, rate: 0.12 }
        },
        // Personal exemption: $700 for yourself, a spouse and each
        // dependent (plus $250 at age 65+, not modelled). This
        // estimate counts the personal exemptions only — one for a
        // single filer, two for a married couple — the same
        // convention as Indiana and Virginia. Social Security is
        // fully exempt in Wisconsin; there is no local income tax.
        exemptionAllowance: 700,
        exemptionCount: { single: 1, married: 2, head: 1 }
      },
      AL: {
        code: "AL",
        name: "Alabama",
        incomeTax: true,
        // Alabama 2026 (Alabama Department of Revenue, 2026
        // withholding booklet; Code of Alabama § 40-18-5 and
        // § 40-18-15 as amended by Act 2022-297): three brackets —
        // 2% / 4% / 5%, with the 5% top rate starting at just
        // $3,000 of taxable income ($6,000 married filing jointly),
        // thresholds essentially unchanged since 1935. Alabama is
        // one of only three states that let you deduct the FEDERAL
        // income tax you paid — with no cap — and the engine
        // subtracts the federal tax it has already computed (see
        // the engine). Brackets are [upper limit, marginal rate].
        brackets: {
          single: [
            [500, 0.02], [3000, 0.04], [Infinity, 0.05]
          ],
          married: [
            [1000, 0.02], [6000, 0.04], [Infinity, 0.05]
          ],
          head: [
            [500, 0.02], [3000, 0.04], [Infinity, 0.05]
          ]
        },
        // The standard deduction SLIDES DOWN as income rises —
        // the opposite of most states: the maximum below is
        // reduced by the per-step amount for every $500 of income
        // over the threshold, down to the floor. Single: $3,000
        // maximum, $25 per step, $2,500 floor (reached at $35,500
        // of income). Married filing jointly: $8,500 maximum,
        // $175 per step, $5,000 floor. Head of household: $5,200
        // maximum, modelled with the single schedule's step
        // parameters and the $2,500 floor (the January
        // re-verification should confirm the head of household
        // steps against the AL DOR standard deduction chart).
        standardDeductionSlide: {
          single: { max: 3000, floor: 2500, threshold: 25999, stepSize: 500, perStep: 25 },
          married: { max: 8500, floor: 5000, threshold: 25999, stepSize: 500, perStep: 175 },
          head: { max: 5200, floor: 2500, threshold: 25999, stepSize: 500, perStep: 25 }
        },
        // Personal exemption: $1,500 single, $3,000 married
        // filing jointly and head of household. The dependent
        // exemption ($1,000 / $500 / $300 by income tier) is not
        // modelled — the same convention as the other states.
        // Alabama cities may levy an occupational tax (Birmingham
        // 1%, Gadsden 2%, Opelika 1%) — not a state tax and not
        // modelled; the Alabama page discloses it. The Act
        // 2026-604 overtime premium deduction (up to $1,000,
        // 2026–2028) is not modelled either — the modelled pay
        // has no overtime premium.
        exemptionAmounts: {
          single: 1500,
          married: 3000,
          head: 3000
        },
        deductFederalTax: true
      },
      OK: {
        code: "OK",
        name: "Oklahoma",
        incomeTax: true,
        // Oklahoma 2026 (Oklahoma Tax Commission, 2026
        // withholding tables; HB 2764, effective tax year 2026):
        // the old six brackets (0.25%–4.75%) were consolidated
        // into four bands — 0% / 2.5% / 3.5% / 4.5% — and the
        // top rate cut from 4.75% to 4.50%. Married filing
        // jointly and head of household use thresholds exactly
        // double the single ones. Any source still showing
        // 0.25% or 4.75% is printing 2025. Brackets are
        // [upper limit, marginal rate].
        brackets: {
          single: [
            [3750, 0], [4900, 0.025], [7200, 0.035], [Infinity, 0.045]
          ],
          married: [
            [7500, 0], [9800, 0.025], [14400, 0.035], [Infinity, 0.045]
          ],
          head: [
            [7500, 0], [9800, 0.025], [14400, 0.035], [Infinity, 0.045]
          ]
        },
        // Oklahoma's OWN standard deduction (not the federal
        // one): $6,350 single, $12,700 married filing jointly,
        // $9,350 head of household.
        standardDeduction: {
          single: 6350,
          married: 12700,
          head: 9350
        },
        // Personal exemption: $1,000 per filer and per dependent
        // (dependents not modelled — the same convention as the
        // other states). No city or county in Oklahoma levies an
        // income tax. Itemised deductions are capped at $17,000
        // (not modelled — the standard deduction case is).
        exemptionAllowance: 1000,
        exemptionCount: { single: 1, married: 2, head: 1 }
      },
      MA: {
        code: "MA",
        name: "Massachusetts",
        incomeTax: true,
        // Massachusetts 2026 (Massachusetts Department of
        // Revenue; M.G.L. c. 62; Circular M, Income Tax
        // Withholding Tables at 5.0%, effective January 1, 2026):
        // a FLAT 5.00% on wages (8.5% on short-term capital gains
        // and collectibles — not modelled on a salary page).
        // Massachusetts has NO standard deduction — the personal
        // exemption does that job: $4,400 single, $8,800 married
        // filing jointly, $6,800 head of household (dependents
        // +$1,000 each, the $700 age 65+ and $2,200 blindness
        // exemptions — none modelled).
        rate: 0.05,
        exemptionAmounts: {
          single: 4400,
          married: 8800,
          head: 6800
        },
        // The deduction most calculators miss: a worker may
        // deduct the Social Security + Medicare (FICA) tax they
        // paid, up to $2,000 per earner (M.G.L. c. 62
        // § 3B(a)(3); Form 1 lines 11a/11b). At $65,000 the cap
        // binds and the deduction is worth $100 a year of state
        // tax. The engine subtracts min(FICA, $2,000) once — the
        // model has one earner, so a single-earner married
        // couple gets one $2,000 deduction, not two.
        ficaDeductionCap: 2000,
        // Fair Share Amendment surtax: +4% (9% total) on taxable
        // income above the indexed threshold — $1,107,750 for
        // 2026 per most sources (one source gives $1,083,150;
        // January re-verification item). It never touches a
        // modelled paycheck salary.
        surtaxThreshold: 1107750,
        surtaxRate: 0.04,
        // Paid Family and Medical Leave (PFML), Mass. DFML: the
        // EMPLOYEE share for 2026 is 0.46% of wages (family
        // 0.18% + medical 0.28%), on wages up to the $184,500
        // Social Security wage base; the total premium is 0.88%.
        // An employee payroll premium, not an income tax, so the
        // engine returns it as its own line ("maPfml"), like WA
        // Paid Leave and Colorado FAMLI. The family/medical
        // split flips on January 1, 2027 (the total stays
        // 0.88%) — January re-verification item. No city or town
        // in Massachusetts levies an income tax. The rental
        // deduction (50% of rent, max $4,000) is not modelled.
        pfmlRate: 0.0046,
        pfmlWageCap: 192300,
        pfmlLabel: "Massachusetts PFML (0.46%)",
        hasPfml: true
      },
      TN: {
        code: "TN",
        name: "Tennessee",
        incomeTax: false, // Tennessee has NO tax on wages — it never taxed
        // salaries, and the 2014 constitutional amendment (Art. II § 28)
        // now bars any state OR local tax on payroll or earned income.
        // The Hall income tax (1929) covered only interest and dividends
        // and was fully repealed for tax periods beginning on or after
        // January 1, 2021 (Tennessee Department of Revenue). The $400
        // professional privilege tax is paid by the professional directly
        // and is NOT a payroll deduction — and SB0397 ends it for tax
        // years ending after May 31, 2026. State unemployment insurance
        // is employer-paid only. So a Tennessee paycheck has exactly two
        // tax deductions: federal income tax and FICA.
        flatNote: "No state income tax"
      },
      MO: {
        code: "MO",
        name: "Missouri",
        incomeTax: true,
        // Missouri 2026 (Missouri Department of Revenue, 2026 Missouri
        // Withholding Tax Formula, Form 4282 rev. 03-2026; RSMo
        // § 143.011): eight narrow bands, $1,348 wide, from 0% to a
        // 4.7% top rate. The SAME thresholds apply to every filing
        // status — they are NOT doubled for married couples (unlike
        // Oklahoma). The cumulative tax at $9,436 of taxable income is
        // $262.86. The SB 3 (2022) revenue trigger for a further 0.1-point
        // cut toward 4.5% did NOT take effect for 2026 — January
        // re-verification must check the trigger again for 2027.
        // Brackets are [upper limit, marginal rate].
        brackets: {
          single: [
            [1392, 0], [2784, 0.02], [4176, 0.025], [5568, 0.03],
            [6960, 0.035], [8352, 0.04], [9744, 0.045], [Infinity, 0.047]
          ],
          married: [
            [1392, 0], [2784, 0.02], [4176, 0.025], [5568, 0.03],
            [6960, 0.035], [8352, 0.04], [9744, 0.045], [Infinity, 0.047]
          ],
          head: [
            [1392, 0], [2784, 0.02], [4176, 0.025], [5568, 0.03],
            [6960, 0.035], [8352, 0.04], [9744, 0.045], [Infinity, 0.047]
          ]
        },
        // Missouri's standard deduction FOLLOWS THE FEDERAL amount
        // exactly (Missouri conforms): $16,100 single, $32,200 married
        // filing jointly, $24,150 head of household for 2026 — the most
        // generous standard deduction in the region.
        standardDeduction: {
          single: 16600,
          married: 33200, // married filing jointly
          head: 24925 // head of household
        },
        // Personal exemption (Form MO W-4): $2,100 single, $4,200
        // married filing jointly (combined), $3,500 head of household.
        // The extra $1,200 per dependent is not modelled — the same
        // convention as the other states.
        exemptionAmounts: {
          single: 2100,
          married: 4200,
          head: 3500
        },
        // Federal income tax deduction (RSMo § 143.171): Missouri lets
        // you deduct only a PERCENTAGE of your federal income tax, set
        // by your Missouri AGI band, and hard-capped at $5,000 single /
        // $10,000 married filing jointly (head of household uses the
        // single $5,000 cap). It is NOT Alabama's full deduction: at
        // $65,000 the deduction is 15% × $5,620 = $843. The percentage
        // steps down as income rises and reaches 0% above $125,000.
        federalDeductionBands: [
          [25000, 0.35], [50000, 0.25], [100000, 0.15],
          [125000, 0.05], [Infinity, 0]
        ],
        federalDeductionCap: { single: 5000, married: 10000, head: 5000 },
        deductFederalTaxPartial: true,
        // Local earnings taxes: Kansas City 1% and St. Louis 1% are the
        // only two local income taxes in Missouri (state law bars all
        // others), each a flat 1% of gross earnings. They reuse the
        // Ohio/Pennsylvania local-tax machinery: a user-entered % of
        // gross wages, default 0, with 1% presets for both cities.
        // St. Louis employers additionally pay a 0.5% payroll expense
        // tax — employer-paid, NOT withheld, never modelled.
        hasLocalTaxInput: true,
        localDefaultPct: 0,
        localPresets: [
          { label: "Kansas City", rate: 1 },
          { label: "St. Louis", rate: 1 }
        ]
        // Social Security benefits are fully exempt in Missouri (the
        // phase-out completed in 2024) — retirement detail, not part of
        // this salary model. NOTE: Missouri's official WITHHOLDING
        // formula ignores both the federal-tax deduction and the
        // personal exemption; this engine models the annual liability
        // (the MO-1040 result), like every other state on this site.
      },
      NV: {
        code: "NV",
        name: "Nevada",
        incomeTax: false, // Nevada has NO state income tax — never
        // enacted, and the state constitution (Art. 10 § 1(9)) prohibits
        // a tax on the wages or personal income of natural persons. No
        // withholding, no state W-4, no local income tax, and NO
        // employee-side payroll line of any kind: no SDI, no paid-leave
        // premium, no employee unemployment contribution (DETR
        // unemployment insurance is employer-funded). The Modified
        // Business Tax (1.17% of quarterly wages above $50,000 for
        // general business, 1.554% for financial institutions and
        // mining) is an EMPLOYER excise tax under NRS 363B/363A — it is
        // never withheld from a paycheck and must never appear as a
        // deduction line.
        flatNote: "No state income tax"
      },
      MN: {
        code: "MN",
        name: "Minnesota",
        incomeTax: true,
        // Minnesota 2026 (Minnesota Department of Revenue,
        // "Minnesota Income Tax Brackets, Standard Deduction and
        // Dependent Exemption Amounts for Tax Year 2026", December
        // 2025 indexing release; Minn. Stat. § 290.06 and
        // § 290.0123): four brackets — 5.35% / 6.80% / 7.85% /
        // 9.85% — with a SEPARATE schedule for each filing status
        // (thresholds indexed +2.369% for 2026). Minnesota starts
        // from federal AGI, so 401(k)-style pre-tax deductions DO
        // reduce Minnesota taxable income. Its standard deduction
        // is its OWN — $15,300 single / married filing separately,
        // $30,600 married filing jointly, $23,000 head of
        // household — smaller than the federal amounts; copying
        // the federal $16,100 would understate the tax by about
        // $43 a year at $65,000 single. The $5,300 dependent
        // exemption is NOT modelled (the engine has no dependents
        // input for state tax — the same convention as the other
        // states), and neither is the standard-deduction reduction
        // above $244,400 of AGI. No city or county in Minnesota
        // levies an income tax on wages. Brackets are [upper
        // limit of taxable income, marginal rate].
        standardDeduction: {
          single: 15800,
          married: 31600, // married filing jointly
          head: 23750 // head of household
        },
        brackets: {
          single: [
            [34390, 0.0535], [112980, 0.068], [209740, 0.0785],
            [Infinity, 0.0985]
          ],
          married: [
            [50280, 0.0535], [199750, 0.068], [348890, 0.0785],
            [Infinity, 0.0985]
          ],
          head: [
            [42340, 0.0535], [170140, 0.068], [278810, 0.0785],
            [Infinity, 0.0985]
          ]
        },
        // Minnesota Paid Leave (Minnesota DEED, Paid Leave
        // Division): the program starts January 1, 2026. The
        // total premium is 0.88% of wages up to the $184,500
        // Social Security wage base; the employer must pay at
        // least half, so the EMPLOYEE share withheld from the
        // paycheck is UP TO 0.44% — $286.00 a year at $65,000,
        // $811.80 at the cap. This models the standard case, in
        // which the employee share is withheld; an employer may
        // pay some or all of it instead (not modelled —
        // disclosed on the page). Small employers (30 or fewer
        // workers) pay a reduced total premium of 0.66%, but the
        // employee share stays 0.44%. An employee payroll
        // premium, not an income tax, so the engine returns it
        // as its own line ("mnPaidLeave"), like Colorado FAMLI
        // and Massachusetts PFML. Charged on gross wages:
        // 401(k) deferrals do not reduce it.
        mnPaidLeaveRate: 0.0044,
        mnPaidLeaveWageCap: 192300,
        hasMnPaidLeave: true
      },
      IA: {
        code: "IA",
        name: "Iowa",
        incomeTax: true,
        // Iowa 2026 (Iowa Department of Revenue, "IDR Announces
        // 2026 Individual Income Tax and Interest Rates", October
        // 21, 2025; Iowa Code § 422.5 / § 422.5A): a FLAT 3.8% on
        // all Iowa taxable income, every filing status — Senate
        // File 2442 (May 2024) replaced the old graduated
        // brackets (top rate 8.53% in 2022) with the flat rate
        // from January 1, 2025. Any guide still showing Iowa
        // brackets is stale. Iowa starts from FEDERAL TAXABLE
        // INCOME (the IA 1040 begins with federal taxable
        // income), so there is no Iowa standard deduction or
        // personal exemption of its own — the federal standard
        // deduction is already in the base, and the engine
        // applies the rate to the federal taxable income it has
        // already computed, exactly like Colorado. No city or
        // county wage tax is withheld anywhere in Iowa; the
        // school district surtax (up to 20% of the STATE TAX,
        // ~87% of districts levy one) and the EMS surtax in six
        // counties (up to 1% of the state tax) are settled on
        // the annual return, never withheld, and are NOT
        // modelled — disclosed on the page only.
        rate: 0.038
        // No SDI and no state paid-leave premium in Iowa.
        // Retirement income is fully exempt at age 55+ — not
        // modelled on a salary page.
      },
      LA: {
        code: "LA",
        name: "Louisiana",
        incomeTax: true,
        // Louisiana 2026 (Louisiana Department of Revenue,
        // Revenue Information Bulletin No. 25-012, March 7, 2025;
        // RIB 26-019, September 28, 2026; La. R.S. 47:32): a FLAT
        // 3% on all Louisiana taxable income, every filing status
        // — Act 11 of the 2024 Third Extraordinary Session
        // repealed the old graduated brackets (1.85%–4.25%) from
        // January 1, 2025. Louisiana taxable income is Louisiana
        // AGI (for a salary worker, gross pay after pre-tax
        // deductions — Louisiana starts from AGI, so 401(k)-style
        // deferrals DO reduce it) minus the Louisiana standard
        // deduction: $12,838 single / married filing separately
        // and $25,676 married filing jointly / head of household
        // / qualifying surviving spouse for 2026. Those are the
        // RIB 26-019 amounts allowed on the 2026 RETURN, which is
        // what this engine models — NOT the $12,875 / $25,750
        // the 2026 withholding tables (R-1306) were built on (a
        // $37 difference worth $1.11 a year of tax), and NOT the
        // 3.09% withholding rate: paychecks are withheld at 3.09%
        // against the 3.00% liability and the extra 0.09% comes
        // back with the return. There is NO personal exemption —
        // Act 11 also repealed the old extra $1,000 deductions
        // for dependents, age 65+ and blindness. No city or
        // parish may levy a local income tax (barred by the
        // state constitution), and there is no SDI or paid-leave
        // premium.
        rate: 0.03,
        standardDeduction: {
          single: 12838,
          married: 25676, // married filing jointly
          head: 25676 // head of household
        }
      },
      AR: {
        code: "AR",
        name: "Arkansas",
        incomeTax: true,
        // Arkansas 2026 (Arkansas DFA, Withholding Tax Formula
        // effective January 1, 2026, reissued May 29, 2026;
        // Ark. Code Ann. § 26-51-201 as amended by Act 1 /
        // Act 2 of the 2026 First Extraordinary Session): the
        // top rate was CUT from 3.9% to 3.7% in May 2026,
        // retroactive to January 1, 2026 — any calculator
        // still showing 3.9% overstates the tax by about $108
        // a year at $65,000. The standard table below applies
        // to net taxable income up to $94,700 with the SAME
        // thresholds for every filing status, and its first
        // band is taxed at 0% — skipping that band overstates
        // the tax by about $112 a year. Above $94,700 the
        // upper-income table applies instead (see
        // upperIncomeThreshold). Arkansas taxable income is
        // the income proxy (gross minus pre-tax deductions —
        // Arkansas starts from federal AGI, so 401(k)-style
        // deferrals DO reduce it) minus the standard
        // deduction: $2,470 single / head of household /
        // married filing separately, $4,940 married filing
        // jointly (the DFA 2026 withholding-formula figure;
        // the final 2026 AR1000F return figure is flagged for
        // January re-verification). There is NO personal
        // exemption: Arkansas gives a $29 personal tax CREDIT
        // per taxpayer, subtracted from the TAX (not from
        // income), floored at $0; the $29-per-dependent credit
        // and the low-income tax table are not modelled. No
        // city or county income tax anywhere in Arkansas, and
        // no SDI or paid-leave premium.
        standardDeduction: {
          single: 2470,
          married: 4940, // married filing jointly
          head: 2470 // head of household
        },
        brackets: [
          [5599, 0], [11199, 0.02], [15999, 0.03],
          [26399, 0.034], [Infinity, 0.037]
        ],
        // Upper-income table for net taxable income over
        // $94,700: 2% on the first $4,700, then 3.7% on the
        // rest (tax = 3.7% x NTI - $79.90), less a bracket
        // adjustment of $290 that falls $10 per $100 band
        // between $94,701 and $97,600 and is $0 above $97,600.
        upperIncomeThreshold: 94700,
        upperIncomeBase: 4700,
        upperIncomeBaseRate: 0.02,
        topRate: 0.037,
        bracketAdjustment: 290,
        bracketAdjustmentEnd: 97600,
        personalCredit: 29,
        personalCreditCount: { single: 1, married: 2, head: 1 }
      },
      ID: {
        code: "ID",
        name: "Idaho",
        incomeTax: true,
        // Idaho 2026 (Idaho State Tax Commission rate schedule
        // and withholding tables EPB00744, July 23, 2026;
        // Idaho Code § 63-3024 and § 63-3022(j); House
        // Bill 40 of 2025): a FLAT 5.3% — cut from 5.695%
        // retroactive to January 1, 2025, so any source still
        // showing 5.695% (or the older 5.8%) is stale and
        // overstates the tax by about $174 a year at $65,000.
        // Idaho taxable income is the income proxy (gross
        // minus pre-tax deductions — Idaho starts from federal
        // AGI, so 401(k)-style deferrals DO reduce it) minus
        // the standard deduction, which CONFORMS to the
        // federal amount exactly ($16,100 / $32,200 / $24,150
        // for 2026). Then the ZERO BRACKET comes off: the
        // first $4,938 of Idaho taxable income ($9,876 married
        // filing jointly / head of household) is never taxed
        // (§ 63-3024(2), CPI-indexed; the 2026 figure is
        // CPI-computed and flagged for January
        // re-verification against the published Form 40).
        // Skipping the zero bracket overstates the tax by
        // about $262 a year at $65,000. There is no personal
        // exemption, no local income tax and no SDI or
        // paid-leave premium. Idaho withholding ignores the
        // zero bracket, so stubs usually withhold more than
        // the annual liability this engine models.
        rate: 0.053,
        standardDeduction: {
          single: 16600,
          married: 33200, // married filing jointly
          head: 24925 // head of household
        },
        zeroBracket: {
          single: 4938,
          married: 9876, // married filing jointly
          head: 9876 // head of household
        }
      },
      KS: {
        code: "KS",
        name: "Kansas",
        incomeTax: true,
        // Kansas 2026 (Kansas Department of Revenue, Form
        // K-40ES 2026; K.S.A. 79-32,110 / 79-32,119 /
        // 79-32,121; KDOR Notices 25-06 and 26-11): two
        // brackets — 5.2% on the first $23,000 of Kansas
        // taxable income ($46,000 married filing jointly),
        // then 5.58% above. The top rate is 5.58%, NOT the
        // 5.57% some secondary sources print. No SB 269
        // revenue-trigger cut was certified for 2026 or 2027,
        // so the rates stand. Kansas taxable income is the
        // income proxy (gross minus pre-tax deductions —
        // Kansas starts from federal AGI, so 401(k)-style
        // deferrals DO reduce it) minus TWO subtractions,
        // both fixed in statute and NOT inflation-indexed:
        // the standard deduction ($3,605 single / $8,240
        // married filing jointly / $6,180 head of household)
        // AND the personal exemption ($9,160 single / head
        // of household, $18,320 married filing jointly). The
        // exemption does most of the sheltering — modelling
        // only the standard deduction overstates the tax by
        // about $511 a year at $65,000. The +$2,320 dependent
        // exemption and the age 65+ / blind additions are
        // not modelled. No local income tax anywhere in
        // Kansas, and no SDI or paid-leave premium.
        standardDeduction: {
          single: 3605,
          married: 8240, // married filing jointly
          head: 6180 // head of household
        },
        exemptionAmounts: {
          single: 9160,
          married: 18320, // married filing jointly
          head: 9160 // head of household
        },
        brackets: {
          single: [[23000, 0.052], [Infinity, 0.0558]],
          married: [[46000, 0.052], [Infinity, 0.0558]],
          head: [[23000, 0.052], [Infinity, 0.0558]]
        }
      },
      KY: {
        code: "KY",
        name: "Kentucky",
        incomeTax: true,
        // Kentucky 2026 (Kentucky Department of Revenue, 2026
        // Withholding Tax Formula 42A003 (TCF)(10-2025); KRS
        // 141.020(2)(f), as amended by House Bill 1 of 2025):
        // a FLAT 3.5% on Kentucky taxable income for every
        // filing status. The rate was cut from 4.0% from
        // January 1, 2026; sources still showing 4.0% are
        // stale and overstate the tax by about $308 a year at
        // $65,000. Kentucky taxable income is the income proxy
        // (gross minus pre-tax deductions — Kentucky follows
        // the federal wage definition, so 401(k)-style
        // deferrals DO reduce it) minus the standard
        // deduction: $3,360 for single, married filing
        // jointly, head of household and married filing
        // separately alike (KRS 141.081, CPI-indexed). It is
        // NOT doubled for a joint return. There is NO
        // personal or dependent exemption. The family size
        // tax credit and the small age/blind/National Guard
        // credits are at-filing items and are not modelled.
        // Kentucky's local occupational license taxes are
        // employee-paid and withheld from wages in hundreds
        // of city/county/school districts (Louisville Metro
        // 2.2% for residents, Lexington-Fayette 2.25%), with
        // no single statewide rate — so the Kentucky page
        // offers the same optional local tax rate % input
        // as Ohio and Michigan, default 0. The local line is
        // charged on gross wages: 401(k) deferrals are added
        // back for the local base (KRS 67.750).
        rate: 0.035,
        standardDeduction: {
          single: 3470,
          married: 3470, // married filing jointly — NOT doubled
          head: 3470 // head of household
        },
        hasLocalTaxInput: true
      },
      HI: {
        code: "HI",
        name: "Hawaii",
        incomeTax: true,
        // Hawaii 2026 (Hawaii Department of Taxation
        // Announcement 2024-03; HRS 235-51, 235-2.4(a)(2)(F)
        // and 235-54; Act 46, SLH 2024): TWELVE graduated
        // brackets from 1.4% to 11% — the most in the nation
        // — applied to the income proxy (gross minus pre-tax
        // deductions) minus the standard deduction and the
        // personal exemption. Act 46 nearly doubled the
        // standard deduction for 2026: $8,000 single,
        // $16,000 married filing jointly and $12,000 head of
        // household (not the 2025 $4,400/$8,800/$6,424, and
        // not the $5,000 figure some explainer pages print).
        // The personal exemption is $1,144 per exemption,
        // subtracted from income; counts here are one for
        // single and head of household and two for married
        // filing jointly. Dependent and age-65+ exemptions
        // are not modelled. Married thresholds are exactly
        // twice single; head-of-household thresholds are
        // exactly 1.5 times single. No county or city income
        // tax. Temporary Disability Insurance is NOT a
        // modelled line: coverage is employer-provided and
        // the employer may deduct at most half the premium,
        // capped at 0.5% of weekly wages and $7.50 a week in
        // 2026 — many employers pay it all, so the page
        // discloses the cap instead of inventing a rate.
        // Booklet A withholding (a $4,350 lump-sum allowance
        // plus $1,144 per HW-4 allowance, tables stopping at
        // 7.9%) is not modelled either; this estimates the
        // annual liability.
        standardDeduction: {
          single: 8000,
          married: 16000, // married filing jointly
          head: 12000 // head of household
        },
        exemptionAllowance: 1144,
        exemptionCount: { single: 1, married: 2, head: 1 },
        brackets: {
          single: [
            [9600, 0.014], [14400, 0.025], [19200, 0.05],
            [24000, 0.064], [36000, 0.068], [48000, 0.072],
            [125000, 0.076], [175000, 0.079], [225000, 0.0825],
            [275000, 0.09], [325000, 0.10], [500000, 0.11], [Infinity, 0.13]
          ],
          married: [
            [19200, 0.014], [28800, 0.025], [38400, 0.05],
            [48000, 0.064], [72000, 0.068], [96000, 0.072],
            [250000, 0.076], [350000, 0.079], [450000, 0.0825],
            [550000, 0.09], [650000, 0.10], [1000000, 0.11], [Infinity, 0.13]
          ],
          head: [
            [14400, 0.014], [21600, 0.025], [28800, 0.05],
            [36000, 0.064], [54000, 0.068], [72000, 0.072],
            [187500, 0.076], [262500, 0.079], [337500, 0.0825],
            [412500, 0.09], [487500, 0.10], [750000, 0.11], [Infinity, 0.13]
          ]
        }
      },
      NE: {
        code: "NE",
        name: "Nebraska",
        incomeTax: true,
        // Nebraska 2026 (Nebraska Department of Revenue 2026
        // Tax Calculation Schedule 8-460-2026 and draft 2026
        // Form 1040N, published August 2026; Neb. Rev. Stat.
        // 77-2715.03 as amended by LB 754 of 2023): three
        // effective rates — 2.46%, 3.51% and 4.55%. The top
        // rate fell from 5.20% in 2025 on the LB 754
        // glide-path and is already in law at 3.99% for
        // 2027, with no revenue trigger. Nebraska taxable
        // income is the income proxy (gross minus pre-tax
        // deductions) minus Nebraska's OWN standard
        // deduction — $8,850 single, $17,700 married filing
        // jointly, $12,950 head of household — not the
        // federal amount. There is no exemption deduction:
        // instead a nonrefundable personal exemption CREDIT
        // of $176 per exemption is subtracted from the TAX
        // (one for single and head of household, two for
        // married filing jointly here; dependent credits
        // are not modelled). Treating the $176 as a
        // deduction, or dropping it, overstates the tax.
        // No city or county wage tax anywhere in Nebraska,
        // and no employee-paid state premium. The 2026
        // figures rest on the DOR's published draft forms
        // and are flagged for January re-verification
        // against the final schedule.
        standardDeduction: {
          single: 8850,
          married: 17700, // married filing jointly
          head: 12950 // head of household
        },
        brackets: {
          single: [[4130, 0.0246], [24760, 0.0351], [Infinity, 0.0399]],
          married: [[8250, 0.0246], [49530, 0.0351], [Infinity, 0.0399]],
          head: [[7700, 0.0246], [39620, 0.0351], [Infinity, 0.0399]]
        },
        exemptionCreditPerExemption: 176,
        exemptionCount: { single: 1, married: 2, head: 1 }
      },
      ME: {
        code: "ME",
        name: "Maine",
        incomeTax: true,
        // Maine 2026 (Maine Revenue Services Withholding Tables
        // 2026, revised August 2026; 36 M.R.S. 5124-C as amended
        // by LD 2212 / P.L. 2025, c. 650): three brackets —
        // 5.8%, 6.75% and 7.15% — on income (after pre-tax
        // deductions) minus Maine's OWN standard deduction and
        // the $5,300 personal exemption per taxpayer/spouse.
        // LD 2212 raised the 2026 deduction mid-year to
        // $15,700 single / $31,400 married filing jointly /
        // $23,550 head of household (not the stale $8,350 or
        // $15,300 figures); from 2027 Maine conforms to the
        // federal standard deduction. The deduction phases out
        // proportionally above Maine AGI of $102,250 single /
        // $204,550 married / $153,400 head over a $75,000 /
        // $150,000 / $112,500 range — modelled. LD 2212 also
        // added a 2% surcharge on Maine taxable income over
        // $1,000,000 single / $1,500,000 married and head
        // (9.15% top rate) — modelled. The personal exemption
        // phase-out above $341,000 single AGI and the refundable
        // dependent exemption credit ($305/$610 in 2025) are not
        // modelled. Paid Family and Medical Leave (Maine DOL,
        // 26 M.R.S. 850-F): the employee share is at most 0.5%
        // of wages up to the $184,500 Social Security wage base
        // (contributions since January 2025, benefits from May
        // 2026); the employer may pay part or all of it. It is
        // returned as its own PFML line, charged on gross wages.
        // No Maine city or county taxes wages, and there is no
        // reciprocity with New Hampshire or any other state.
        standardDeduction: {
          single: 16600,
          married: 33200, // married filing jointly
          head: 24925 // head of household
        },
        deductionPhaseOut: {
          start: { single: 102250, married: 204550, head: 153400 },
          range: { single: 75000, married: 150000, head: 112500 }
        },
        exemptionAllowance: 5450,
        exemptionCount: { single: 1, married: 2, head: 1 },
        brackets: {
          single: [[28250, 0.058], [66850, 0.0675], [Infinity, 0.0715]],
          married: [[56500, 0.058], [133750, 0.0675], [Infinity, 0.0715]],
          head: [[41100, 0.058], [97300, 0.0675], [Infinity, 0.0715]]
        },
        surchargeThreshold: { single: 1000000, married: 1500000, head: 1500000 },
        surchargeRate: 0.02,
        pfmlRate: 0.005,
        pfmlWageCap: 192300,
        pfmlLabel: "Maine PFML (0.5%)",
        hasPfml: true
      },
      SC: {
        code: "SC",
        name: "South Carolina",
        incomeTax: true,
        // South Carolina 2026 (SCDOR Information Letter #26-20,
        // August 31, 2026; Act 110 of 2026, H.4216, signed
        // March 30, 2026 and retroactive to January 1, 2026;
        // S.C. Code 12-6-510(C) and 12-6-1140): a brand-new
        // two-band system — 1.99% on taxable income under
        // $30,000, and 5.21% of taxable income minus $966 at
        // $30,000 or more (continuous at $30,000) — with the
        // SAME schedule for every filing status. The old
        // 0%/3%/6% brackets are dead. South Carolina now starts
        // from federal AGI: the federal standard deduction does
        // NOT carry over. Instead the SC Income Adjusted
        // Deduction (SCIAD) is $15,000 single / $30,000 married
        // filing jointly / $22,500 head of household, phasing
        // out linearly with federal AGI (full to $40,000 /
        // $80,000 / $60,000, gone at $95,000 / $190,000 /
        // $142,500; the reduction is rounded DOWN to the
        // nearest $10). At $65,000 single the SCIAD is already
        // down to $8,190. No personal exemption; the $5,040
        // dependent exemption (2026) is not modelled because
        // the calculator does not ask for dependents. 2026
        // paychecks still withhold on the pre-Act-110 formula
        // (WH-1603F), which over-withholds about $260 a year at
        // $65,000 single — this estimates the Act 110 annual
        // liability. No city or county wage tax and no employee
        // premium; no reciprocity with North Carolina or Georgia.
        sciad: {
          full: { single: 15000, married: 30000, head: 22500 },
          phaseStart: { single: 40000, married: 80000, head: 60000 },
          phaseRange: { single: 55000, married: 110000, head: 82500 }
        },
        lowRate: 0.0199,
        highRate: 0.0521,
        bracketThreshold: 30000,
        highBandOffset: 966
      },
      MT: {
        code: "MT",
        name: "Montana",
        incomeTax: true,
        // Montana 2026 (Montana Department of Revenue, HB 337
        // of 2025; MCA 15-30-2103; SB 399 simplification from
        // tax year 2024): Montana starts from FEDERAL taxable
        // income — federal AGI minus the federal standard
        // deduction ($16,100 single / $32,200 married filing
        // jointly / $24,150 head of household for 2026) — with
        // NO Montana standard deduction or exemption of its own.
        // Two rates: 4.7% up to $47,500 single / $95,000 married
        // / $71,250 head of household, 5.65% above. HB 337 cut
        // the top rate from 5.9% (2025) and widened the lower
        // bracket from $21,100 single; for 2027 the law already
        // steps to 4.7% up to $65,000 single and 5.4% above —
        // mentioned on the page, not applied to 2026. Capital
        // gains (3.0%/4.1%), the age-65 subtraction and the 20%
        // state EITC are not modelled. Social Security is taxed
        // to the same extent as federal. No city or county wage
        // tax, no employee premium and no state sales tax.
        // Reciprocity with North Dakota only.
        brackets: {
          single: [[65000, 0.047], [Infinity, 0.054]],
          married: [[130000, 0.047], [Infinity, 0.054]],
          head: [[97500, 0.047], [Infinity, 0.054]]
        }
      },
      NM: {
        code: "NM",
        name: "New Mexico",
        incomeTax: true,
        // New Mexico 2026 (New Mexico Taxation and Revenue
        // Department; Income Tax Act, 7-2-7 NMSA 1978 as
        // rewritten by HB 252 of 2024 for tax years from
        // 2025; FYI-104 Rev. 11/2025): six brackets from
        // 1.5% to 5.9%, thresholds fixed in statute and NOT
        // indexed, so 2026 is identical to 2025 (older
        // tables with 4.9% from $16,000 single are dead).
        // Married filing jointly and head of household
        // share ONE wider schedule. New Mexico starts from
        // federal AGI and copies the FEDERAL standard
        // deduction ($16,100 single / $32,200 married /
        // $24,150 head for 2026) — it has no deduction of
        // its own and no general personal exemption. The
        // low- and middle-income exemption (up to $2,500
        // per exemption, phased out by federal AGI) IS
        // modelled; the $4,000 dependent deduction for
        // second and later dependents, the Working
        // Families Tax Credit, the child credit and the
        // Low-Income Comprehensive Tax Rebate are not.
        // There is no New Mexico W-4: employees file a
        // federal W-4 marked "For New Mexico State
        // Withholding Only", and the FYI-104 tables use
        // only half the federal standard deduction as
        // their zero band, so default withholding
        // over-withholds about $378 a year at $65,000
        // single — this estimates the annual liability.
        // No paid-leave premium (HB 11 died in 2025), no
        // city or county wage tax anywhere, no
        // reciprocity. The $2.25-per-quarter Workers'
        // Compensation Assessment Fee deducted from wages
        // ($9 a year) is disclosed on the page, not
        // modelled as a line.
        brackets: {
          single: [[5500, 0.015], [16500, 0.032], [33500, 0.043],
            [66500, 0.047], [210000, 0.049], [Infinity, 0.059]],
          married: [[8000, 0.015], [25000, 0.032], [50000, 0.043],
            [100000, 0.047], [315000, 0.049], [Infinity, 0.059]],
          head: [[8000, 0.015], [25000, 0.032], [50000, 0.043],
            [100000, 0.047], [315000, 0.049], [Infinity, 0.059]]
        },
        lowMiddleExemption: {
          amount: 2500,
          threshold: { single: 20000, married: 30000, head: 30000 },
          phaseRate: { single: 0.15, married: 0.10, head: 0.10 }
        },
        exemptionCount: { single: 1, married: 2, head: 1 }
      },
      MS: {
        code: "MS",
        name: "Mississippi",
        incomeTax: true,
        // Mississippi 2026 (Mississippi Department of
        // Revenue; HB 1 of 2025): the flat rate on 2026
        // wages is 4.0% — the 4.4% still shown on some
        // DOR pages is the 2025 tax-year rate filed in
        // 2026. The first $10,000 of taxable income is
        // taxed at 0% for every filing status. Taxable
        // income is the income proxy (gross minus pre-tax
        // deductions) minus the standard deduction
        // ($2,300 single / $4,600 married filing jointly /
        // $3,400 head of family) and the personal
        // exemption ($6,000 single / $12,000 married /
        // $8,000 head of family on the return; the extra
        // $1,500 per dependent is not modelled because
        // the calculator does not ask for dependents).
        // Withholding is set on Form 89-350 — Mississippi
        // does not accept the federal W-4 — and the
        // withholding formula matches the liability, so
        // stubs land close. HB 1 already schedules 3.75%
        // for 2027, 3.5% for 2028, 3.25% for 2029 and
        // 3.0% for 2030, with later cuts conditional on
        // revenue triggers. No city or county wage tax
        // (Jackson's 1% is a sales tax, not a wage tax),
        // no employee premium, unemployment insurance is
        // employer-paid only.
        zeroBracketTop: 10000,
        rate: 0.0375,
        standardDeduction: {
          single: 2300,
          married: 4600, // married filing jointly
          head: 3400 // head of family
        },
        exemption: { single: 6000, married: 12000, head: 8000 }
      },
      DE: {
        code: "DE",
        name: "Delaware",
        incomeTax: true,
        // Delaware 2026 (Delaware Division of Revenue;
        // 30 Del. C. 1102(a)(14), 1108, 1110): ONE bracket
        // schedule for every filing status — joint
        // brackets do NOT double — from 0% on the first
        // $2,000 of taxable income to 6.6% over $60,000,
        // unchanged since 2014 and not indexed (the
        // proposed new top brackets in HB 13 were not
        // enacted). Taxable income is the income proxy
        // (gross minus pre-tax deductions — Delaware
        // starts from federal AGI) minus a small standard
        // deduction: $3,250 single and head of household,
        // $6,500 married filing jointly. Instead of an
        // exemption deduction Delaware gives a $110
        // personal CREDIT per exemption against the tax
        // itself (single and head 1, married 2; the
        // $110 per dependent and the extra $110 at age
        // 60+ are not modelled). Withholding is set on
        // Form DE-W4 and its annualized formula is the
        // liability computation itself, so stubs match.
        // Delaware Paid Leave (Healthy Delaware Families
        // Act, 19 Del. C. ch. 37): the employee share is
        // at most 0.40% of wages up to the $184,500
        // Social Security cap at employers with 25+
        // Delaware staff (0.16% maximum at 10-24 staff,
        // none under 10, and the employer may pay part or
        // all of it) — modelled at the 0.40% maximum as
        // its own line via the shared PFML machinery,
        // charged on gross wages. Wilmington's 1.25%
        // city wage tax (residents, and nonresidents
        // working in the city) is Delaware's only local
        // wage tax and reuses the optional local-tax
        // input, default 0.
        standardDeduction: {
          single: 3250,
          married: 6500, // married filing jointly
          head: 3250 // head of household — same as single
        },
        brackets: {
          single: [[2000, 0], [5000, 0.022], [10000, 0.039],
            [20000, 0.048], [25000, 0.052], [60000, 0.0555],
            [Infinity, 0.066]],
          married: [[2000, 0], [5000, 0.022], [10000, 0.039],
            [20000, 0.048], [25000, 0.052], [60000, 0.0555],
            [Infinity, 0.066]],
          head: [[2000, 0], [5000, 0.022], [10000, 0.039],
            [20000, 0.048], [25000, 0.052], [60000, 0.0555],
            [Infinity, 0.066]]
        },
        exemptionCreditPerExemption: 110,
        exemptionCount: { single: 1, married: 2, head: 1 },
        pfmlRate: 0.004,
        pfmlWageCap: 192300,
        pfmlLabel: "Delaware Paid Leave (0.4%)",
        hasPfml: true,
        hasLocalTaxInput: true
      },
      AK: {
        code: "AK",
        name: "Alaska",
        incomeTax: false,
        flatNote: "No state income tax",
        // Alaska 2026 (Alaska Department of Revenue, Tax
        // Division; Alaska Department of Labor and Workforce
        // Development): NO individual income tax — repealed
        // in 1980 — so there is no state withholding form,
        // no state return and no city or borough wage tax.
        // Alaska is one of the few states where EMPLOYEES
        // pay an unemployment insurance contribution:
        // 0.50% of the first $54,200 of wages in 2026
        // (maximum $271 a year per employer), modelled as
        // its own capped line on gross wages. The
        // Permanent Fund Dividend ($1,200 in 2026) is not
        // wages and is not modelled; it is federally
        // taxable with no regular withholding.
        uiRate: 0.005,
        uiWageBase: 54200,
        hasAkUi: true
      },
      RI: {
        code: "RI",
        name: "Rhode Island",
        incomeTax: true,
        // Rhode Island 2026 (RI Division of Taxation,
        // Advisory ADV 2025-22; RI Dept. of Labor and
        // Training): ONE bracket schedule for every filing
        // status — 3.75% to $82,050, 4.75% to $186,450,
        // 5.99% above — on federal AGI minus the standard
        // deduction ($11,200 single / $22,400 married /
        // $16,800 head) and a $5,250 exemption per person
        // (single and head 1, married 2; dependents not
        // modelled). Both phase out together between
        // $261,000 and $290,800 of modified federal AGI in
        // 20% steps per $7,450. Withholding is set on
        // Form RI W-4 and OVER-withholds: the tables allow
        // only $1,000 a year per allowance with no standard
        // deduction built in, so a $65,000 single stub
        // withholds about $92.31 a check against a $70.02
        // liability — this estimates the annual liability
        // and the difference returns as a refund. Bonus /
        // supplemental withholding is a flat 5.99%.
        // Temporary Disability Insurance (TDI/TCI) is
        // employee-paid: 1.1% of the first $100,000 of
        // wages in 2026 (maximum $1,100), own line. No
        // city or town income tax. The 16% state EITC and
        // property-tax relief credit are not modelled.
        // A 1% surtax over $1,000,000 starts TY2027.
        standardDeduction: {
          single: 11550,
          married: 23150,
          head: 17350
        },
        brackets: {
          single: [[84700, 0.0375], [192550, 0.0475], [1000000, 0.0599], [Infinity, 0.0699]],
          married: [[84700, 0.0375], [192550, 0.0475], [1000000, 0.0599], [Infinity, 0.0699]],
          head: [[84700, 0.0375], [192550, 0.0475], [1000000, 0.0599], [Infinity, 0.0699]]
        },
        exemptionAllowance: 5400,
        exemptionCount: { single: 1, married: 2, head: 1 },
        phaseOut: { start: 261000, end: 290800, increment: 7450 },
        tdiRate: 0.012,
        tdiWageBase: 100000,
        hasRiTdi: true
      },
      CT: {
        code: "CT",
        name: "Connecticut",
        incomeTax: true,
        // Connecticut 2026 (CT Dept. of Revenue Services,
        // TPG-211 Withholding Calculation Rules Rev. 12/25,
        // unchanged from 2025; CT Paid Leave Authority):
        // NO standard deduction. Tax is built in five
        // tables keyed to Connecticut AGI (here: gross
        // minus pre-tax deductions): Table A personal
        // exemption ($15,000 single / $24,000 married /
        // $19,000 head, phased out $1,000 per $1,000 over
        // $30,000 / $48,000 / $38,000), Table B brackets
        // 2% to 6.99% (married and head wider), Table C
        // 2%-bracket phase-out add-back, Table D tax
        // recapture, then Table E personal tax credit
        // decimal (0.75 at low incomes to 0 above $64,500
        // single / $100,500 married / $78,500 head)
        // multiplies the total down. Withholding is set
        // by letter code on Form CT-W4 (married here =
        // Code C, one earner; no form on file means flat
        // 6.99% with no exemption) and the rules replicate
        // the return liability, so stubs match. There is
        // NO flat supplemental rate — bonuses use the
        // aggregate method. CT Paid Leave is employee-paid
        // at 0.5% of wages to the $184,500 Social Security
        // cap (maximum $922.50), own line via the shared
        // PFML machinery. No local income tax. The 40%
        // state EITC and property tax credit are not
        // modelled.
        brackets: {
          single: [[10000, 0.02], [50000, 0.045], [100000, 0.055],
            [200000, 0.06], [250000, 0.065], [500000, 0.069],
            [Infinity, 0.0699]],
          married: [[20000, 0.02], [100000, 0.045], [200000, 0.055],
            [400000, 0.06], [500000, 0.065], [1000000, 0.069],
            [Infinity, 0.0699]],
          head: [[16000, 0.02], [80000, 0.045], [160000, 0.055],
            [320000, 0.06], [400000, 0.065], [800000, 0.069],
            [Infinity, 0.0699]]
        },
        exemption: {
          single: { max: 15000, start: 30000 },
          married: { max: 24000, start: 48000 },
          head: { max: 19000, start: 38000 }
        },
        phaseOutAddBack: {
          single: { start: 56500, step: 5000, amount: 25, max: 250 },
          married: { start: 100500, step: 5000, amount: 50, max: 500 },
          head: { start: 78500, step: 4000, amount: 40, max: 400 }
        },
        recapture: {
          single: [[105000, 0], [110000, 25], [115000, 50], [120000, 75], [125000, 100], [130000, 125], [135000, 150], [140000, 175], [145000, 200], [150000, 225], [200000, 250], [205000, 340], [210000, 430], [215000, 520], [220000, 610], [225000, 700], [230000, 790], [235000, 880], [240000, 970], [245000, 1060], [250000, 1150], [255000, 1240], [260000, 1330], [265000, 1420], [270000, 1510], [275000, 1600], [280000, 1690], [285000, 1780], [290000, 1870], [295000, 1960], [300000, 2050], [305000, 2140], [310000, 2230], [315000, 2320], [320000, 2410], [325000, 2500], [330000, 2590], [335000, 2680], [340000, 2770], [345000, 2860], [500000, 2950], [505000, 3000], [510000, 3050], [515000, 3100], [520000, 3150], [525000, 3200], [530000, 3250], [535000, 3300], [540000, 3350], [Infinity, 3400]],
          married: [[210000, 0], [220000, 50], [230000, 100], [240000, 150], [250000, 200], [260000, 250], [270000, 300], [280000, 350], [290000, 400], [300000, 450], [400000, 500], [410000, 680], [420000, 860], [430000, 1040], [440000, 1220], [450000, 1400], [460000, 1580], [470000, 1760], [480000, 1940], [490000, 2120], [500000, 2300], [510000, 2480], [520000, 2660], [530000, 2840], [540000, 3020], [550000, 3200], [560000, 3380], [570000, 3560], [580000, 3740], [590000, 3920], [600000, 4100], [610000, 4280], [620000, 4460], [630000, 4640], [640000, 4820], [650000, 5000], [660000, 5180], [670000, 5360], [680000, 5540], [690000, 5720], [1000000, 5900], [1010000, 6000], [1020000, 6100], [1030000, 6200], [1040000, 6300], [1050000, 6400], [1060000, 6500], [1070000, 6600], [1080000, 6700], [Infinity, 6800]],
          head: [[168000, 0], [176000, 40], [184000, 80], [192000, 120], [200000, 160], [208000, 200], [216000, 240], [224000, 280], [232000, 320], [240000, 360], [320000, 400], [328000, 540], [336000, 680], [344000, 820], [352000, 960], [360000, 1100], [368000, 1240], [376000, 1380], [384000, 1520], [392000, 1660], [400000, 1800], [408000, 1940], [416000, 2080], [424000, 2220], [432000, 2360], [440000, 2500], [448000, 2640], [456000, 2780], [464000, 2920], [472000, 3060], [480000, 3200], [488000, 3340], [496000, 3480], [504000, 3620], [512000, 3760], [520000, 3900], [528000, 4040], [536000, 4180], [544000, 4320], [552000, 4460], [800000, 4600], [808000, 4680], [816000, 4760], [824000, 4840], [832000, 4920], [840000, 5000], [848000, 5080], [856000, 5160], [864000, 5240], [Infinity, 5320]]
        },
        creditDecimal: {
          single: [[18800, 0.75], [19300, 0.7], [19800, 0.65], [20300, 0.6], [20800, 0.55], [21300, 0.5], [21800, 0.45], [22300, 0.4], [25000, 0.35], [25500, 0.3], [26000, 0.25], [26500, 0.2], [31300, 0.15], [31800, 0.14], [32300, 0.13], [32800, 0.12], [33300, 0.11], [60000, 0.1], [60500, 0.09], [61000, 0.08], [61500, 0.07], [62000, 0.06], [62500, 0.05], [63000, 0.04], [63500, 0.03], [64000, 0.02], [64500, 0.01], [Infinity, 0]],
          married: [[30000, 0.75], [30500, 0.7], [31000, 0.65], [31500, 0.6], [32000, 0.55], [32500, 0.5], [33000, 0.45], [33500, 0.4], [40000, 0.35], [40500, 0.3], [41000, 0.25], [41500, 0.2], [50000, 0.15], [50500, 0.14], [51000, 0.13], [51500, 0.12], [52000, 0.11], [96000, 0.1], [96500, 0.09], [97000, 0.08], [97500, 0.07], [98000, 0.06], [98500, 0.05], [99000, 0.04], [99500, 0.03], [100000, 0.02], [100500, 0.01], [Infinity, 0]],
          head: [[24000, 0.75], [24500, 0.7], [25000, 0.65], [25500, 0.6], [26000, 0.55], [26500, 0.5], [27000, 0.45], [27500, 0.4], [34000, 0.35], [34500, 0.3], [35000, 0.25], [35500, 0.2], [44000, 0.15], [44500, 0.14], [45000, 0.13], [45500, 0.12], [46000, 0.11], [74000, 0.1], [74500, 0.09], [75000, 0.08], [75500, 0.07], [76000, 0.06], [76500, 0.05], [77000, 0.04], [77500, 0.03], [78000, 0.02], [78500, 0.01], [Infinity, 0]]
        },
        pfmlRate: 0.005,
        pfmlWageCap: 192300,
        pfmlLabel: "CT Paid Leave (0.5%)",
        hasPfml: true
      },
      SD: {
        code: "SD",
        name: "South Dakota",
        incomeTax: false,
        flatNote: "No state income tax",
        // South Dakota 2026 (SD Dept. of Revenue; SD Dept. of
        // Labor and Regulation): NO state income tax — the
        // Department of Revenue states South Dakota is one of
        // seven states that does not impose one — so there is
        // no state withholding form, no state return and no
        // city or county wage tax (cities tax sales, not
        // wages). Reemployment Assistance (unemployment
        // insurance) is financed entirely by an employer-paid
        // tax on the first $15,000 of each employee's wages;
        // DLR states nothing is ever withheld from a paycheck
        // for it. No employee disability or paid-leave premium.
        // The state funds itself mainly from sales tax (4.2%
        // state rate through June 30, 2027), which never runs
        // through payroll.
      },
      VT: {
        code: "VT",
        name: "Vermont",
        incomeTax: true,
        // Vermont 2026 (VT Dept. of Taxes, GB-1210-2026
        // withholding guide and 2026 Form IN-114 preliminary
        // rate schedules; 32 V.S.A. 5811(21), 5822): four
        // brackets 3.35% / 6.60% / 7.60% / 8.75%, a separate
        // schedule per filing status, on federal AGI (here:
        // gross minus pre-tax deductions) minus Vermont's own
        // standard deduction ($7,850 single / $15,700 married
        // / $11,800 head) and a $5,400 personal exemption per
        // person (single and head 1, married 2; dependents and
        // the extra 65+/blind amount not modelled). Minimum
        // tax: if federal AGI exceeds $150,000 the tax is at
        // least 3% of federal AGI (the U.S.-obligation
        // adjustment is not modelled). Withholding is set on
        // Form W-4VT ($5,400 per allowance in 2026) and the
        // GB-1210 tables build in only about half the single
        // standard deduction, so a $65,000 single stub
        // withholds about $77.88 a check against a $67.93
        // liability — this estimates the annual liability and
        // the difference returns as a refund. Child Care
        // Contribution (Act 76 of 2023, 32 V.S.A. ch. 246):
        // employers pay 0.44% of wages subject to Vermont
        // withholding, no wage cap, and MAY deduct up to one
        // quarter of it — at most 0.11% of wages — from the
        // employee; modelled at that 0.11% maximum as its own
        // line via the shared PFML machinery, charged on
        // gross wages. Many employers deduct less or nothing.
        // No city or town wage tax. The 5% charitable credit,
        // EITC, child tax credit and property-tax credit are
        // not modelled. Act 164 of 2026 updated federal
        // conformity to Dec. 31, 2025 but added no Vermont
        // deduction for tips or overtime, so both stay fully
        // taxable in Vermont.
        standardDeduction: {
          single: 7850,
          married: 15700, // married filing jointly
          head: 11800 // head of household
        },
        brackets: {
          single: [[50750, 0.0335], [122850, 0.066],
            [256300, 0.076], [Infinity, 0.0875]],
          married: [[84700, 0.0335], [204750, 0.066],
            [312050, 0.076], [Infinity, 0.0875]],
          head: [[68000, 0.0335], [175500, 0.066],
            [284150, 0.076], [Infinity, 0.0875]]
        },
        exemptionAllowance: 5400,
        exemptionCount: { single: 1, married: 2, head: 1 },
        minimumTax: { agiThreshold: 150000, rate: 0.03 },
        pfmlRate: 0.0011,
        pfmlWageCap: Infinity,
        pfmlLabel: "VT Child Care Contribution (up to 0.11%)",
        hasPfml: true
      },
      WY: {
        code: "WY",
        name: "Wyoming",
        incomeTax: false,
        flatNote: "No state income tax",
        // Wyoming 2026 (State of Wyoming; WY Dept. of
        // Workforce Services): NO individual income tax — the
        // state does not possess an individual or corporate
        // income tax — so there is no state withholding form,
        // no state return and no city or county wage tax.
        // Unemployment insurance is employer-paid on the first
        // $33,800 of each employee's 2026 wages, and W.S.
        // 27-3-503(a) bars deducting contributions from
        // employee wages. Workers' compensation premiums to
        // the DWS state fund are likewise an employer cost.
        // No employee disability or paid-leave premium. The
        // state funds itself mainly from severance, sales and
        // property taxes, none of which runs through payroll.
      },
      NH: {
        code: "NH",
        name: "New Hampshire",
        incomeTax: false,
        flatNote: "No state income tax",
        // New Hampshire 2026 (NH Dept. of Revenue
        // Administration): NO income tax on W-2 wages.
        // The old Interest & Dividends Tax (RSA 77) never
        // touched wages and was repealed for taxable
        // periods beginning after Dec. 31, 2024 (5% before
        // 2024, 4% in 2024 periods, 3% final). No state
        // withholding form, no city wage tax, no employee
        // disability/paid-leave premium. Property tax is
        // the big local tax but never runs through payroll.
      },
      ND: {
        code: "ND",
        name: "North Dakota",
        incomeTax: true,
        // North Dakota 2026 (Office of State Tax
        // Commissioner, Form ND-1ES 2026 rate schedules;
        // 2026 withholding booklet): tax starts from
        // FEDERAL taxable income (federal standard
        // deduction already inside), then 0% up to the
        // threshold, 1.95%, then 2.50% at the top — the
        // lowest top rate of any broad-based state income
        // tax. No ND deduction/exemption of its own, no
        // city wage tax, no employee premium. Reciprocity
        // with Minnesota and Montana.
        brackets: {
          single: [[49575, 0], [250400, 0.0195], [Infinity, 0.025]],
          married: [[82800, 0], [304850, 0.0195], [Infinity, 0.025]],
          head: [[66400, 0], [277600, 0.0195], [Infinity, 0.025]]
        }
      },
      WV: {
        code: "WV",
        name: "West Virginia",
        incomeTax: true,
        // West Virginia 2026 (WV Tax Division, SB 392
        // signed Mar. 31, 2026: every rate cut 5%
        // retroactive to Jan. 1, 2026, W. Va. Code
        // 11-21-4j): starts from federal AGI, NO standard
        // deduction, $2,000 personal exemption per
        // exemption (taxpayer/spouse modelled; dependents
        // disclosed-not-modelled), five brackets
        // 2.11%-4.58%, same schedule single/married/head
        // (joint brackets do not double). Low-income
        // earned income exclusion (federal AGI <= $10,000)
        // modelled. City service fees (e.g. Charleston
        // $3/week withheld) disclosed-not-modelled.
        standardDeduction: { single: 0, married: 0, head: 0 },
        exemptionAllowance: 2000,
        exemptionCount: { single: 1, married: 2, head: 1 },
        brackets: {
          single: [[10000, 0.0211], [25000, 0.0281], [40000, 0.0316], [60000, 0.0422], [Infinity, 0.0458]],
          married: [[10000, 0.0211], [25000, 0.0281], [40000, 0.0316], [60000, 0.0422], [Infinity, 0.0458]],
          head: [[10000, 0.0211], [25000, 0.0281], [40000, 0.0316], [60000, 0.0422], [Infinity, 0.0458]]
        }
      }
    },

    payFrequencies: {
      weekly: { label: "Weekly", periods: 52 },
      biweekly: { label: "Bi-weekly (every 2 weeks)", periods: 26 },
      semimonthly: { label: "Semi-monthly (twice a month)", periods: 24 },
      monthly: { label: "Monthly", periods: 12 },
      annual: { label: "Annual (once a year)", periods: 1 }
    }
  };

  global.TAX_DATA = TAX_DATA;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = TAX_DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
