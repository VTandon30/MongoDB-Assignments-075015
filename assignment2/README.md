# Assignment 2 — Olist marketplace analytics
Vidushi Tandon | 075015 | FORE School of Management

Olist Marketplace Analytics

MongoDB • Individual Assignment 2 | 15 marks

Vidushi Tandon | 075015 | FORE School of Management

Verified MongoDB Atlas analysis | 19 December 2026

## 1. Executive summary

This study addresses two decisions: whether first-order delivery reliability is associated with repeat purchasing, and which commercially important categories are exposed to concentrated seller supply. Unlike the group project, the outcomes are repeat purchase and seller dependency rather than reviews or payment clearing.

Among 75,121 eligible customers, 1,498 placed a second delivered order within 90 days. The observed rate was 2.01% for on-time/early first orders versus 1.76% for late first orders. The direction varies by cohort, so a blanket causal claim is not justified. Office furniture, stationery and computers meet the proposed seller dependency screening rule.

## 2. Source and permission

Olist, Brazilian E-Commerce Public Dataset, Kaggle: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce. Anonymised commercial transactions from 2016–2018. Licence: CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/). Used for non-commercial coursework; derived filtered and joined data retain the same licence. Original files are unchanged.

## 3. Relationships and record grain

Customers (customer_id) 1:1 Orders (customer_id); Orders (order_id) 1:N Items (order_id); Products (product_id) 1:N Items; Sellers (seller_id) 1:N Items; category translation (Portuguese name) 1:N Products. customer_unique_id identifies repeat buyers across order-specific customer IDs. Joins were validated in Python before import. Two denormalised analytical collections preserve one order and one line item per document respectively.

## 4. Data dictionary

Source fields: order_purchase_timestamp, order_delivered_customer_date and order_estimated_delivery_date map to purchase, delivered and promised. Source price is BRL; category translation is joined by product_category_name. The two views omit unrelated fields. Missing category is not imputed.

## 5. Quality audit

Full field-level null counts and status frequencies: audit.json. Separate instructor checklist not available; verify against it before submission.

## 6. Problem 1 | Retention after first delivery

Stakeholder: CRM manager. Decision: whether to pilot targeted service recovery. Population: buyers whose first observed delivered purchase is Jan 2017–May 2018; follow-up through 31 Aug 2018. Earlier observed delivered purchases are retained to identify first purchase. Each customer has a 90-day window from first purchase, not delivery. A repeat is the next delivered purchase strictly later and within 90 days. Late means actual calendar date exceeds promised date. Exclude missing or invalid first-order delivery dates.

Pipeline: convert purchase dates → sort by customer and purchase → group to first and next orders → select cohort → validate dates → derive lateness, quarter and repeat flag → group and divide. Denominator = eligible unique customers in each cell; numerator = repeat customers. The 90-day window provides comparable observation time. Quarter comparisons reveal seasonality; small cells are descriptive, not ranked.

Reconciliation: 75,123 cohort customers before first-order date checks − 2 = 75,121. On-time 69,428 + late 5,693 = 75,121. Repeaters 1,398 + 100 = 1,498. Rates 2.01% and 1.76%, gap 0.26 percentage points (unrounded).

Recommendation: pilot low-cost recovery outreach after late delivery and measure incremental 90-day repeat rate against a randomised control. Do not roll out costly blanket vouchers on this evidence alone: 2018 Q1 shows a reversed association. Limitations: observed history is left-censored, delivered orders only, repeat may precede first delivery, no external purchases, no causal adjustment for category, geography or season.

## 7. Problem 2 | Seller dependency

Stakeholder: category manager. Decision: prioritise backup seller onboarding. Population: delivered line items purchased Jan 2017–Aug 2018 with positive price and known English category. GMV = sum of merchandise prices in BRL, not platform revenue or profit. Seller share = seller GMV / category GMV. HHI = sum of squared seller percentage shares (0–10,000).

Pipeline: filter positive cents → group by category and seller → group by category to sum GMV, count sellers, find largest seller and sum squared seller GMV → calculate share and HHI → rank. Minimum 100 items reduces very sparse category rankings. Proposed business screening: GMV ≥ R$200,000 and largest seller share ≥25%; these are illustrative prioritisation cutoffs, not regulatory HHI thresholds.

Office furniture and computers are the clearest dependency candidates; stationery also meets the screening rule but has a more diversified remainder. Prioritise backup seller qualification and monitor top-seller share monthly. Health & beauty provides a contrasting high-GMV category (R$1,229,557.50; top share 6.44%).

Reconciliation: 112,650 source items → 109,880 delivered-period items → 108,323 known-category items (1,557 excluded). Clean GMV R$13,005,125.81. Ranking retains 107,629 items and R$12,907,236.00; excluded smaller categories 694 items and R$97,889.81. All category totals must reconcile to the cleaned item collection before applying the ranking threshold.

