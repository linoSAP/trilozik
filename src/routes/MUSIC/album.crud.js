<<<<<<< HEAD
const express = require('express');
const router = express.Router();
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config');

// CREATE album
router.post('/', upload.single('cover'), async (req, res) => {
  try {
    const { titre, artiste_id, date_sortie } = req.body;
    let cover_url = null;

    if (req.file && req.file.path) {
      cover_url = req.file.path; // URL Cloudinary
    }

    const album = await prisma.albums.create({
      data: {
        titre,
        artiste_id: parseInt(artiste_id),
        date_sortie: date_sortie ? new Date(date_sortie) : null,
        cover_url
      }
    });

    res.status(201).json(album);
  } catch (err) {
    console.error('Erreur création album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la création de l’album' });
  }
});

// READ all albums
router.get('/', async (req, res) => {
  try {
    const albums = await prisma.albums.findMany({
      include: {
        artistes: { select: { id: true, nom: true, photo_url: true } } // jointure artiste
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(albums);
  } catch (err) {
    console.error('Erreur récupération albums:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des albums' });
  }
});

// READ one album
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const album = await prisma.albums.findUnique({
      where: { id: parseInt(id) },
      include: {
        artistes: { select: { id: true, nom: true, photo_url: true } }
      }
    });
    if (!album) return res.status(404).json({ error: 'Album non trouvé' });
    res.json(album);
  } catch (err) {
    console.error('Erreur récupération album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération de l’album' });
  }
});

// UPDATE album
router.put('/:id', upload.single('cover'), async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, artiste_id, date_sortie } = req.body;

    let dataToUpdate = {
      titre,
      artiste_id: artiste_id ? parseInt(artiste_id) : undefined,
      date_sortie: date_sortie ? new Date(date_sortie) : undefined
    };

    if (req.file && req.file.path) {
      dataToUpdate.cover_url = req.file.path;
    }

    const album = await prisma.albums.update({
      where: { id: parseInt(id) },
      data: dataToUpdate
    });

    res.json(album);
  } catch (err) {
    console.error('Erreur mise à jour album:', err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Album non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la mise à jour de l’album' });
  }
});

// DELETE album
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.albums.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Album supprimé avec succès' });
  } catch (err) {
    console.error('Erreur suppression album:', err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Album non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la suppression de l’album' });
  }
});

// READ albums d’un artiste
router.get('/artiste/:artisteId', async (req, res) => {
    try {
      const { artisteId } = req.params;
  
      const albums = await prisma.albums.findMany({
        where: { artiste_id: parseInt(artisteId) },
        include: {
          artistes: { select: { id: true, nom: true, photo_url: true } }
        },
        orderBy: { date_sortie: 'desc' }
      });
  
      if (albums.length === 0) {
        return res.status(404).json({ error: 'Aucun album trouvé pour cet artiste' });
      }
  
      res.json(albums);
    } catch (err) {
      console.error('Erreur récupération albums par artiste:', err);
      res.status(500).json({ error: 'Erreur serveur lors de la récupération des albums' });
    }
  });

module.exports = router;
=======
const express = require('express');
const router = express.Router();
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config');

// CREATE album
router.post('/', upload.single('cover'), async (req, res) => {
  try {
    const { titre, artiste_id, date_sortie } = req.body;
    let cover_url = null;

    if (req.file && req.file.path) {
      cover_url = req.file.path; // URL Cloudinary
    }

    const album = await prisma.albums.create({
      data: {
        titre,
        artiste_id: parseInt(artiste_id),
        date_sortie: date_sortie ? new Date(date_sortie) : null,
        cover_url
      }
    });

    res.status(201).json(album);
  } catch (err) {
    console.error('Erreur création album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la création de l’album' });
  }
});

// READ all albums
router.get('/', async (req, res) => {
  try {
    const albums = await prisma.albums.findMany({
      include: {
        artistes: { select: { id: true, nom: true, photo_url: true } } // jointure artiste
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(albums);
  } catch (err) {
    console.error('Erreur récupération albums:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des albums' });
  }
});

// READ one album
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const album = await prisma.albums.findUnique({
      where: { id: parseInt(id) },
      include: {
        artistes: { select: { id: true, nom: true, photo_url: true } }
      }
    });
    if (!album) return res.status(404).json({ error: 'Album non trouvé' });
    res.json(album);
  } catch (err) {
    console.error('Erreur récupération album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération de l’album' });
  }
});

// UPDATE album
router.put('/:id', upload.single('cover'), async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, artiste_id, date_sortie } = req.body;

    let dataToUpdate = {
      titre,
      artiste_id: artiste_id ? parseInt(artiste_id) : undefined,
      date_sortie: date_sortie ? new Date(date_sortie) : undefined
    };

    if (req.file && req.file.path) {
      dataToUpdate.cover_url = req.file.path;
    }

    const album = await prisma.albums.update({
      where: { id: parseInt(id) },
      data: dataToUpdate
    });

    res.json(album);
  } catch (err) {
    console.error('Erreur mise à jour album:', err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Album non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la mise à jour de l’album' });
  }
});

// DELETE album
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.albums.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Album supprimé avec succès' });
  } catch (err) {
    console.error('Erreur suppression album:', err);
    if (err.code === 'P2025') return res.status(404).json({ error: 'Album non trouvé' });
    res.status(500).json({ error: 'Erreur serveur lors de la suppression de l’album' });
  }
});

// READ albums d’un artiste
router.get('/artiste/:artisteId', async (req, res) => {
    try {
      const { artisteId } = req.params;
  
      const albums = await prisma.albums.findMany({
        where: { artiste_id: parseInt(artisteId) },
        include: {
          artistes: { select: { id: true, nom: true, photo_url: true } }
        },
        orderBy: { date_sortie: 'desc' }
      });
  
      if (albums.length === 0) {
        return res.status(404).json({ error: 'Aucun album trouvé pour cet artiste' });
      }
  
      res.json(albums);
    } catch (err) {
      console.error('Erreur récupération albums par artiste:', err);
      res.status(500).json({ error: 'Erreur serveur lors de la récupération des albums' });
    }
  });

module.exports = router;
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
