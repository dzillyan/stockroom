const bcrypt = require('bcryptjs');
const { User } = require('../models');
exports.form = (req, res) => res.render('login', { error: null });
exports.login = (req, res, next) => {
  const { username = '', password = '' } = req.body;
  User.findOne({ username: String(username).trim() }).then(async user => {
    if (!user || !await bcrypt.compare(String(password), user.passwordHash))
      return res.status(401).render('login', { error: 'Wrong username or password.' });
    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.userId = user.id;
      res.redirect('/');
    });
  }).catch(next);
};
exports.logout = (req, res, next) => req.session.destroy(err => {
  if (err) return next(err);
  res.clearCookie('connect.sid').redirect('/login');
});
