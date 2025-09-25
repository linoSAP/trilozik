<<<<<<< HEAD
const express = require('express');
const router = express.Router();
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../../../generated/prisma/client');
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config');

// ============================================
// UTILITAIRES ET VALIDATION
// ============================================

// Validation des données morceau
const validateMorceauData = (data) => {
  const errors = [];
  
  if (!data.titre || data.titre.trim().length === 0) {
    errors.push('Le titre est requis');
  }
  
  if (data.album_id && isNaN(parseInt(data.album_id))) {
    errors.push('album_id doit être un nombre');
  }
  
  if (data.duree && (isNaN(parseInt(data.duree)) || parseInt(data.duree) <= 0)) {
    errors.push('La durée doit être un nombre positif');
  }

  return errors;
};

// Parser les artistes (compatible ancien + nouveau format)
const parseArtistes = (artistesString) => {
  if (!artistesString) return [];
  
  try {
    const artistesData = JSON.parse(artistesString);
    
    // Nouveau format: { principaux: [1, 2], featurings: [3, 4] }
    if (artistesData && typeof artistesData === 'object' && !Array.isArray(artistesData)) {
      const allArtistes = [];
      
      // Ajouter les principaux d'abord
      if (artistesData.principaux) {
        artistesData.principaux.forEach(id => allArtistes.push(parseInt(id)));
      }
      
      // Puis les featurings
      if (artistesData.featurings) {
        artistesData.featurings.forEach(id => allArtistes.push(parseInt(id)));
      }
      
      return allArtistes;
    }
    
    // Ancien format: [1, 2, 3]
    if (Array.isArray(artistesData)) {
      return artistesData.map(id => parseInt(id));
    }
    
    return [];
  } catch (error) {
    throw new Error('Format artistes invalide');
  }
};

// Mise à jour intelligente des associations artistes
const updateArtisteAssociations = async (morceauId, newArtisteIds) => {
  // Récupérer les associations actuelles
  const currentAssociations = await prisma.morceau_artistes.findMany({
    where: { morceau_id: morceauId },
    select: { artiste_id: true }
  });
  
  const currentArtisteIds = currentAssociations.map(assoc => assoc.artiste_id);
  
  // Identifier les changements
  const toAdd = newArtisteIds.filter(id => !currentArtisteIds.includes(id));
  const toRemove = currentArtisteIds.filter(id => !newArtisteIds.includes(id));
  
  // Exécuter les changements si nécessaire
  if (toAdd.length > 0 || toRemove.length > 0) {
    await prisma.$transaction(async (tx) => {
      // Supprimer les associations obsolètes
      if (toRemove.length > 0) {
        await tx.morceau_artistes.deleteMany({
          where: {
            morceau_id: morceauId,
            artiste_id: { in: toRemove }
          }
        });
      }
      
      // Ajouter les nouvelles associations
      if (toAdd.length > 0) {
        const newAssociations = toAdd.map(artiste_id => ({
          morceau_id: morceauId,
          artiste_id
        }));
        
        await tx.morceau_artistes.createMany({
          data: newAssociations
        });
      }
    });
  }
};

// ============================================
// ROUTES CRUD AMÉLIORÉES
// ============================================

// CREATE morceau avec validation et gestion d'erreurs
router.post('/', upload.single('fichier'), async (req, res) => {
  try {
    const { titre, album_id, duree, gratuit, artistes } = req.body;
    
    // Validation des données
    const errors = validateMorceauData(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    // Parser les artistes
    let artisteIds = [];
    try {
      artisteIds = parseArtistes(artistes);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    
    // Vérifier qu'il y a au moins un artiste
    if (artisteIds.length === 0) {
      return res.status(400).json({ error: 'Au moins un artiste est requis' });
    }
    
    const fichier_url = req.file ? req.file.path : null;
    
    // Transaction pour créer le morceau et ses associations
    const result = await prisma.$transaction(async (tx) => {
      // Création du morceau
      const morceau = await tx.morceaux.create({
        data: {
          titre: titre.trim(),
          album_id: album_id ? parseInt(album_id) : null,
          duree: duree ? parseInt(duree) : null,
          fichier_url,
          gratuit: gratuit !== undefined ? gratuit === 'true' : true
        }
      });
      
      // Créer les associations artistes
      if (artisteIds.length > 0) {
        const associations = artisteIds.map(artiste_id => ({
          morceau_id: morceau.id,
          artiste_id
        }));
        
        await tx.morceau_artistes.createMany({
          data: associations
        });
      }
      
      // Retourner le morceau complet
      return await tx.morceaux.findUnique({
        where: { id: morceau.id },
        include: {
          albums: true,
          morceau_artistes: { 
            include: { artistes: true }
          }
        }
      });
    });
    
    res.status(201).json(result);
    
  } catch (err) {
    console.error('Erreur création morceau:', err);
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'Erreur de contrainte unique' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Référence invalide (artiste ou album inexistant)' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la création du morceau' });
  }
});

