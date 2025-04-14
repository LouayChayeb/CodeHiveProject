const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);


exports.createPaymentSession = async (req, res) => {
  const { fromUserId, toUserId, roomId, success_url, cancel_url } = req.body;

  if (!fromUserId || !toUserId || !roomId) {
    return res.status(400).json({ 
      error: 'fromUserId, toUserId and roomId are required' 
    });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { 
            name: 'Tutoring Session',
            description: `Room: ${roomId}` 
          },
          unit_amount: 2500, 
        },
        quantity: 1,
      }],
      mode: 'payment',
      metadata: { 
        from_user: fromUserId, 
        to_user: toUserId,
        room_id: roomId
      },
      success_url: success_url || `${req.headers.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancel_url || `${req.headers.origin}/chat`,
    });

    res.json({ 
      url: session.url,
      session_id: session.id 
    });
  } catch (error) {
    console.error('Error creating Stripe session:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      details: error.message 
    });
  }
};

exports.handlePaymentSuccess = async (req, res) => {
  const { session_id } = req.query;

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    const paymentIntent = await stripe.paymentIntents.retrieve(session.payment_intent);

     const paymentDetails = {
      session_id: session.id,
      payment_status: paymentIntent.status,
      amount: paymentIntent.amount_received / 100, 
      currency: paymentIntent.currency,
      from_user_id: session.metadata.from_user,
      to_user_id: session.metadata.to_user,
    };

    const Payment = require('../DB/paymentModel');

    const payment = new Payment(paymentDetails);
    await payment.save(); 

    res.send('Payment Successful! Your payment has been recorded.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Payment failed. Please try again.');
  }
};

exports.fetchPaymentsByTutorID = async (req, res) => {
  try {
    const Payment = require('../DB/paymentModel');
    const { tutorID } = req.query;
    
    
    if (!tutorID) {
      return res.status(400).json({ error: 'Tutor ID is required' });
    }

    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
  
    const payments = await Payment.find({ to_user_id: tutorID })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    
    const totalCount = await Payment.countDocuments({ to_user_id: tutorID });

    
    const totalEarningsResult = await Payment.aggregate([
      { 
        $match: { 
          to_user_id: tutorID,
        } 
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: '$amount' } 
        } 
      }
    ]);

    const totalEarnings = totalEarningsResult[0]?.total || 0;

    res.json({
      success: true,
      data: {
        payments,
        stats: {
          total_earnings: totalEarnings,
          total_payments: totalCount
        },
        pagination: {
          current_page: page,
          total_pages: Math.ceil(totalCount / limit),
          total_items: totalCount
        }
      }
    });

  } catch (err) {
    console.error('Error fetching payments:', err);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch payment history' 
    });
  }
};