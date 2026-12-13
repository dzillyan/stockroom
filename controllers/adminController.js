const bcrypt = require('bcryptjs');
const { User, Category } = require('../models');
const back = (req, res, text) => { req.session.flash = text; res.redirect('/admin'); };
exports.page = async (req, res) => res.render('admin', {
  users: await User.find().sort('username'), categories: await Category.find().sort('name') });
exports.addUser = async (req, res) => {
  const { username, password = '', role } = req.body;
  if (password.length < 8) return back(req, res, 'Password needs at least 8 characters.');
  try {
    await User.create({ username, role, passwordHash: await bcrypt.hash(password, 12) });
    back(req, res, 'User added.');
  } catch { back(req, res, 'Could not add user. Check the username is unique and 3+ characters.'); }
};
exports.setRole = async (req, res) => {
  if (req.params.id === req.user.id) return back(req, res, 'You cannot change your own role.');
  await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true });
  back(req, res, 'Role updated.');
};
exports.addCategory = async (req, res) => {
  try { await Category.create({ name: req.body.name }); back(req, res, 'Category added.'); }
  catch { back(req, res, 'Category is blank or already exists.'); }
};
