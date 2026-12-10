const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer.']
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email must be 254 characters or fewer.'],
      unique: true
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must be at least 8 characters.'],
      select: false
    },
    role: {
      type: String,
      enum: ['pharmacy', 'customer'],
      required: [true, 'Choose Pharmacy or Customer.']
    },
    pharmacyName: {
      type: String,
      trim: true,
      maxlength: [120, 'Pharmacy name must be 120 characters or fewer.'],
      required: function requirePharmacyName() { return this.role === 'pharmacy'; }
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [40, 'Phone number must be 40 characters or fewer.'],
      required: function requirePhone() { return this.role === 'pharmacy'; }
    },
    address: {
      type: String,
      trim: true,
      maxlength: [250, 'Address must be 250 characters or fewer.'],
      required: function requireAddress() { return this.role === 'pharmacy'; }
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.verifyPassword = function verifyPassword(password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
