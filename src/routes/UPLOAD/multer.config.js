<<<<<<< HEAD
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary.config");

// 📂 Pour gérer plusieurs types (images et musiques)

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = "uploads"; // par défaut
    if (file.mimetype.startsWith("image")) folder = "images";
    if (file.mimetype.startsWith("audio")) folder = "musics";

    return {
      folder: folder,
      resource_type: file.mimetype.startsWith("audio") ? "video" : "image", 
      public_id: file.originalname.split(".")[0], 
    };
  },
});

const upload = multer({ storage });

module.exports = upload;
=======
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary.config");

// 📂 Pour gérer plusieurs types (images et musiques)

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = "uploads"; // par défaut
    if (file.mimetype.startsWith("image")) folder = "images";
    if (file.mimetype.startsWith("audio")) folder = "musics";

    return {
      folder: folder,
      resource_type: file.mimetype.startsWith("audio") ? "video" : "image", 
      public_id: file.originalname.split(".")[0], 
    };
  },
});

const upload = multer({ storage });

module.exports = upload;
>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
