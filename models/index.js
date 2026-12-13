const { Schema, model } = require('mongoose');
exports.User = model('User', new Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff'], default: 'staff' }
}, { timestamps: true }));
exports.Category = model('Category', new Schema({
  name: { type: String, required: true, unique: true, trim: true }
}));
exports.Product = model('Product', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  quantity: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  reorderLevel: { type: Number, default: 5, min: 0 },
  supplierContact: { type: String, default: '' } // stored encrypted
}, { timestamps: true }));
