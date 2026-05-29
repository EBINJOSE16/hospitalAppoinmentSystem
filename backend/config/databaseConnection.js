const mongoos = require("mongoose")

const databaseConnection =()=>{
     mongoos.connect(process.env.DB_URI).then((data)=>{
    console.log(`database is connected with ${data.connection.host}`);
    
 }).catch((err)=>{
    log(err)
 })
}
module.exports = databaseConnection;