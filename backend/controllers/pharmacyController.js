const MedicineListing = require('../models/MedicineListing');

function listingFields(body) {
  return {
    medicineName: body.medicineName,
    brand: body.brand,
    category: body.category,
    description: body.description,
    price: body.price,
    stockQuantity: body.stockQuantity
  };
}

async function listOwnMedicines(req, res) {
  const medicines = await MedicineListing.find({ pharmacy: req.user.id }).sort({ updatedAt: -1 });
  return res.json({ medicines });
}

async function addMedicine(req, res) {
  const medicine = await MedicineListing.create({
    ...listingFields(req.body || {}),
    pharmacy: req.user.id
  });
  return res.status(201).json({ medicine });
}

async function updateMedicine(req, res) {
  const medicine = await MedicineListing.findOneAndUpdate(
    { _id: req.params.id, pharmacy: req.user.id },
    listingFields(req.body || {}),
    { new: true, runValidators: true }
  );
  if (!medicine) {
    return res.status(404).json({ message: 'Medicine listing not found.' });
  }
  return res.json({ medicine });
}

async function deleteMedicine(req, res) {
  const medicine = await MedicineListing.findOneAndDelete({
    _id: req.params.id,
    pharmacy: req.user.id
  });
  if (!medicine) {
    return res.status(404).json({ message: 'Medicine listing not found.' });
  }
  return res.json({ message: 'Medicine listing deleted.' });
}

module.exports = { listOwnMedicines, addMedicine, updateMedicine, deleteMedicine };
