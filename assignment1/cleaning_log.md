# Cleaning and validation log
Observed MongoDB setup output: raw 501, clean 500, remainingMismatches 0.

| Issue | Before | Action | After |
|---|---:|---|---:|
| Duplicate | 1 | Keep first K8 | 0 |
| Type | 1 | K1 fare string to number | 0 |
| Category | 1 | K2 trim and standardize status | 0 |
| Dates | 2 | K3 parse ISO; K7 restore generated date | 0 |
| Missing | 1 | K4 restore generated age | 0 |
| Range | 1 | K5 restore generated fare | 0 |
| Reference | 1 | K6 restore generated bus and route IDs | 0 |

Total 8 issues; one duplicate removed, seven values repaired. All 500 cleaned rows matched the deterministic baseline. Unique indexes on clean identifiers and lookup check returned no broken references. This is controlled synthetic validation, not a general-purpose real-data imputation method.
