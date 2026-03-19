var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.send({ ok: true, name: 'nnptud-c5' });
});

module.exports = router;
