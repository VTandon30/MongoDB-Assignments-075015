// Run in mongosh after importing both JSON arrays into olist_assignment_2.
const d=db.getSiblingDB('olist_assignment_2');
const retention=[
 {$set:{purchaseDate:{$convert:{input:'$purchase',to:'date',onError:null,onNull:null}}}},
 {$match:{purchaseDate:{$ne:null}}},
 {$sort:{customer_unique_id:1,purchaseDate:1,order_id:1}},
 {$group:{_id:'$customer_unique_id',orders:{$push:{purchase:'$purchaseDate',delivered:'$delivered',promised:'$promised'}}}},
 {$set:{first:{$arrayElemAt:['$orders',0]},next:{$arrayElemAt:['$orders',1]}}},
 {$match:{'first.purchase':{$gte:ISODate('2017-01-01'),$lt:ISODate('2018-06-01')}}},
 {$set:{actual:{$convert:{input:'$first.delivered',to:'date',onError:null,onNull:null}},promised:{$convert:{input:'$first.promised',to:'date',onError:null,onNull:null}}}},
 {$match:{$expr:{$and:[{$ne:['$actual',null]},{$ne:['$promised',null]},{$gte:['$actual',{$dateTrunc:{date:'$first.purchase',unit:'day'}}]}]}}},
 {$set:{late:{$gt:['$actual','$promised']},quarter:{$concat:[{$toString:{$year:'$first.purchase'}},'Q',{$toString:{$ceil:{$divide:[{$month:'$first.purchase'},3]}}}]},repeat90:{$cond:[{$and:[{$gt:['$next.purchase','$first.purchase']},{$lte:['$next.purchase',{$dateAdd:{startDate:'$first.purchase',unit:'day',amount:90}}]}]},1,0]}}},
 {$group:{_id:{quarter:'$quarter',late:'$late'},customers:{$sum:1},repeatCustomers:{$sum:'$repeat90'}}},
 {$set:{repeatRatePct:{$multiply:[100,{$divide:['$repeatCustomers','$customers']}]}}},
 {$sort:{'_id.quarter':1,'_id.late':1}}
];
const categories=[
 {$match:{cents:{$type:'number',$gt:0}}},
 {$group:{_id:{category:'$product_category_name_english',seller:'$seller_id'},sellerGMV:{$sum:'$cents'},items:{$sum:1}}},
 {$group:{_id:'$_id.category',gmvCents:{$sum:'$sellerGMV'},items:{$sum:'$items'},sellers:{$sum:1},topSeller:{$max:'$sellerGMV'},sumSquares:{$sum:{$pow:[{$toDouble:'$sellerGMV'},2]}}}},
 {$set:{gmvBRL:{$divide:['$gmvCents',100]},topSellerPct:{$multiply:[100,{$divide:['$topSeller','$gmvCents']}]},hhi:{$multiply:[10000,{$divide:['$sumSquares',{$pow:[{$toDouble:'$gmvCents'},2]}]}]}}},
 {$sort:{gmvCents:-1}}
];
d.delivered_orders.createIndex({customer_unique_id:1,purchase:1,order_id:1});
retention.splice(2,1);
retention.unshift({$sort:{customer_unique_id:1,purchase:1,order_id:1}});print('RETENTION:'); printjson(d.delivered_orders.aggregate(retention,{allowDiskUse:true}).toArray());
print('RETENTION RECONCILIATION:'); printjson(d.delivered_orders.aggregate([...retention,{$group:{_id:null,customers:{$sum:'$customers'},repeatCustomers:{$sum:'$repeatCustomers'}}}]).toArray());
print('CATEGORY RISK:'); printjson(d.delivered_items.aggregate([...categories,{$match:{items:{$gte:100}}}],{allowDiskUse:true}).toArray());
print('CATEGORY RECONCILIATION:'); printjson(d.delivered_items.aggregate([...categories,{$group:{_id:null,items:{$sum:'$items'},gmvCents:{$sum:'$gmvCents'}}}]).toArray());
print('SOURCE TOTALS:'); printjson(d.delivered_items.aggregate([{$group:{_id:null,items:{$sum:1},gmvCents:{$sum:'$cents'}}}]).toArray());
print('PRIORITY CATEGORIES:'); printjson(d.delivered_items.aggregate([...categories,{$match:{items:{$gte:100},gmvBRL:{$gte:200000},topSellerPct:{$gte:25}}}]).toArray());
