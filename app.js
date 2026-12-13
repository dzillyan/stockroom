require('dotenv').config({ quiet: true });
const express = require('express'), session = require('express-session');
const MongoStore = require('connect-mongo');
const connect = require('./config/database');
const prod = process.env.NODE_ENV === 'production';
const app = express();
app.set('view engine', 'ejs');
app.set('trust proxy', 1); // needed for secure cookies behind the host's proxy
app.use(express.static('public'), express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: { httpOnly: true, secure: prod, sameSite: 'lax', maxAge: 60 * 60 * 1000 }
}));
app.use((req, res, next) => {
  req.body ||= {};
  res.locals.user = null;
  res.locals.flash = req.session.flash; delete req.session.flash;
  next();
});
app.use(require('./routes'));
app.use((req, res) => res.status(404).render('message', { title: 'Not found', text: 'That page does not exist.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('message', { title: 'Something went wrong', text: 'Go back and try again.' });
});
connect().then(() => app.listen(process.env.PORT || 3000, () => console.log('Stockroom running')))
  .catch(e => { console.error(e); process.exit(1); });
