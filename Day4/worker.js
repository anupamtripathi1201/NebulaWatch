const { Worker, tryCatch } = require('bullmq');
const IORedis = require('ioredis');
const mysql = require('mysql2/promise');


const mysqlPool = mysql.createPool({
    host : 'localhost',
    user  :'root',
    database : 'nebulawatch',
    password : 'Anupammysql',
    waitForConnections: true,
    connectionLimit : 10,
    queueLimit : 0
});

const connection = new IORedis({
    maxRetriesPerRequest : null
})


const processor = async (job) =>{
    try{
        const {name,value }= job.data;
        console.log(`WORKER is proccessing ${job.id } for : ${name},${value} `);

        const query = 'INSERT INTO metrics(metric_name,value) VALUES (?,?)';
        const queryValues =[name,values];
        const[result ]= await mysqlPool.execute(query,queryValues);
        return result.insertId;
    }
    catch{err}{
        console.log("Error occur");
        return err;
    }


};

const worker = new Worker('metrics-queue',processor,{connection});

console.log("Worker is running");