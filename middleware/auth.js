const { User } = require('../models');
// Reloads the user each request so role changes apply right away
exports.requireLogin = async (req, res, next) => {
  const user = req.session.userId && await User.findById(req.session.userId);
  if (!user) return res.redirect('/login');
  req.user = res.locals.user = user;
  next();
};
exports.requireAdmin = (req, res, next) =>
  req.user.role === 'admin' ? next()
    : res.status(403).render('message', { title: 'Access denied', text: 'Only an admin can do this.' });
