function fetchMetrics(metrics_name){
    console.log(`Fetching Metrics from ${metrics_name}`);

    return new Promise((resolve,reject)=>{
        setTimeout(()=>{
            const metric_data = {
                name : "xyz",
                div : "a"
            };
            resolve(metric_data);
        },1500);
    })


}

async function catchMetrics(){

    const metrics = await fetchMetrics("metrics1");

    console.log("Found data : ",metrics );

    const metric2 = await fetchMetrics("metrics2");
    console.log(metric2);



}

catchMetrics();