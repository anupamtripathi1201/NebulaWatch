const express = require('express');
const { Queue } = require('bullmq');
require('dotenv').config();

const IORedis = require('ioredis');


const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;


const connection = mysql.createPool({
    host :process.env.DB_HOST,
    user : process.env.DB_USER,
    database : process.env.DB_DATABASE,
    password : process.env.DB_PASSWORD,
    waitForConnections: true,
    connectionLimit :10,
    queueLimit : 0


});


const redisConnection = new IORedis({
    maxRetriesPerRequest : null
});


const metricsQueue = new Queue('metrics-queue',{connection : redisConnection})
;


app.use(express.json());


app.get('/',(req,res)=>{
    console.log("Someone asked for the metrics");
})

app.post('/metrics',async (req,res)=>{
try{
    const { nam , value } = req.body;

    if(!nam || value == undefined){
        return res.status(400).json({message : 'Something is missing',status : 'error'})
    };

    const job = await metricsQueue.add('new-metrics',{nam,value});
    console.log(`Api added job ${job.id} to the queue ${nam}`);


    res.status(202).json({status : 'success',message : ' API Added!!'})
}catch(error){
    console.group("Error occured ");
    res.status(500).json({status : 'Error', message : 'Internal Server Error'});
}
})

//New Router added to read the db faster while caching in queue

app.get('/metrics/:metricName', async (req,res)=>{
    const { metricName } = req.params;

    const cacheKey = `metrics:${metricName}`;

    try{

        const cacheData = await redisConnection.get(cacheKey);

        if(cacheData){
            console.log("Cache Hit!!! for ",metricName);
            return res.status(200).json({
                status : 'success',
                source : 'cache',
                data : JSON.parse(cacheData)
            })
        }

        console.log("Cache Miss");

        const queryText = 'SELECT * from metrics WHERE metric_name = ? ORDER BY timestamp DESC LIMIT 100';

        const [ result ]= await connection.execute(queryText,[metricName]);

        await redisConnection.set(cacheKey,JSON.stringify(result),'EX',60);


        return res.status(200).json({
            status : 'success',
            source : 'DB',
            data :  result
        });


    }
    catch(error){
        console.log("ERROR");
        res.status(500).json({message : 'Failed to fetch metrics'});
    }





})

app.listen(PORT,(req,res)=>{
    console.log("Server is running..");
})