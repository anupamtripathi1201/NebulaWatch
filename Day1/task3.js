// Part 1: Buffers (Raw binary data)
console.log("--- Buffers ---");
const myString = "metric:cpu,value:75";
const myBuffer = Buffer.from(myString);

console.log("Original String:", myString);
console.log("As a Buffer:", myBuffer); // This is how Node.js sees the raw data
console.log("Buffer back to String:", myBuffer.toString());
console.log("\n");


// Part 2: Streams (Processing data in small chunks)
console.log("--- Streams ---");
const fs = require('fs'); // The built-in File System module

// Create a dummy log file to read from
fs.writeFileSync('log.txt', 'line 1\nline 2\nline 3\n');

// Create a stream to read the file
const readStream = fs.createReadStream('./log.txt');

// Set up listeners for events
readStream.on('data', (chunk) => {
    console.log("Received a chunk of data:");
    console.log(chunk.toString());
});

readStream.on('end', () => {
    console.log("Finished reading the file.");
});