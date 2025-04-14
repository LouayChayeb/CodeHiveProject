const express = require('express');
const { createPaymentSession, handlePaymentSuccess,fetchPaymentsByTutorID } = require('../payment/payment_controller');
const router = express.Router();

 router.post('/create-payment-session', createPaymentSession);
 router.get('/success', handlePaymentSuccess);
 router.get('/my-payments', fetchPaymentsByTutorID);
module.exports = router;
