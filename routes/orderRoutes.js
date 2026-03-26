const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

router.post('/', async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      userId,
      customerEmail,
      stripeSessionId,
      paymentResult
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    } else {
      if (stripeSessionId) {
        const existingOrder = await Order.findOne({ stripeSessionId });
        if (existingOrder) {
          res.status(200).json(existingOrder);
          return;
        }
      }

      const order = new Order({
        orderItems,
        userId,
        customerEmail,
        stripeSessionId,
        paymentResult,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        isPaid: true,
        paidAt: new Date()
      });

      const createdOrder = await order.save();
      res.status(201).json(createdOrder);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
});

router.get('/myorders/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
});

router.get('/by-email/:email', async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const orders = await Order.find({ customerEmail: email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders by email', error: error.message });
  }
});

module.exports = router;
