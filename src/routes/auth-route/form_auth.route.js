<<<<<<< HEAD
// src/routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const authenticateToken = require('../../Middleware/Middleware_JWT');
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);

const router = express.Router();

// Validation des données
const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .escape()
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .notEmpty()
    .withMessage('Mot de passe requis')
];

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives maximum
  message: {
    error: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Middleware de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Données invalides',
      details: errors.array()
    });
  }
  next();
};

// Vérification de la configuration JWT
const ensureJWTSecret = (req, res, next) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET non configuré ou trop faible');
    return res.status(500).json({ 
      error: 'Erreur de configuration du serveur' 
    });
  }
  next();
};

// Inscription
router.post('/register', 
  validateRegistration,
  handleValidationErrors,
  ensureJWTSecret,
  async (req, res) => {
    try {
      const { email, password, name, role } = req.body;

      // Vérification si l'utilisateur existe déjà
      const existingUser = await prisma.utilisateurs.findUnique({ 
        where: { email } 
      });
      
      if (existingUser) {
        return res.status(409).json({ 
          error: 'Un utilisateur avec cet email existe déjà' 
        });
      }

      // Hash du mot de passe
      const hashedPassword = await bcrypt.hash(password, 12);

      // Création de l'utilisateur
      const user = await prisma.utilisateurs.create({
        data: { 
          email, 
          mot_de_passe: hashedPassword, 
          nom: name || null,
          role: role || "fan"
        }
      });

      // Génération du token JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { 
          expiresIn: '24h',
          issuer: 'your-app-name',
          audience: 'your-app-users'
        }
      );

      // Exclusion du mot de passe de la réponse
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json({ 
        user: userWithoutPassword, 
        token,
        expiresIn: '24h'
      });

    } catch (error) {
      console.error('Erreur inscription:', error);
      
      // Gestion d'erreurs spécifiques
      if (error.code === 'P2002') {
        return res.status(409).json({ 
          error: 'Un utilisateur avec cet email existe déjà' 
        });
      }
      
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de l\'inscription' 
      });
    }
  }
);

// Connexion
router.post('/login', 
  authLimiter,
  validateLogin,
  handleValidationErrors,
  ensureJWTSecret,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Recherche de l'utilisateur
      const user = await prisma.utilisateurs.findUnique({ 
        where: { email } 
      });
      
      if (!user) {
        // Message d'erreur générique pour éviter l'énumération d'utilisateurs
        return res.status(401).json({ 
          error: 'Email ou mot de passe incorrect' 
        });
      }

      // Vérification du mot de passe
      const validPassword = await bcrypt.compare(password, user.mot_de_passe);
      if (!validPassword) {
        return res.status(401).json({ 
          error: 'Email ou mot de passe incorrect' 
        });
      }

      // Génération du token JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { 
          expiresIn: '24h',
          issuer: 'your-app-name',
          audience: 'your-app-users'
        }
      );

      // Exclusion du mot de passe de la réponse
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ 
        user: userWithoutPassword, 
        token,
        expiresIn: '24h'
      });

    } catch (error) {
      console.error('Erreur connexion:', error);
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de la connexion' 
      });
    }
  }
);

// Profil protégé
router.get('/profile', 
  authenticateToken, 
  async (req, res) => {
    try {
      const user = await prisma.utilisateurs.findUnique({
        where: { id: req.user.userId },
        select: { 
          id: true, 
          email: true, 
          nom: true, 
          created_at: true
          // updatedAt: true 
        }
      });

      if (!user) {
        return res.status(404).json({ 
          error: 'Utilisateur non trouvé' 
        });
      }

      res.json(user);
    } catch (error) {
      console.error('Erreur profil:', error);
      
      if (error.code === 'P2025') {
        return res.status(404).json({ 
          error: 'Utilisateur non trouvé' 
        });
      }
      
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de la récupération du profil' 
      });
    }
  }
);

// Route de déconnexion (invalidation côté client)
router.post('/logout', authenticateToken, (req, res) => {
  // Note: Pour une invalidation côté serveur, il faudrait utiliser une blacklist de tokens
  res.json({ message: 'Déconnexion réussie' });
});

// link account
router.post('/link-google', 
  authenticateToken,
  async (req, res) => {
    try {
      const { googleToken } = req.body;
      
      const decoded = jwt.decode(googleToken);
      if (!decoded || !decoded.sub) {
        return res.status(400).json({ error: 'Token Google invalide' });
      }

      // Vérifier si le compte Google est déjà lié
      const existingGoogleUser = await prisma.utilisateurs.findUnique({
        where: { googleid: decoded.sub }
      });

      if (existingGoogleUser) {
        return res.status(409).json({ error: 'Ce compte Google est déjà lié à un autre utilisateur' });
      }

      // Lier le compte Google
      const user = await prisma.utilisateurs.update({
        where: { id: req.user.userId },
        data: { googleid: decoded.sub },
        select: { id: true, email: true, googleid: true }
      });

      res.json({ message: 'Compte Google lié avec succès', user });
    } catch (error) {
      console.error('Link Google error:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// Middleware de fermeture de la connexion Prisma
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

=======
// src/routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const authenticateToken = require('../../Middleware/Middleware_JWT');
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient(PrismaPg);

const router = express.Router();

// Validation des données
const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .escape()
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  body('password')
    .notEmpty()
    .withMessage('Mot de passe requis')
];

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives maximum
  message: {
    error: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Middleware de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Données invalides',
      details: errors.array()
    });
  }
  next();
};

