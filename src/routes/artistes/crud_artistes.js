<<<<<<< HEAD
const express = require('express');
const router = express.Router();
const {PrismaPg} = require('@prisma/adapter-pg')
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config')

// CREATE
router.post('/', upload.single('image'), async (req, res) => {
    try {
      const { nom, bio } = req.body;
      let photo_url = null;
  
      if (req.file && req.file.path) {
        photo_url = req.file.path; // URL Cloudinary générée
      }
  
      const artiste = await prisma.artistes.create({
        data: { nom, bio, photo_url }
      });
  
      res.status(201).json(artiste);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur serveur lors de la création' });
    }
  });

// READ all
router.get('/', async (req, res) => {
  try {
    const artistes = await prisma.artistes.findMany({
      orderBy: { created_at: 'desc' }
    });
    res.json(artistes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ one
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const artiste = await prisma.artistes.findUnique({ where: { id: parseInt(id) } });
    if (!artiste) return res.status(404).json({ error: 'Artiste non trouvé' });
    res.json(artiste);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// UPDATE
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
      const { id } = req.params;
      const { nom, bio } = req.body;
      let dataToUpdate = { nom, bio };
  
      if (req.file && req.file.path) {
        dataToUpdate.photo_url = req.file.path;
      }
  
      const artiste = await prisma.artistes.update({
        where: { id: parseInt(id) },
        data: dataToUpdate
      });
  
      res.json(artiste);
    } catch (err) {
      console.error(err);
      if (err.code === 'P2025') return res.status(404).json({ error: 'Artiste non trouvé' });
      res.status(500).json({ error: 'Erreur serveur lors de la mise à jour' });
    }
  });

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.artistes.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Artiste supprimé avec succès' });
  } catch (err) {
    console.error(err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Artiste non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
  }
});

module.exports = router;
=======
const express = require('express');
const router = express.Router();
const {PrismaPg} = require('@prisma/adapter-pg')
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config')

// CREATE
router.post('/', upload.single('image'), async (req, res) => {
    try {
      const { nom, bio } = req.body;
      let photo_url = null;
  
      if (req.file && req.file.path) {
        photo_url = req.file.path; // URL Cloudinary générée
      }
  
      const artiste = await prisma.artistes.create({
        data: { nom, bio, photo_url }
      });
  
      res.status(201).json(artiste);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur serveur lors de la création' });
    }
  });

// READ all
router.get('/', async (req, res) => {
  try {
    const artistes = await prisma.artistes.findMany({
      orderBy: { created_at: 'desc' }
    });
    res.json(artistes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ one
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const artiste = await prisma.artistes.findUnique({ where: { id: parseInt(id) } });
    if (!artiste) return res.status(404).json({ error: 'Artiste non trouvé' });
    res.json(artiste);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// UPDATE
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
      const { id } = req.params;
      const { nom, bio } = req.body;
      let dataToUpdate = { nom, bio };
  
      if (req.file && req.file.path) {
        dataToUpdate.photo_url = req.file.path;
      }
  
      const artiste = await prisma.artistes.update({
        where: { id: parseInt(id) },
        data: dataToUpdate
      });
  
      res.json(artiste);
    } catch (err) {
      console.error(err);
      if (err.code === 'P2025') return res.status(404).json({ error: 'Artiste non trouvé' });
      res.status(500).json({ error: 'Erreur serveur lors de la mise à jour' });
    }
  });

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.artistes.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Artiste supprimé avec succès' });
  } catch (err) {
    console.error(err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Artiste non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
  }
});

module.exports = router;
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
