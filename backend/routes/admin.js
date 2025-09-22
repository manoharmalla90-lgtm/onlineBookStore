const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// simple admin alert endpoint. In real life protect by roles.
router.post('/alert', auth, async (req, res) => {
  const { message } = req.body;
  // we will use an in-memory simple socket emit by requiring the server's io instance.
  // For this scaffold, assume admin will call this and the server has a global `io` reference.
  // To keep things simple, the server.js also listens for 'adminAlert' via socket which will broadcast.
  // Here we simply return success; implement client-side emit to socket.io with event 'adminAlert'.
  res.json({ ok: true, message: 'Send a socket.io "adminAlert" from admin client to notify all users.' });
});

module.exports = router;
