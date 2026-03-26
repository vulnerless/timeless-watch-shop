const express = require('express');
const router = express.Router();
const Stripe = require('stripe');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock');

router.post('/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const lineItems = items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.qty,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: 'http://localhost:5005/success.html?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'http://localhost:5005/cart.html',
    });

    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create session', error: error.message });
  }
});

router.get('/checkout-session/:sessionId', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    res.json({
      id: session.id,
      paymentStatus: session.payment_status,
      customerEmail: session.customer_details?.email || '',
      customerName: session.customer_details?.name || ''
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch checkout session', error: error.message });
  }
});

module.exports = router;