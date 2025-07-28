const express = require('express');
const router = express.Router();
const { upload, uploadArchivo } = require('../controllers/uploadController');

router.post('/upload', upload.single('archivo'), uploadArchivo);

module.exports = router;

