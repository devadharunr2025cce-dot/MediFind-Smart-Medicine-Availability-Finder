const MedicineListing = require('../models/MedicineListing');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function searchMedicines(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const filter = query
    ? {
        $or: ['medicineName', 'brand', 'category'].map((field) => ({
          [field]: { $regex: escapeRegex(query), $options: 'i' }
        }))
      }
    : {};
  const medicines = await MedicineListing.find(filter)
    .sort({ price: 1, medicineName: 1 })
    .populate('pharmacy', 'name email pharmacyName phone address')
    .lean();
  return res.json({ medicines });
}

module.exports = { searchMedicines };
