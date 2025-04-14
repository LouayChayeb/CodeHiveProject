require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Eureka } = require('eureka-js-client');
const app = express();

 app.use(cors());
app.use(express.json());

 const paymentRoutes = require('./routes/payment_routes');
app.use('/api/payment', paymentRoutes);

 mongoose.connect(process.env.MONGODB_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err);
  });

  const client = new Eureka({
    instance: {
      app: 'payment-MS', 
      hostName: 'payment-microservice',
      ipAddr: '127.0.0.1',
      port: {
        '$': 7000,
        '@enabled': true,
      },
      vipAddress: 'payment-microservice',
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn',
      },
    },
    eureka: {
      host: 'localhost',
      port: 8761,
      servicePath: '/eureka/apps/',
    },
  });
  
  // Start the client
  client.start((error) => {
    console.log(error || 'Node.js service registered with Eureka');
  });
// Start the server
const PORT = process.env.PORT || 7000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
