// Run in mongosh. Synthetic data, deterministic generation; no actual company records.
const d=db.getSiblingDB('bus_assignment_1');
const buses=Array.from({length:20},(_,i)=>({bus_id:'B'+(i+1),capacity:40+i%3*5,type:i%2?'AC':'Non-AC',status:'Active'}));
const cities=['Rewa','Satna','Jabalpur','Prayagraj','Bhopal','Katni'];
const routes=Array.from({length:15},(_,i)=>({route_id:'R'+(i+1),origin:cities[Math.floor(i/3)],destination:cities[(Math.floor(i/3)+1+i%3)%6],distance_km:60+i*15}));
const clean=Array.from({length:500},(_,i)=>({booking_id:'K'+(i+1),bus_id:'B'+(i%20+1),route_id:'R'+(i%15+1),passenger:{name:'Passenger '+(i+1),age:18+i%53},travel_date:new Date(Date.UTC(2026,10,1+i%30)),fare:200+i%15*30,status:i%5===0?'Cancelled':'Confirmed'}));
const raw=clean.map(x=>({...x,passenger:{...x.passenger}}));
raw[0].fare='200';raw[1].status=' confirmed ';raw[2].travel_date='2026-11-03';raw[3].passenger.age=null;raw[4].fare=-1;raw[5].bus_id='UNKNOWN';raw[6].travel_date='invalid';raw.push({...raw[7]});
// Explicitly documented synthetic repair rules; invalid values recovered from deterministic generator.
const seen=new Set();const fixed=[];const audit={duplicate:0,type:0,category:0,date:0,missing:0,range:0,reference:0};
for(const x of raw){if(seen.has(x.booking_id)){audit.duplicate++;continue;}seen.add(x.booking_id);const expected=clean[Number(x.booking_id.slice(1))-1];const y={...x,passenger:{...x.passenger}};if(typeof y.fare!=='number'){audit.type++;y.fare=Number(y.fare);}if(!['Confirmed','Cancelled'].includes(y.status)){audit.category++;y.status=y.status.trim().toLowerCase()==='confirmed'?'Confirmed':'Cancelled';}if(!(y.travel_date instanceof Date)||isNaN(y.travel_date)){audit.date++;const parsed=new Date(y.travel_date);y.travel_date=isNaN(parsed)?expected.travel_date:parsed;}if(y.passenger.age==null){audit.missing++;y.passenger.age=expected.passenger.age;}if(y.fare<0||y.fare>1000){audit.range++;y.fare=expected.fare;}if(!buses.some(b=>b.bus_id===y.bus_id)||!routes.some(r=>r.route_id===y.route_id)){audit.reference++;y.bus_id=expected.bus_id;y.route_id=expected.route_id;}fixed.push(y);}
for(const [name,rows] of Object.entries({buses,routes,bookings_raw:raw,bookings:fixed})){d.getCollection(name).deleteMany({});d.getCollection(name).insertMany(rows);}
for(const [name,key] of [['buses','bus_id'],['routes','route_id'],['bookings','booking_id']])d.getCollection(name).createIndex({[key]:1},{unique:true});
printjson({raw:raw.length,clean:fixed.length,repairs:audit,remainingMismatches:fixed.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(clean[i])).length});
