const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');
const PDFDocument = require('pdfkit');

router.use(protect);

// @route   GET /api/invoices
// @desc    Get all invoices
// @access  Private
router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate('customer', 'name email company')
      .sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching invoices.' });
  }
});

// @route   GET /api/invoices/:id
// @desc    Get single invoice
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer');
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });
    res.json({ invoice });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching invoice.' });
  }
});

// @route   POST /api/invoices
// @desc    Create new invoice
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { customer, items, tax = 0, discount = 0, dueDate, notes, status } = req.body;

    if (!customer || !items || items.length === 0) {
      return res.status(400).json({ message: 'Customer and at least one item are required.' });
    }

    const customerExists = await Customer.findById(customer);
    if (!customerExists) return res.status(404).json({ message: 'Customer not found.' });

    // Calculate totals
    const processedItems = items.map((item) => ({
      ...item,
      total: item.quantity * item.unitPrice,
    }));

    const subtotal = processedItems.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = (subtotal * tax) / 100;
    const totalAmount = subtotal + taxAmount - discount;

    // Generate invoice number
    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    const invoice = await Invoice.create({
      invoiceNumber,
      customer,
      items: processedItems,
      subtotal,
      tax,
      discount,
      totalAmount,
      dueDate,
      notes,
      status: status || 'Draft',
      createdBy: req.user._id,
    });

    // Update customer totalBilled
    await Customer.findByIdAndUpdate(customer, {
      $inc: { totalBilled: totalAmount },
    });

    const populated = await invoice.populate('customer', 'name email company');
    res.status(201).json({ message: 'Invoice created successfully.', invoice: populated });
  } catch (err) {
    res.status(500).json({ message: 'Error creating invoice.' });
  }
});

// @route   GET /api/invoices/:id/pdf
// @desc    Download invoice as PDF
// @access  Private
router.get('/:id/pdf', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer');
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );

    doc.pipe(res);

    // Header
    doc.fontSize(28).font('Helvetica-Bold').fillColor('#1a1a2e').text('INVOICE', 50, 50);
    doc.fontSize(12).font('Helvetica').fillColor('#666')
      .text(`Invoice #: ${invoice.invoiceNumber}`, 50, 90)
      .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 50, 108)
      .text(`Due Date: ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}`, 50, 126)
      .text(`Status: ${invoice.status}`, 50, 144);

    // Company info (right side)
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#1a1a2e')
      .text('NexCRM Solutions', 350, 50, { align: 'right' });
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text('Air University, Islamabad', 350, 70, { align: 'right' })
      .text('contact@nexcrm.com', 350, 85, { align: 'right' });

    // Divider
    doc.moveTo(50, 170).lineTo(545, 170).strokeColor('#e0e0e0').stroke();

    // Bill To
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#333').text('BILL TO:', 50, 185);
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1a1a2e')
      .text(invoice.customer.name, 50, 203);
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(invoice.customer.email, 50, 218)
      .text(invoice.customer.company || '', 50, 233);

    // Items Table Header
    const tableTop = 275;
    doc.rect(50, tableTop, 495, 24).fill('#1a1a2e');
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#fff')
      .text('DESCRIPTION', 60, tableTop + 7)
      .text('QTY', 310, tableTop + 7)
      .text('UNIT PRICE', 360, tableTop + 7)
      .text('TOTAL', 470, tableTop + 7);

    // Items
    let y = tableTop + 30;
    invoice.items.forEach((item, i) => {
      if (i % 2 === 0) {
        doc.rect(50, y - 4, 495, 22).fill('#f8f9fa');
      }
      doc.fontSize(10).font('Helvetica').fillColor('#333')
        .text(item.description, 60, y)
        .text(String(item.quantity), 310, y)
        .text(`$${item.unitPrice.toFixed(2)}`, 360, y)
        .text(`$${item.total.toFixed(2)}`, 470, y);
      y += 24;
    });

    // Totals
    y += 10;
    doc.moveTo(350, y).lineTo(545, y).strokeColor('#e0e0e0').stroke();
    y += 10;

    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text('Subtotal:', 380, y).text(`$${invoice.subtotal.toFixed(2)}`, 470, y);
    y += 18;

    if (invoice.tax > 0) {
      doc.text(`Tax (${invoice.tax}%):`, 380, y)
        .text(`$${((invoice.subtotal * invoice.tax) / 100).toFixed(2)}`, 470, y);
      y += 18;
    }

    if (invoice.discount > 0) {
      doc.text('Discount:', 380, y).text(`-$${invoice.discount.toFixed(2)}`, 470, y);
      y += 18;
    }

    doc.moveTo(350, y).lineTo(545, y).strokeColor('#333').stroke();
    y += 8;
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1a1a2e')
      .text('TOTAL:', 380, y).text(`$${invoice.totalAmount.toFixed(2)}`, 470, y);

    // Notes
    if (invoice.notes) {
      y += 40;
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#333').text('Notes:', 50, y);
      doc.fontSize(10).font('Helvetica').fillColor('#666').text(invoice.notes, 50, y + 15);
    }

    // Footer
    doc.fontSize(9).font('Helvetica').fillColor('#aaa')
      .text('Thank you for your business!', 50, 750, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error generating PDF.' });
  }
});

// @route   DELETE /api/invoices/:id
// @desc    Delete invoice
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found.' });
    res.json({ message: 'Invoice deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting invoice.' });
  }
});

module.exports = router;
