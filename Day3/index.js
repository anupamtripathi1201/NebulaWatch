const express = require('express');

const app = express();

const mysql = require('mysql2/promise');

const PORT = 3000;



//Creating a pool where i can have multiple Databses where i can use 
const pool = mysql.createPool({
 host : 'localhost',
 user : 'root',
 database : 'nebulawatch',
 password : 'Anupammysql',
 waitForConnections : true,
 connectionLimit : 10,
 queueLimit : 0



});

//Now to use middleware so that whatever i gave as an input will be served as a json file 

app.use(express.json());

app.get('/',(req,res)=>{
    console.log("Someone Asked for a metrics!!");
    res.json({message : 'Wellcome to nebulawatch metrics'});
})

//POST Request

app.post('/metrics',async (req,res)=>{

    try {
        const {name,value } = req.body;

        const queryText = 'INSERT INTO metrics(metric_name,value) VALUES(?,?)';
        const queryValues = [name,value];

        const [result]= await pool.execute(queryText,queryValues);

        console.log("Data Saved successfully");
        console.log("Inserted ID : ",result.insertId);

        res.status(201).json({
            status : 'success',
            data: {
                id : result.insertId,
                name : name,
                value : value
            }
        })
        
    } catch (error) {
       console.log("Error") 
    }

})

app.listen(PORT,(req,res)=>{
    console.log("Server is running!!")
})
