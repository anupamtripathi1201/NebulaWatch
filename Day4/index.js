const express = require('express');

const app = express();

const PORT = 3000;

const { Queue, tryCatch } = require('bullmq');
const IORedis = require('ioredis');

const connection = new IORedis({
    maxRetriesPerRequest : null
});

const metricsQueue = new Queue('metric-queue',{connection});

app.use(express.json());

app.get('/',(req,res)=>{
    console.log("Someome Asked for the metrics");
    res.json({
        message : 'Welcome to nebulawatch metrics'
    });
});

app.post('/metrics',async (req,res)=>{
    try {
        const {name ,value }= req.body;

        if(!name ||value == undefined){
            return req.statusCode(400).json({status : 'error',message : 'Some details are missing'});
        }

        const job = await metricsQueue.add('new-metrics',{
            name : name,
            value : value
        });
        console.log(`API: Added job ${job.id} to the queue for ${name}`);
        res.status(202).json({
            status: "success",
            jobId: job.id
        });
    } catch (err) {

        console.error('API: Error adding job to queue:', err.stack);
        res.status(500).json({
            status: "error",
            message: "Failed to add metric to queue"
        });

        
    }
});

app.listen(PORT,(req,res)=>{
    console.log("Server is running!!");
});