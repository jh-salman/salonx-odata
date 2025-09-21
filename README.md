host:port/odata/v3/table -> method crud
host:post/odata/v3/table->?$filter , $expand, $select, $top,$skip, 
host:post/odata/v3/table->?$expand=table(nested(nested(nested ..)))


============command==============
install dep : npm i
start : npm run start:dev 
build : npm run build

  --------- db config ------
db : npx prisma db pull
db : npx prisma generate
db : npx prisma migrate

if : error during migrate like need to reset all data

npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel schema.prisma \
  --script > prisma/migrations/init/migration.sql

npx prisma migrate resolve --applied init

then: npx prisma migrate 

==========SERVER_PORT============
  
env : 
SERVER_PORT = 3000 || replace something else if that port already exist
DATABASE_URL="mysql://user:password@dbhost:dbport/db"

========================= USE CASE ============================

GET :
    TableName? 
    TableName(1)
    TableName/1
    TableName?$filter= id eq 1 and is_active eq true and name eq 'myname'&$expand=Nested($expand=nested($expand=nested ... unlimited))&$top=12&$skip=20


POST :
   URL:odata/v3TableName


PUT  : 
   URL :odata/v3/TableName(2) OR TableName/2

    { "id": 5, "entity": "dbTableName(2)","body":[
         {"name":"shihab DATA updated"}
    ], "method": "PUT"},

DELETE : 
        URL : odata/v3/TableName(3) or TableName/3
    { "id": 6, "entity": "dbTableName", "method": "DELETE"}


BATCH :
    url : odata/v3/$batch
    method :POST 
    body   : arry
    -------- in body or payload formate should be like this ------

       [   { "id": 1, "entity": "dbTableName(2)", "method": "GET" },
    { "id": 2, "entity": "dbTableName?$top=0", "method": "GET" },
    { "id": 3, "entity": "dbTableName?$top=0", "method": "GET"},
  
     { "id": 4, "entity": "dbTableName","body":[
         {"name":"shihab" , "custom_id":"2112nd"}
     ], "method": "POST"},

    { "id": 5, "entity": "dbTableName(2)","body":[
         {"name":"shihab. updated"}
     ], "method": "PUT"},

    { "id": 6, "entity": "dbTableName(3)", "method": "DELETE"}

]