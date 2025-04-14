const mongoose = require('mongoose');

// Define the Payment schema
const paymentSchema = new mongoose.Schema({
  session_id: {
    type: String,
    required: true,
  },
  payment_status: {
    type: String,
    required: true,
    enum: ['succeeded', 'failed', 'pending'],
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  from_user_id: {
    type: String, 
    required: true,
  },
  to_user_id: {
    type: String,
    required: true,
  },


});

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
