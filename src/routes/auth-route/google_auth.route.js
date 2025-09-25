<<<<<<< HEAD
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient();

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/google/callback",
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      let user = await prisma.utilisateurs.findFirst({
        where: {
          OR: [
            { googleid: profile.id },
            { email: profile.emails[0].value }
          ]
        }
      });

      if (!user) {
        user = await prisma.utilisateurs.create({
          data: {
            googleid: profile.id,
            email: profile.emails[0].value,
            nom: profile.displayName,
            avatar: profile.photos[0].value
          }
        });
      } else if (!user.googleid) {
        user = await prisma.utilisateurs.update({
          where: { id: user.id },
          data: { googleid: profile.id }
        });
      }

      // 🔑 Générer le JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        {
          expiresIn: '24h',
          issuer: 'music-tream',
          audience: 'music-tream-users'
        }
      );

      // Tu peux ajouter le token à l'objet user ou le renvoyer séparément
      user.token = token;

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.utilisateurs.findUnique({ where: { id } });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});



module.exports = passport;

=======
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const { PrismaClient } = require("../../../generated/prisma/client");
const prisma = new PrismaClient();

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/google/callback",
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      let user = await prisma.utilisateurs.findFirst({
        where: {
          OR: [
            { googleid: profile.id },
            { email: profile.emails[0].value }
          ]
        }
      });

      if (!user) {
        user = await prisma.utilisateurs.create({
          data: {
            googleid: profile.id,
            email: profile.emails[0].value,
            nom: profile.displayName,
            avatar: profile.photos[0].value
          }
        });
      } else if (!user.googleid) {
        user = await prisma.utilisateurs.update({
          where: { id: user.id },
          data: { googleid: profile.id }
        });
      }

      // 🔑 Générer le JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        {
          expiresIn: '24h',
          issuer: 'music-tream',
          audience: 'music-tream-users'
        }
      );

      // Tu peux ajouter le token à l'objet user ou le renvoyer séparément
      user.token = token;

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.utilisateurs.findUnique({ where: { id } });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});



module.exports = passport;

>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
