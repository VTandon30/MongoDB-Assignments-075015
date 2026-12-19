# Data dictionary
All clean fields required and non-null. Raw bookings deliberately violate selected rules. `_id` is an automatically generated ObjectId in each collection, unique within that collection.

| Collection | Field | Meaning | Type | Unit / allowed values |
|---|---|---|---|---|
| buses | bus_id | Bus identifier | string | B1–B20, unique |
| buses | capacity | Seat capacity | integer | seats; 40,45,50 |
| buses | type | Air conditioning | string | AC, Non-AC |
| buses | status | Fleet status | string | Active |
| routes | route_id | Route identifier | string | R1–R15, unique |
| routes | origin | Departure city | string | six generated cities |
| routes | destination | Arrival city | string | six generated cities; differs from origin |
| routes | distance_km | Synthetic route distance | integer | km; 60–270 |
| bookings | booking_id | Booking identifier | string | K1–K500, unique |
| bookings | bus_id | Bus reference | string | existing B1–B20 |
| bookings | route_id | Route reference | string | existing R1–R15 |
| bookings | passenger | Booking passenger snapshot | object | name and age |
| bookings | passenger.name | Synthetic passenger label | string | Passenger 1–500 |
| bookings | passenger.age | Passenger age | integer | years; 18–70 |
| bookings | travel_date | Travel day | BSON date | November 2026 UTC |
| bookings | fare | Booking fare | number | INR; generated 200–620; repair guard 0–1000 |
| bookings | status | Booking status | string | Confirmed, Cancelled |

bookings_raw uses the same intended schema but contains the deliberate defects described in cleaning_log.md.
