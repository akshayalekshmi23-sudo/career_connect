const express = require('express');
const router = express.Router();
const { setCsrfCookie } = require('../middleware/csrf');

router.get('/token', setCsrfCookie, (req, res) => {
  res.status(200).json({
    success: true,
    csrfToken: req.csrfToken,
  });
});

module.exports = router;
