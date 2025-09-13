import Transaction from '../models/Transaction.js';

export const createTransaction = async (req, res) => {
  try {
    const { title, amount, date, category, notes } = req.body;
    if (!title || amount === undefined || !date) {
      return res.status(400).json({ message: 'title, amount and date are required' });
    }
    const tx = new Transaction({
      user: req.user._id,
      title,
      amount,
      date: new Date(date),
      category: category || 'General',
      notes
    });
    await tx.save();
    return res.status(201).json(tx);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const { startDate, endDate, category, q } = req.query;
    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (startDate || endDate) filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
    if (q) filter.title = { $regex: q, $options: 'i' };

    const txs = await Transaction.find(filter).sort({ date: -1 });
    return res.json(txs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    return res.json(tx);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });

    const { title, amount, date, category, notes } = req.body;
    if (title !== undefined) tx.title = title;
    if (amount !== undefined) tx.amount = amount;
    if (date !== undefined) tx.date = new Date(date);
    if (category !== undefined) tx.category = category;
    if (notes !== undefined) tx.notes = notes;

    await tx.save();
    return res.json(tx);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    return res.json({ message: 'Transaction deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
