const express = require('express');
const router = express.Router();
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);
const upload = require('../UPLOAD/multer.config');


router.post('/', upload.single('product'), async (req, res) => {
    try {
      const { nom, description, prix, stock } = req.body;
      let image_url = null;
  
      if (req.file && req.file.path) {
        image_url = req.file.path; // URL Cloudinary
      }
  
      const produits = await prisma.produits.create({
        data: {
          nom: nom,
          description: description,
          prix: prix,
          stock: stock,
          image_url: image_url
        }
      });

      res.status(201).json(produits);
    } catch (err) {
      console.error('Erreur création du produit:', err);
      res.status(500).json({ error: 'Erreur serveur lors de la création du produit' });
    }
  });

  module.exports = router;