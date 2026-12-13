const { Product, Category } = require('../models');
const { encrypt, decrypt } = require('../config/crypto');
const done = (req, res, text, url = '/') => { req.session.flash = text; res.redirect(url); };
const pick = b => ({ name: b.name, category: b.category, quantity: b.quantity, price: b.price,
  reorderLevel: b.reorderLevel, supplierContact: encrypt(String(b.supplierContact || '').trim()) });
const showForm = async (res, product, error = null) =>
  res.status(error ? 400 : 200).render('form', { product, error, categories: await Category.find().sort('name') });

exports.list = async (req, res) => {
  const q = String(req.query.q || ''), category = String(req.query.category || '');
  const sort = ['name', 'quantity', '-price'].includes(req.query.sort) ? req.query.sort : 'name';
  const low = { $expr: { $lte: ['$quantity', '$reorderLevel'] } };
  const filter = req.query.low ? { ...low } : {};
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = category;
  const [products, categories, total, lowCount] = await Promise.all([
    Product.find(filter).populate('category').sort(sort), Category.find().sort('name'),
    Product.countDocuments(), Product.countDocuments(low)]);
  res.render('dashboard', { products, categories, total, lowCount, q, category, sort, low: req.query.low });
};
exports.newForm = (req, res) => showForm(res, {});
exports.details = async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate('category');
  if (!product) return next();
  res.render('details', { product, contact: decrypt(product.supplierContact) });
};
exports.editForm = async (req, res, next) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return next();
  product.supplierContact = decrypt(product.supplierContact);
  showForm(res, product);
};
exports.save = async (req, res, next) => {
  const { id } = req.params;
  try {
    const product = id ? await Product.findById(id) : new Product();
    if (!product) return next();
    await product.set(pick(req.body)).save();
    done(req, res, id ? 'Product updated.' : 'Product added.', '/products/' + product.id);
  } catch (e) {
    if (!['ValidationError', 'CastError'].includes(e.name)) throw e;
    showForm(res, { ...req.body, _id: id }, e.message);
  }
};
exports.remove = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  done(req, res, 'Product deleted.');
};
