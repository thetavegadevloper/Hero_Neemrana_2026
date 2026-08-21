
const express = require('express');
const router = express.Router();
const defectMasterController = require('../controllers/defectController');

router.post('/', defectMasterController.createDefect);
router.get('/', defectMasterController.getAllDefects);
router.get('/search', defectMasterController.searchDefects);
router.get('/category/:category', defectMasterController.getDefectsByCategory);
router.get('/code/:code', defectMasterController.getDefectByCode);
router.get('/:id', defectMasterController.getDefectById);
router.put('/:id', defectMasterController.updateDefect);
router.delete('/:id', defectMasterController.deleteDefect);

module.exports = router;