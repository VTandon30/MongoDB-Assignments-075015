# Bus Transportation and Booking Management
Vidushi Tandon | 075015 | Assignment 1

Synthetic demonstration only; no actual company or passenger records. Database: `bus_assignment_1`.

## Run
Paste `setup.js` into the connected Compass MongoDB shell, then paste `queries.js`. Setup replaces documents in the four named collections in this assignment database only. JSON files are reproducible snapshots (MongoDB Extended JSON dates; generated `_id` omitted). Do not import them again after setup.

## Generation rules
For zero-based index i: 20 buses B1–B20, capacity 40+5*(i%3), alternating Non-AC/AC, all Active. 15 routes R1–R15 use six fictionalized city links (Rewa, Satna, Jabalpur, Prayagraj, Bhopal, Katni); origin index floor(i/3), destination index (floor(i/3)+1+i%3)%6; distance 60+15*i km (synthetic, not measured). 500 bookings K1–K500 cycle bus and route IDs by modulo 20 and 15; passenger name Passenger N, age 18+i%53; travel date November 2026 day 1+i%30 UTC; fare INR 200+30*(i%15); every fifth zero-based index Cancelled, otherwise Confirmed. Eight deliberate errors are injected into the raw data. Invalid values are restored from the known generator, not inferred from real data.

## Model
| Entity | One document | Identifier | Relationship |
|---|---|---|---|
| buses | One bus | bus_id | One-to-many bookings |
| routes | One route | route_id | One-to-many bookings |
| bookings | One passenger booking | booking_id | References bus_id and route_id; embeds passenger |
| bookings_raw | One raw booking row | booking_id (may repeat) | Staging copy |

```mermaid
erDiagram
 BUSES ||--o{ BOOKINGS : serves
 ROUTES ||--o{ BOOKINGS : follows
 BOOKINGS ||--|| PASSENGER : embeds
```
Passenger is embedded because it is a booking-specific snapshot; buses and routes are referenced to avoid repeating shared attributes. Unique indexes protect clean business IDs. MongoDB generates `_id` for each document.

## Sample documents
```json
{
  "bus_id": "B1",
  "capacity": 40,
  "type": "Non-AC",
  "status": "Active"
}
```
```json
{
  "route_id": "R1",
  "origin": "Rewa",
  "destination": "Satna",
  "distance_km": 60
}
```
```json
{
  "booking_id": "K1",
  "bus_id": "B1",
  "route_id": "R1",
  "passenger": {
    "name": "Passenger 1",
    "age": 18
  },
  "travel_date": {
    "$date": "2026-11-01T00:00:00.000Z"
  },
  "fare": 200,
  "status": "Cancelled"
}
```
See data_dictionary.md, cleaning_log.md and results.txt for details.
