<<<<<<< HEAD
// src/server.js
const express = require('express');
const session = require("express-session")
const cors = require('cors');
const pay = require('./routes/PAY/payment')
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require("../generated/prisma/client");
const { authRoute } = require('./routes/auth-route/form_auth.route');
const passport = require('passport');
const artistRoute = require ("./routes/artistes/crud_artistes");
const albumRoute = require("./routes/MUSIC/album.crud");
const morceauRoute = require('./routes/MUSIC/morceau.crud')

require('./routes/auth-route/google_auth.route')

function isLoggedIn(req, res, next){
  req.user ? next() : res.sendStatus(401);
}


// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();

// Middlewares

app.use(session({secret: "cats"}));
app.use(passport.initialize());
app.use(passport.session())
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prisma
const prisma = new PrismaClient(PrismaPg);
const port = process.env.PORT || 3000;

app.get("/auth/google",
passport.authenticate("google",{ scope: ['profile', 'email'], prompt:'consent' }))

app.get('/auth/google/callback',
passport.authenticate('google',{
  successRedirect: '/',
  failureRedirect: '/auth/fail',
}))

app.use("/sales", pay)

app.get('/auth/fail', (req, res) => {
  res.send("something went wrong...");
})

// Route logout
app.get('/auth/logout', (req, res, next) => {
  req.logout({ keepSessionInfo: false }, (err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('connect.sid', { path: '/' });
      res.redirect('/auth/google'); // redirection directe vers Google
    });
  });
});

app.use('/auth/', authRoute);

app.use('/artist/', artistRoute);

app.use('/album/', albumRoute);

app.use('/morceau/', morceauRoute);



// app.use('/music/', musicRoute);

// app.use('/event/', eventRoute);

// app.use('/event-pass/', eventPassRoute);

// app.use('/product/', productRoute);

// app.use('order', orderRoute);


app.get('/', isLoggedIn, (req, res) => {
  res.json({ message: 'Bienvenue sur Music Tream API!' });
});


// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});
// Erreurs globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});
// Démarrage
const server = app.listen(port, () => {
  console.log(`⚡️[server]: Serveur démarré sur http://localhost:${port}`);
});
// Arrêt propre
process.on('SIGINT', async () => {
  console.log('Arrêt du serveur...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('Serveur arrêté.');
    process.exit(0);
  });
});
module.exports = app;
=======
// src/server.js
const express = require('express');
const session = require("express-session")
const cors = require('cors');
const pay = require('./routes/PAY/payment')
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require("../generated/prisma/client");
const { authRoute } = require('./routes/auth-route/form_auth.route');
const passport = require('passport');
const artistRoute = require ("./routes/artistes/crud_artistes");
const albumRoute = require("./routes/MUSIC/album.crud");
const morceauRoute = require('./routes/MUSIC/morceau.crud')
const productRoute = require('./routes/crud-product/crud.product')

require('./routes/auth-route/google_auth.route')

function isLoggedIn(req, res, next){
  req.user ? next() : res.sendStatus(401);
}


// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();

// Middlewares

app.use(session({secret: "cats"}));
app.use(passport.initialize());
app.use(passport.session())
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prisma
const prisma = new PrismaClient(PrismaPg);
const port = process.env.PORT || 3000;

app.get("/auth/google",
passport.authenticate("google",{ scope: ['profile', 'email'], prompt:'consent' }))

app.get('/auth/google/callback',
passport.authenticate('google',{
  successRedirect: '/',
  failureRedirect: '/auth/fail',
}))

app.use("/sales", pay)

app.get('/auth/fail', (req, res) => {
  res.send("something went wrong...");
})

// Route logout
app.get('/auth/logout', (req, res, next) => {
  req.logout({ keepSessionInfo: false }, (err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('connect.sid', { path: '/' });
      res.redirect('/auth/google'); // redirection directe vers Google
    });
  });
});

app.use('/auth/', authRoute);

app.use('/artist/', artistRoute);

app.use('/album/', albumRoute);

app.use('/morceau/', morceauRoute);



// app.use('/music/', musicRoute);

// app.use('/event/', eventRoute);

// app.use('/event-pass/', eventPassRoute);

app.use('/product/', productRoute);

// app.use('order', orderRoute);


app.get('/', isLoggedIn, (req, res) => {
  res.json({ message: 'Bienvenue sur Music Tream API!' });
});


// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});
// Erreurs globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});
// Démarrage
const server = app.listen(port, () => {
  console.log(`⚡️[server]: Serveur démarré sur http://localhost:${port}`);
});
// Arrêt propre
process.on('SIGINT', async () => {
  console.log('Arrêt du serveur...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('Serveur arrêté.');
    process.exit(0);
  });
});
module.exports = app;
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
