const express = require('express');
const app = express();


const PORT = 3000;


//New MiddleWre


app.use(express.json());


app.post('/metrics',(req,res)=>{

    const metrics = req.body;

    res.status(201);
})



app.get('/metrics',(req,res)=>{
    console.log("Someone Asked for metrics!");

    res.json({msg : "Hey"})




})

app.listen(PORT,()=>{
    console.log("Server is Running......");
})