// READ tous les morceaux avec filtres
router.get('/', async (req, res) => {
  try {
    const { artiste_id, album_id, gratuit, search } = req.query;
    
    // Construire les filtres
    const where = {};
    
    if (album_id && !isNaN(parseInt(album_id))) {
      where.album_id = parseInt(album_id);
    }
    
    if (gratuit !== undefined) {
      where.gratuit = gratuit === 'true';
    }
    
    if (search) {
      where.titre = {
        contains: search,
        mode: 'insensitive'
      };
    }
    
    // Filtre par artiste
    if (artiste_id && !isNaN(parseInt(artiste_id))) {
      where.morceau_artistes = {
        some: {
          artiste_id: parseInt(artiste_id)
        }
      };
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where,
      include: {
        albums: true,
        morceau_artistes: { 
          include: { artistes: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ un morceau par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    const morceau = await prisma.morceaux.findUnique({
      where: { id: parseInt(id) },
      include: {
        albums: true,
        morceau_artistes: { 
          include: { artistes: true }
        }
      }
    });
    
    if (!morceau) {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    
    res.json(morceau);
    
  } catch (err) {
    console.error('Erreur récupération morceau:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ tous les morceaux d'un album
router.get('/album/:albumId', async (req, res) => {
  try {
    const { albumId } = req.params;
    
    if (isNaN(parseInt(albumId))) {
      return res.status(400).json({ error: 'ID album invalide' });
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where: { album_id: parseInt(albumId) },
      include: {
        albums: true,
        morceau_artistes: { include: { artistes: true } }
      },
      orderBy: { created_at: 'asc' }
    });
    
    if (morceaux.length === 0) {
      return res.status(404).json({ error: 'Aucun morceau trouvé pour cet album' });
    }
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux par album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ tous les morceaux d'un artiste
router.get('/artiste/:artisteId', async (req, res) => {
  try {
    const { artisteId } = req.params;
    
    if (isNaN(parseInt(artisteId))) {
      return res.status(400).json({ error: 'ID artiste invalide' });
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where: {
        morceau_artistes: {
          some: {
            artiste_id: parseInt(artisteId)
          }
        }
      },
      include: {
        albums: true,
        morceau_artistes: { include: { artistes: true } }
      },
      orderBy: { created_at: 'desc' }
    });
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux par artiste:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// UPDATE morceau avec mise à jour optimisée
router.put('/:id', upload.single('fichier'), async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, album_id, duree, gratuit, artistes } = req.body;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    // Validation
    const errors = validateMorceauData(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    // Préparer les données de mise à jour
    const data = {};
    if (titre !== undefined) data.titre = titre.trim();
    if (duree !== undefined) data.duree = duree ? parseInt(duree) : null;
    if (gratuit !== undefined) data.gratuit = gratuit === 'true';
    if (album_id !== undefined) data.album_id = album_id ? parseInt(album_id) : null;
    if (req.file) data.fichier_url = req.file.path;
    
    const result = await prisma.$transaction(async (tx) => {
      // Mettre à jour le morceau
      const morceau = await tx.morceaux.update({
        where: { id: parseInt(id) },
        data
      });
      
      // Mise à jour des artistes si fournis
      if (artistes !== undefined) {
        const artisteIds = parseArtistes(artistes);
        await updateArtisteAssociations(morceau.id, artisteIds);
      }
      
      // Retourner le morceau mis à jour
      return await tx.morceaux.findUnique({
        where: { id: morceau.id },
        include: {
          albums: true,
          morceau_artistes: { 
            include: { artistes: true }
          }
        }
      });
    });
    
    res.json(result);
    
  } catch (err) {
    console.error('Erreur mise à jour morceau:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Référence invalide (artiste ou album inexistant)' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la mise à jour' });
  }
});

// DELETE morceau
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    // Vérifier que le morceau existe
    const existingMorceau = await prisma.morceaux.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!existingMorceau) {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    
    await prisma.morceaux.delete({ 
      where: { id: parseInt(id) } 
    });
    
    res.json({ 
      message: 'Morceau supprimé avec succès',
      deleted_id: parseInt(id)
    });
    
  } catch (err) {
    console.error('Erreur suppression morceau:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
  }
});

=======
const express = require('express');
const router = express.Router();
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../../../generated/prisma/client');
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config');

// ============================================
// UTILITAIRES ET VALIDATION
// ============================================

// Validation des données morceau
const validateMorceauData = (data) => {
  const errors = [];
  
  if (!data.titre || data.titre.trim().length === 0) {
    errors.push('Le titre est requis');
  }
  
  if (data.album_id && isNaN(parseInt(data.album_id))) {
    errors.push('album_id doit être un nombre');
  }
  
  if (data.duree && (isNaN(parseInt(data.duree)) || parseInt(data.duree) <= 0)) {
    errors.push('La durée doit être un nombre positif');
  }
  return errors;
};

// Parser les artistes (compatible ancien + nouveau format)
const parseArtistes = (artistesString) => {
  if (!artistesString) return [];
  
  try {
    const artistesData = JSON.parse(artistesString);

    // Nouveau format: { principaux: [1, 2], featurings: [3, 4] }
    if (artistesData && typeof artistesData === 'object' && !Array.isArray(artistesData)) {
      const allArtistes = [];
      
      // Ajouterr les principaux d'abord
      if (artistesData.principaux) {
        artistesData.principaux.forEach(id => allArtistes.push(parseInt(id)));
      }
      
      // Puis les featurings
      if (artistesData.featurings) {
        artistesData.featurings.forEach(id => allArtistes.push(parseInt(id)));
      }
      
      return allArtistes;
    }
    
    // Ancien format: [1, 2, 3]
    if (Array.isArray(artistesData)) {
      return artistesData.map(id => parseInt(id));
    }
    
    return [];
  } catch (error) {
    throw new Error('Format artistes invalide');
  }
};

// Mise à jour intelligente des associations artistes
const updateArtisteAssociations = async (morceauId, newArtisteIds) => {
  // Récupérer les associations actuelles
  const currentAssociations = await prisma.morceau_artistes.findMany({
    where: { morceau_id: morceauId },
    select: { artiste_id: true }
  });
  
  const currentArtisteIds = currentAssociations.map(assoc => assoc.artiste_id);
  
  // Identifier les changements
  const toAdd = newArtisteIds.filter(id => !currentArtisteIds.includes(id));
  const toRemove = currentArtisteIds.filter(id => !newArtisteIds.includes(id));
  
  // Exécuter les changements si nécessaire
  if (toAdd.length > 0 || toRemove.length > 0) {
    await prisma.$transaction(async (tx) => {
      // Supprimer les associations obsolètes
      if (toRemove.length > 0) {
        await tx.morceau_artistes.deleteMany({
          where: {
            morceau_id: morceauId,
            artiste_id: { in: toRemove }
          }
        });
      }
      
      // Ajouter les nouvelles associations
      if (toAdd.length > 0) {
        const newAssociations = toAdd.map(artiste_id => ({
          morceau_id: morceauId,
          artiste_id
        }));
        
        await tx.morceau_artistes.createMany({
          data: newAssociations
        });
      }
    });
  }
};

// ============================================
// ROUTES CRUD AMÉLIORÉES
// ============================================

// CREATE morceau avec validation et gestion d'erreurs
router.post('/', upload.single('fichier'), async (req, res) => {
  try {
    const { titre, album_id, duree, gratuit, artistes } = req.body;
    
    // Validation des données
    const errors = validateMorceauData(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    // Parser les artistes
    let artisteIds = [];
    try {
      artisteIds = parseArtistes(artistes);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    
    // Vérifier qu'il y a au moins un artiste
    if (artisteIds.length === 0) {
      return res.status(400).json({ error: 'Au moins un artiste est requis' });
    }
    
    const fichier_url = req.file ? req.file.path : null;
    
    // Transaction pour créer le morceau et ses associations
    const result = await prisma.$transaction(async (tx) => {
      // Création du morceau
      const morceau = await tx.morceaux.create({
        data: {
          titre: titre.trim(),
          album_id: album_id ? parseInt(album_id) : null,
          duree: duree ? parseInt(duree) : null,
          fichier_url,
          gratuit: gratuit !== undefined ? gratuit === 'true' : true
        }
      });
      
      // Créer les associations artistes
      if (artisteIds.length > 0) {
        const associations = artisteIds.map(artiste_id => ({
          morceau_id: morceau.id,
          artiste_id
        }));
        
        await tx.morceau_artistes.createMany({
          data: associations
        });
      }
      
      // Retourner le morceau complet
      return await tx.morceaux.findUnique({
        where: { id: morceau.id },
        include: {
          albums: true,
          morceau_artistes: { 
            include: { artistes: true }
          }
        }
      });
    });
    
    res.status(201).json(result);
    
  } catch (err) {
    console.error('Erreur création morceau:', err);
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'Erreur de contrainte unique' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Référence invalide (artiste ou album inexistant)' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la création du morceau' });
  }
});

// READ tous les morceaux avec filtres
router.get('/', async (req, res) => {
  try {
    const { artiste_id, album_id, gratuit, search } = req.query;
    
    // Construire les filtres
    const where = {};
    
    if (album_id && !isNaN(parseInt(album_id))) {
      where.album_id = parseInt(album_id);
    }
    
    if (gratuit !== undefined) {
      where.gratuit = gratuit === 'true';
    }
    
    if (search) {
      where.titre = {
        contains: search,
        mode: 'insensitive'
      };
    }
    
    // Filtre par artiste
    if (artiste_id && !isNaN(parseInt(artiste_id))) {
      where.morceau_artistes = {
        some: {
          artiste_id: parseInt(artiste_id)
        }
      };
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where,
      include: {
        albums: true,
        morceau_artistes: { 
          include: { artistes: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ un morceau par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    const morceau = await prisma.morceaux.findUnique({
      where: { id: parseInt(id) },
      include: {
        albums: true,
        morceau_artistes: { 
          include: { artistes: true }
        }
      }
    });
    
    if (!morceau) {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    
    res.json(morceau);
    
  } catch (err) {
    console.error('Erreur récupération morceau:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ tous les morceaux d'un album
router.get('/album/:albumId', async (req, res) => {
  try {
    const { albumId } = req.params;
    
    if (isNaN(parseInt(albumId))) {
      return res.status(400).json({ error: 'ID album invalide' });
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where: { album_id: parseInt(albumId) },
      include: {
        albums: true,
        morceau_artistes: { include: { artistes: true } }
      },
      orderBy: { created_at: 'asc' }
    });
    
    if (morceaux.length === 0) {
      return res.status(404).json({ error: 'Aucun morceau trouvé pour cet album' });
    }
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux par album:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// READ tous les morceaux d'un artiste
router.get('/artiste/:artisteId', async (req, res) => {
  try {
    const { artisteId } = req.params;
    
    if (isNaN(parseInt(artisteId))) {
      return res.status(400).json({ error: 'ID artiste invalide' });
    }
    
    const morceaux = await prisma.morceaux.findMany({
      where: {
        morceau_artistes: {
          some: {
            artiste_id: parseInt(artisteId)
          }
        }
      },
      include: {
        albums: true,
        morceau_artistes: { include: { artistes: true } }
      },
      orderBy: { created_at: 'desc' }
    });
    
    res.json(morceaux);
    
  } catch (err) {
    console.error('Erreur récupération morceaux par artiste:', err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// UPDATE morceau avec mise à jour optimisée
router.put('/:id', upload.single('fichier'), async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, album_id, duree, gratuit, artistes } = req.body;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    // Validation
    const errors = validateMorceauData(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    // Préparer les données de mise à jour
    const data = {};
    if (titre !== undefined) data.titre = titre.trim();
    if (duree !== undefined) data.duree = duree ? parseInt(duree) : null;
    if (gratuit !== undefined) data.gratuit = gratuit === 'true';
    if (album_id !== undefined) data.album_id = album_id ? parseInt(album_id) : null;
    if (req.file) data.fichier_url = req.file.path;
    
    const result = await prisma.$transaction(async (tx) => {
      // Mettre à jour le morceau
      const morceau = await tx.morceaux.update({
        where: { id: parseInt(id) },
        data
      });
      
      // Mise à jour des artistes si fournis
      if (artistes !== undefined) {
        const artisteIds = parseArtistes(artistes);
        await updateArtisteAssociations(morceau.id, artisteIds);
      }
      
      // Retourner le morceau mis à jour
      return await tx.morceaux.findUnique({
        where: { id: morceau.id },
        include: {
          albums: true,
          morceau_artistes: { 
            include: { artistes: true }
          }
        }
      });
    });
    
    res.json(result);
    
  } catch (err) {
    console.error('Erreur mise à jour morceau:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Référence invalide (artiste ou album inexistant)' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la mise à jour' });
  }
});

// DELETE morceau
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'ID invalide' });
    }
    
    // Vérifier que le morceau existe
    const existingMorceau = await prisma.morceaux.findUnique({
      where: { id: parseInt(id) }
    });
    
    if (!existingMorceau) {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    
    await prisma.morceaux.delete({ 
      where: { id: parseInt(id) } 
    });
    
    res.json({ 
      message: 'Morceau supprimé avec succès',
      deleted_id: parseInt(id)
    });
    
  } catch (err) {
    console.error('Erreur suppression morceau:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Morceau non trouvé' });
    }
    res.status(500).json({ error: 'Erreur serveur lors de la suppression' });
  }
});

>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
module.exports = router;