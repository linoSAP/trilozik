<<<<<<< HEAD
const cloudinary = require('cloudinary').v2;

cloudinary.config({ 
    cloud_name: process.env.cloudinary_cloud_name, 
    api_key: process.env.cloudinary_api_key, 
    api_secret: process.env.cloudinary_api_secret
  });

module.exports = cloudinary;
=======
const cloudinary = require('cloudinary').v2;

cloudinary.config({ 
    cloud_name: process.env.cloudinary_cloud_name, 
    api_key: process.env.cloudinary_api_key, 
    api_secret: process.env.cloudinary_api_secret
  });

module.exports = cloudinary;
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
