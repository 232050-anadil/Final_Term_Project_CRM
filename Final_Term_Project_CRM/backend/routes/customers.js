const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   GET /api/customers
// @desc    Get all customers with optional search and filter
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { search, status, page = 1, limit = 50 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && ['Lead', 'Active', 'Inactive'].includes(status)) {
      query.status = status;
    }

    const customers = await Customer.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Customer.countDocuments(query);

    res.json({ customers, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching customers.' });
  }
});

// @route   GET /api/customers/stats
// @desc    Get customer statistics for dashboard
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const total = await Customer.countDocuments();
    const active = await Customer.countDocuments({ status: 'Active' });
    const leads = await Customer.countDocuments({ status: 'Lead' });
    const inactive = await Customer.countDocuments({ status: 'Inactive' });
    const totalBilled = await Customer.aggregate([
      { $group: { _id: null, total: { $sum: '$totalBilled' } } },
    ]);

    res.json({
      total,
      active,
      leads,
      inactive,
      totalBilled: totalBilled[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats.' });
  }
});

// @route   GET /api/customers/:id
// @desc    Get single customer
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
    res.json({ customer });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching customer.' });
  }
});

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, address, status, services, notes } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and phone are required.' });
    }

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'A customer with this email already exists.' });
    }

    const customer = await Customer.create({
      name, email, phone, company, address, status, services, notes,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Customer created successfully.', customer });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join('. ') });
    }
    res.status(500).json({ message: 'Error creating customer.' });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
    res.json({ message: 'Customer updated successfully.', customer });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join('. ') });
    }
    res.status(500).json({ message: 'Error updating customer.' });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete customer
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
    res.json({ message: 'Customer deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting customer.' });
  }
});

module.exports = router;
