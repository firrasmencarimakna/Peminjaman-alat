const http = require('http');

async function main() {
  const req = http.request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/equipment/cmm6b6c8e0003j53owipykqox',
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        console.log("Status:", res.statusCode);
        console.log("Response:", data);
      });
    }
  );
  
  // Notice we send description here
  req.write(JSON.stringify({
    name: "piring",
    description: "this is from api " + Date.now(),
    status: "AVAILABLE",
    categoryId: "cmm6b5xie0001j53ocqikezrv"
  }));
  req.end();
}
main();
