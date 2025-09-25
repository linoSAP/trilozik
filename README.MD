<<<<<<< HEAD
Installation Directory: C:\Program Files\PostgreSQL\17
Server Installation Directory: C:\Program Files\PostgreSQL\17
Data Directory: C:\Program Files\PostgreSQL\17\data
Database Port: 5432
Database Superuser: postgres
Operating System Account: NT AUTHORITY\NetworkService
Database Service: postgresql-x64-17
Command Line Tools Installation Directory: C:\Program Files\PostgreSQL\17
pgAdmin4 Installation Directory: C:\Program Files\PostgreSQL\17\pgAdmin 4
Stack Builder Installation Directory: C:\Program Files\PostgreSQL\17
Installation Log: C:\Users\just_lino\AppData\Local\Temp\install-postgresql.log

<!-- -- Grant usage and create privileges on public schema -->
GRANT USAGE, CREATE ON SCHEMA public TO musicuser;

<!-- -- Grant all privileges on all tables in public schema -->
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO musicuser;

<!-- -- Grant privileges on sequences (important for SERIAL columns) -->
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO musicuser;

<!-- -- Make sure default privileges are set for future tables -->
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO musicuser;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO musicuser;


<!-- database struct .  -->
CREATE TABLE utilisateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255),
    googleId VARCHAR(255) UNIQUE,
    avatar VARCHAR(255),
    role VARCHAR(50) DEFAULT 'fan', 
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE artistes (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    photo_url VARCHAR(255),
    bio TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE albums (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE,
    cover_url VARCHAR(255),
    date_sortie DATE,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE morceaux (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    album_id INTEGER REFERENCES albums(id) ON DELETE CASCADE,
    duree INTEGER,
    fichier_url VARCHAR(255),
    gratuit BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE morceau_artistes (
    id SERIAL PRIMARY KEY,
    morceau_id INTEGER REFERENCES morceaux(id) ON DELETE CASCADE,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE
);
CREATE TABLE evenements (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    description TEXT,
    date_evenement TIMESTAMP NOT NULL,
    lieu VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE evenement_artistes (
    id SERIAL PRIMARY KEY,
    evenement_id INTEGER REFERENCES evenements(id) ON DELETE CASCADE,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE
);
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    evenement_id INTEGER REFERENCES evenements(id) ON DELETE CASCADE,
    utilisateur_id INTEGER REFERENCES utilisateurs(id) ON DELETE CASCADE,
    prix NUMERIC(10,2) NOT NULL,
    qr_code VARCHAR(255),  -- stocke le code ou le lien vers le QR généré
    status VARCHAR(50) DEFAULT 'valide', -- valide, utilisé, annulé
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE produits (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    prix NUMERIC(10,2) NOT NULL,
    stock INTEGER DEFAULT 0,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE commandes (
    id SERIAL PRIMARY KEY,
    utilisateur_id INTEGER REFERENCES utilisateurs(id) ON DELETE CASCADE,
    total NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'en_attente', -- en_attente, payé, expédié
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE lignes_commande (
    id SERIAL PRIMARY KEY,
    commande_id INTEGER REFERENCES commandes(id) ON DELETE CASCADE,
    produit_id INTEGER REFERENCES produits(id) ON DELETE CASCADE,
    quantite INTEGER NOT NULL,
    prix_unitaire NUMERIC(10,2) NOT NULL
);
CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    commande_id INT REFERENCES commandes(id) ON DELETE CASCADE,
    utilisateur_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    montant NUMERIC(12,2) NOT NULL,
    moyen_paiement VARCHAR(50) NOT NULL,
    statut VARCHAR(20) DEFAULT 'en_attente',
    date_transaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
<!-- end -->

data after inscription :
{
	"user": {
		"id": 1,
		"nom": "LINO arthur",
		"email": "linokouete@gmail.com",
		"mot_de_passe": "$2b$12$9Dl3OVeXldblfFkyr0dfK.De/yrS62J.jOHgTIZtChJjcCKPdKliC",
		"role": "fan",
		"created_at": "2025-09-15T03:53:13.970Z"
	},
	"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoibGlub2tvdWV0ZUBnbWFpbC5jb20iLCJpYXQiOjE3NTc5MDgzOTMsImV4cCI6MTc1Nzk5NDc5MywiYXVkIjoieW91ci1hcHAtdXNlcnMiLCJpc3MiOiJ5b3VyLWFwcC1uYW1lIn0.YeS13frftC3ZKRgEn27XdBj-Fp5sg0C_EiDGMz-L-zM",
	"expiresIn": "24h"
}

<!-- redirect uri -->

http://localhost:3000/auth/google/callback

<!-- GOOGLE -->
<!-- client secret code -->

<!-- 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 -->

<!-- id client -->

<!-- 1060155922325-et7kt6i4q5c15fhjfu3qh8en9ea8ruvt.apps.googleusercontent.com -->

<!-- lien des req de paiement. cinetpay  -->
https://api-checkout.cinetpay.com/v2/payment
=======
Installation Directory: C:\Program Files\PostgreSQL\17
Server Installation Directory: C:\Program Files\PostgreSQL\17
Data Directory: C:\Program Files\PostgreSQL\17\data
Database Port: 5432
Database Superuser: postgres
Operating System Account: NT AUTHORITY\NetworkService
Database Service: postgresql-x64-17
Command Line Tools Installation Directory: C:\Program Files\PostgreSQL\17
pgAdmin4 Installation Directory: C:\Program Files\PostgreSQL\17\pgAdmin 4
Stack Builder Installation Directory: C:\Program Files\PostgreSQL\17
Installation Log: C:\Users\just_lino\AppData\Local\Temp\install-postgresql.log

<!-- -- Grant usage and create privileges on public schema -->
GRANT USAGE, CREATE ON SCHEMA public TO musicuser;

<!-- -- Grant all privileges on all tables in public schema -->
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO musicuser;

<!-- -- Grant privileges on sequences (important for SERIAL columns) -->
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO musicuser;

<!-- -- Make sure default privileges are set for future tables -->
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO musicuser;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO musicuser;


<!-- database struct .  -->
CREATE TABLE utilisateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255),
    googleId VARCHAR(255) UNIQUE,
    avatar VARCHAR(255),
    role VARCHAR(50) DEFAULT 'fan', 
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE artistes (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    photo_url VARCHAR(255),
    bio TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE albums (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE,
    cover_url VARCHAR(255),
    date_sortie DATE,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE morceaux (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    album_id INTEGER REFERENCES albums(id) ON DELETE CASCADE,
    duree INTEGER,
    fichier_url VARCHAR(255),
    gratuit BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE morceau_artistes (
    id SERIAL PRIMARY KEY,
    morceau_id INTEGER REFERENCES morceaux(id) ON DELETE CASCADE,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE
);
CREATE TABLE evenements (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    description TEXT,
    date_evenement TIMESTAMP NOT NULL,
    lieu VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE evenement_artistes (
    id SERIAL PRIMARY KEY,
    evenement_id INTEGER REFERENCES evenements(id) ON DELETE CASCADE,
    artiste_id INTEGER REFERENCES artistes(id) ON DELETE CASCADE
);
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    evenement_id INTEGER REFERENCES evenements(id) ON DELETE CASCADE,
    utilisateur_id INTEGER REFERENCES utilisateurs(id) ON DELETE CASCADE,
    prix NUMERIC(10,2) NOT NULL,
    qr_code VARCHAR(255),  -- stocke le code ou le lien vers le QR généré
    status VARCHAR(50) DEFAULT 'valide', -- valide, utilisé, annulé
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE produits (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    prix NUMERIC(10,2) NOT NULL,
    stock INTEGER DEFAULT 0,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE commandes (
    id SERIAL PRIMARY KEY,
    utilisateur_id INTEGER REFERENCES utilisateurs(id) ON DELETE CASCADE,
    total NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'en_attente', -- en_attente, payé, expédié
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE lignes_commande (
    id SERIAL PRIMARY KEY,
    commande_id INTEGER REFERENCES commandes(id) ON DELETE CASCADE,
    produit_id INTEGER REFERENCES produits(id) ON DELETE CASCADE,
    quantite INTEGER NOT NULL,
    prix_unitaire NUMERIC(10,2) NOT NULL
);
CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    commande_id INT REFERENCES commandes(id) ON DELETE CASCADE,
    utilisateur_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    montant NUMERIC(12,2) NOT NULL,
    moyen_paiement VARCHAR(50) NOT NULL,
    statut VARCHAR(20) DEFAULT 'en_attente',
    date_transaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
<!-- end -->

<!--  generation du shemas prisma relativement a la bd -->
npx prisma db pull
<!-- generation du client prisma -->
npx prisma generate
<!-- dans le cas ou il faut purger la bd et revenir a 0 -->
npx prisma migrate reset (ensuite on recree la bd sur sql et on recree le shemas prisma)
<!--   -->

data after inscription :
{
	"user": {
		"id": 1,
		"nom": "LINO arthur",
		"email": "linokouete@gmail.com",
		"mot_de_passe": "$2b$12$9Dl3OVeXldblfFkyr0dfK.De/yrS62J.jOHgTIZtChJjcCKPdKliC",
		"role": "fan",
		"created_at": "2025-09-15T03:53:13.970Z"
	},
	"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoibGlub2tvdWV0ZUBnbWFpbC5jb20iLCJpYXQiOjE3NTc5MDgzOTMsImV4cCI6MTc1Nzk5NDc5MywiYXVkIjoieW91ci1hcHAtdXNlcnMiLCJpc3MiOiJ5b3VyLWFwcC1uYW1lIn0.YeS13frftC3ZKRgEn27XdBj-Fp5sg0C_EiDGMz-L-zM",
	"expiresIn": "24h"
}

<!-- redirect uri -->

http://localhost:3000/auth/google/callback

<!-- GOOGLE -->
<!-- client secret code -->

<!-- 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 -->

<!-- id client -->

<!-- 1060155922325-et7kt6i4q5c15fhjfu3qh8en9ea8ruvt.apps.googleusercontent.com -->

<!-- lien des req de paiement. cinetpay  -->
https://api-checkout.cinetpay.com/v2/payment
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
