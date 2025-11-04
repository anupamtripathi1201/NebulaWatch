require('dotenv').config();


const { Worker } = require('bullmq');

const IORedis = require('ioredis');

const mysql = require('mysql2/promise')

const mysqlPool = mysql.createPool({
    host : process.env.DB_HOST,
    user: process.env.DB_USER,
    password : process.env.DB_PASSWORD,
    database : process.env.DB_DATABASE,
    waitForConnections : true,
    connectionLimit : 10,
    queueLimit : 0

});


const connection = new IORedis({
    maxRetriesPerRequest : null
});

const processor = async(job)=>{
    try{
        const { nam ,value } = job.data
        const queryText = 'INSERT INTO metrics(metric_name,value) VALUES (?,?)';
        const queryValues = [nam,values];
        const [result ]= await mysqlPool.execute(queryText,queryValues);
        return result.insertId;

    } catch (error) {
        throw error;
        
    }
};
    const worker = new Worker('metrics-queue',processor,{connection});

    console.log("Worker is working...")
