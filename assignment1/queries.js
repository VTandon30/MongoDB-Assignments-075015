const qdb=db.getSiblingDB('bus_assignment_1');
print('Collection counts');for(const n of ['buses','routes','bookings_raw','bookings'])print(n+': '+qdb.getCollection(n).countDocuments());
print('Confirmed bookings');print(qdb.bookings.countDocuments({status:'Confirmed'}));
print('Filter, projection and sort');printjson(qdb.bookings.find({status:'Confirmed'},{_id:0,booking_id:1,fare:1}).sort({fare:-1,booking_id:1}).limit(5).toArray());
print('Embedded passenger age >=60');print(qdb.bookings.countDocuments({'passenger.age':{$gte:60}}));
print('Referenced bus and route details');printjson(qdb.bookings.aggregate([{$match:{booking_id:'K1'}},{$lookup:{from:'buses',localField:'bus_id',foreignField:'bus_id',as:'bus'}},{$lookup:{from:'routes',localField:'route_id',foreignField:'route_id',as:'route'}},{$project:{_id:0,booking_id:1,bus:1,route:1}}]).toArray());
print('Broken references');printjson(qdb.bookings.aggregate([{$lookup:{from:'buses',localField:'bus_id',foreignField:'bus_id',as:'b'}},{$lookup:{from:'routes',localField:'route_id',foreignField:'route_id',as:'r'}},{$match:{$or:[{b:{$size:0}},{r:{$size:0}}]}},{$count:'invalid'}]).toArray());