Limitations: historical GMV does not establish future seller failure, inventory availability, margin or substitution feasibility. Seller IDs do not identify common ownership. The screening thresholds should be reviewed with procurement and tested for sensitivity.

## 8. Execution evidence and reproducibility

Both analytical pipelines were executed on MongoDB Atlas, database olist_assignment_2. All 12 retention cohort cells matched the independent CSV calculation. Category totals reconciled exactly to 108,323 items and 1,300,512,581 cents. Companion queries.js reproduces the analysis on the populated delivered_orders and delivered_items collections. The separate instructor quality checklist has not been supplied.

## 9. Live database cleaning and execution evidence

Compass inferred binary UUIDs for some hexadecimal identifiers. MongoDB $convert with format hex followed by $toLower standardised these identifiers in separate *_clean collections using $out. Original collections were preserved. All five primary identifier checks returned zero invalid values after conversion; row counts were unchanged.

The analytical collections were populated using MongoDB $lookup, $unwind, $match, $project and $out. Purchase timestamps were converted to BSON dates; delivery dates were compared at calendar-day precision. Item prices were converted to integer cents before aggregation.

Live category reconciliation: sum of grouped item counts = 108,323; direct source count = 108,323. Sum of grouped merchandise cents = 1,300,512,581; direct source sum = 1,300,512,581. These are actual connector query outputs, not screenshots.

| Field | Type / unit | Meaning / validity |
| --- | --- | --- |
| order_id | String | Order identifier; required |
| customer_id | String | Order-specific buyer key; required in source |
| customer_unique_id | String | Persistent buyer identifier; required |
| customer_state | String | Brazilian state code; required |
| purchase | ISO date string | Purchase timestamp; required |
| delivered / promised | ISO date string / null | Actual / estimated calendar date; actual null permitted in source, excluded for first-order classification |
| order_status | String | Delivered or other recorded status; delivered only in analysis |
| order_item_id | Integer | Item sequence within order; positive |
| product_id / seller_id | String | Referenced product / seller; required |
| product_category_name_english | String | Translated category; required in item view |
| cents | Integer / BRL cents | Positive merchandise price × 100; excludes freight |

| Check | Observed | Treatment |
| --- | --- | --- |
| Primary/composite duplicate keys | 0 in six source tables | No removal |
| Missing primary keys | 0 | No removal |
| Broken customer/order/product/seller links | 0 | Validated joins |
| Nonempty malformed dates (3 fields) | 0 | Parse safely |
| Missing actual delivery dates | 2,965 source orders | Exclude invalid first-order dates |
| Missing product category | 610 products | Exclude untranslated item rows |
| Nonpositive price / negative freight | 0 / 0 | No removal |

| Quarter | On-time n | Repeat % | Late n | Repeat % |
| --- | --- | --- | --- | --- |
| 2017Q1 | 4,662 | 2.19 | 186 | 0.54 |
| 2017Q2 | 8,396 | 2.33 | 347 | 2.02 |
| 2017Q3 | 11,422 | 2.30 | 391 | 2.30 |
| 2017Q4 | 15,263 | 1.91 | 1,462 | 1.09 |
| 2018Q1 | 17,325 | 2.01 | 2,579 | 2.25 |
| 2018Q2 | 12,360 | 1.59 | 728 | 1.24 |

| Category | GMV (R$) | Items | Sellers | Top share | HHI |
| --- | --- | --- | --- | --- | --- |
| office furniture | 266,853.43 | 1662 | 30 | 64.31% | 4,388 |
| stationery | 223,788.69 | 2466 | 172 | 35.25% | 1,377 |
| computers | 218,684.14 | 199 | 9 | 74.68% | 5,772 |

| Clean collection | Rows | Invalid primary IDs |
| --- | --- | --- |
| customers_clean | 99441 | 0 |
| orders_clean | 99441 | 0 |
| order_items_clean | 112650 | 0 |
| products_clean | 32951 | 0 |
| sellers_clean | 3095 | 0 |

## Reproduce
Original source: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce (CC BY-NC-SA 4.0).
Import raw CSVs into the named collections in `olist_assignment_2` (strip `olist_` and `_dataset` from names; translation collection is `category_translation`). Run `prepare.js` then `queries.js` in mongosh. Independently run `python verify.py raw` (pandas and numpy required).
The original source and derived data are provided for non-commercial academic use. Screenshots must be captured from Compass; none are fabricated. The separate instructor checklist has not been supplied.
## Dataset Extraction Instructions

The original and cleaned datasets have been compressed to accommodate GitHub's file upload limitations.

1. Download or clone this repository.
2. Extract `raw.zip` and `clean.zip` inside the `assignment2` directory.
3. Ensure that the extracted folders are named `raw` and `clean` respectively.
4. Follow the execution instructions provided above to reproduce the analysis.

ZIP compression is lossless. No records have been removed or modified during compression.