// Vérification de la configuration JWT
const ensureJWTSecret = (req, res, next) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET non configuré ou trop faible');
    return res.status(500).json({ 
      error: 'Erreur de configuration du serveur' 
    });
  }
  next();
};

// Inscription
router.post('/register', 
  validateRegistration,
  handleValidationErrors,
  ensureJWTSecret,
  async (req, res) => {
    try {
      const { email, password, name, role } = req.body;

      // Vérification si l'utilisateur existe déjà
      const existingUser = await prisma.utilisateurs.findUnique({ 
        where: { email } 
      });
      
      if (existingUser) {
        return res.status(409).json({ 
          error: 'Un utilisateur avec cet email existe déjà' 
        });
      }

      // Hash du mot de passe
      const hashedPassword = await bcrypt.hash(password, 12);

      // Création de l'utilisateur
      const user = await prisma.utilisateurs.create({
        data: { 
          email, 
          mot_de_passe: hashedPassword, 
          nom: name || null,
          role: role || "fan"
        }
      });

      // Génération du token JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { 
          expiresIn: '24h',
          issuer: 'your-app-name',
          audience: 'your-app-users'
        }
      );

      // Exclusion du mot de passe de la réponse
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json({ 
        user: userWithoutPassword, 
        token,
        expiresIn: '24h'
      });

    } catch (error) {
      console.error('Erreur inscription:', error);
      
      // Gestion d'erreurs spécifiques
      if (error.code === 'P2002') {
        return res.status(409).json({ 
          error: 'Un utilisateur avec cet email existe déjà' 
        });
      }
      
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de l\'inscription' 
      });
    }
  }
);

// Connexion
router.post('/login', 
  authLimiter,
  validateLogin,
  handleValidationErrors,
  ensureJWTSecret,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Recherche de l'utilisateur
      const user = await prisma.utilisateurs.findUnique({ 
        where: { email } 
      });
      
      if (!user) {
        // Message d'erreur générique pour éviter l'énumération d'utilisateurs
        return res.status(401).json({ 
          error: 'Email ou mot de passe incorrect' 
        });
      }

      // Vérification du mot de passe
      const validPassword = await bcrypt.compare(password, user.mot_de_passe);
      if (!validPassword) {
        return res.status(401).json({ 
          error: 'Email ou mot de passe incorrect' 
        });
      }

      // Génération du token JWT
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { 
          expiresIn: '24h',
          issuer: 'your-app-name',
          audience: 'your-app-users'
        }
      );

      // Exclusion du mot de passe de la réponse
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ 
        user: userWithoutPassword, 
        token,
        expiresIn: '24h'
      });

    } catch (error) {
      console.error('Erreur connexion:', error);
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de la connexion' 
      });
    }
  }
);

// Profil protégé
router.get('/profile', 
  authenticateToken, 
  async (req, res) => {
    try {
      const user = await prisma.utilisateurs.findUnique({
        where: { id: req.user.userId },
        select: { 
          id: true, 
          email: true, 
          nom: true, 
          created_at: true
          // updatedAt: true 
        }
      });

      if (!user) {
        return res.status(404).json({ 
          error: 'Utilisateur non trouvé' 
        });
      }

      res.json(user);
    } catch (error) {
      console.error('Erreur profil:', error);
      
      if (error.code === 'P2025') {
        return res.status(404).json({ 
          error: 'Utilisateur non trouvé' 
        });
      }
      
      res.status(500).json({ 
        error: 'Erreur interne du serveur lors de la récupération du profil' 
      });
    }
  }
);

// Route de déconnexion (invalidation côté client)
router.post('/logout', authenticateToken, (req, res) => {
  // Note: Pour une invalidation côté serveur, il faudrait utiliser une blacklist de tokens
  res.json({ message: 'Déconnexion réussie' });
});

// link account
router.post('/link-google', 
  authenticateToken,
  async (req, res) => {
    try {
      const { googleToken } = req.body;
      
      const decoded = jwt.decode(googleToken);
      if (!decoded || !decoded.sub) {
        return res.status(400).json({ error: 'Token Google invalide' });
      }

      // Vérifier si le compte Google est déjà lié
      const existingGoogleUser = await prisma.utilisateurs.findUnique({
        where: { googleid: decoded.sub }
      });

      if (existingGoogleUser) {
        return res.status(409).json({ error: 'Ce compte Google est déjà lié à un autre utilisateur' });
      }

      // Lier le compte Google
      const user = await prisma.utilisateurs.update({
        where: { id: req.user.userId },
        data: { googleid: decoded.sub },
        select: { id: true, email: true, googleid: true }
      });

      res.json({ message: 'Compte Google lié avec succès', user });
    } catch (error) {
      console.error('Link Google error:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// Middleware de fermeture de la connexion Prisma
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
module.exports = { authRoute: router };