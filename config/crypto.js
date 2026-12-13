const crypto = require('crypto');
const key = () => Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // 32 bytes
exports.encrypt = (text) => {
  if (!text) return '';
  const iv = crypto.randomBytes(12); // new IV every time
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map(b => b.toString('hex')).join(':');
};
exports.decrypt = (value) => {
  if (!value) return '';
  const [iv, tag, data] = value.split(':').map(h => Buffer.from(h, 'hex'));
  const d = crypto.createDecipheriv('aes-256-gcm', key(), iv, { authTagLength: 16 });
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString('utf8');
};
