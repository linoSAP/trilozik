<<<<<<< HEAD
const express = require("express");
const router = express.Router();
const axios = require("axios");

router.post("/pay", async (req, res) => {
  try {
    // Validation des paramètres requis
    if (!process.env.apikey || !process.env.site_id) {
      return res.status(500).json({ 
        error: "Configuration manquante : apikey ou site_id non défini" 
      });
    }

    // Extraction et validation des données du body
    const { 
      amount, 
      description, 
      customer_email, 
      customer_phone, 
      customer_name,
      customer_surname,
      customer_address,
      customer_city,
      invoice_data 
    } = req.body;

    // Validation des champs obligatoires
    if (!amount || !customer_email) {
      return res.status(400).json({ 
        error: "Paramètres manquants : amount et customer_email sont requis" 
      });
    }

    // Génération d'un transaction_id plus robuste
    const transaction_id = `TXN_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    const paymentData = {
      "apikey": process.env.apikey,
      "site_id": process.env.site_id,
      "transaction_id": transaction_id,
      "amount": parseInt(amount), // S'assurer que c'est un nombre
      "currency": "XAF",
      "alternative_currency": "", // Vide comme dans l'exemple agrégateur
      "description": description || "Paiement via votre application",
      "customer_id": req.body.customer_id || "172",
      "customer_name": customer_name || "Client",
      "customer_surname": customer_surname || "Anonyme",
      "customer_email": customer_email,
      "customer_phone_number": customer_phone || "",
      "customer_address": customer_address || "Yaoundé",
      "customer_city": customer_city || "Yaoundé",
      "customer_country": "CM",
      "customer_state": "CM",
      "customer_zip_code": "065100",
      "notify_url": process.env.NOTIFY_URL || "http://localhost:3000/sales/notify",
      "return_url": process.env.RETURN_URL || "http://localhost:3000/sales/return",
      "channels": "ALL",
      "metadata": req.body.metadata || "transaction_app",
      "lang": "FR",
      "invoice_data": invoice_data || {
        "Donnee1": "",
        "Donnee2": "",
        "Donnee3": ""
      }
    };

    const config = {
      method: "post",
      url: "https://api-checkout.cinetpay.com/v2/payment",
      headers: {
        "Content-Type": "application/json"
      },
      data: JSON.stringify(paymentData),
      timeout: 30000, // Timeout de 30 secondes
    };

    const response = await axios(config);

    // Vérifier si la réponse contient des erreurs
    if (response.data && response.data.code !== "201") {
      console.error("Erreur CinetPay:", response.data);
      return res.status(400).json({
        error: "Erreur de paiement",
        details: response.data.message || "Erreur inconnue"
      });
    }

    // Log pour le debug (retirer en production)
    console.log("Transaction créée:", transaction_id);
    
    // Renvoyer la réponse de CinetPay
    res.json({
      success: true,
      transaction_id: transaction_id,
      ...response.data
    });

  } catch (error) {
    console.error("Erreur complète:", error);
    
    // Gestion des erreurs spécifiques
    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({ error: "Timeout - Réessayez plus tard" });
    }
    
    if (error.response) {
      console.error("Erreur réponse API:", error.response.data);
      return res.status(error.response.status || 500).json({ 
        error: "Erreur API CinetPay",
        details: error.response.data
      });
    }
    
    if (error.request) {
      return res.status(503).json({ error: "Service CinetPay indisponible" });
    }
    
    res.status(500).json({ error: "Erreur serveur interne" });
  }
});

// Route pour gérer les notifications de CinetPay
router.post("/notify", async (req, res) => {
  try {
    console.log("Notification reçue:", req.body);
    
    // Ici vous pouvez traiter la notification
    // Vérifier la signature, mettre à jour la base de données, etc.
    
    res.status(200).json({ message: "Notification reçue" });
  } catch (error) {
    console.error("Erreur notification:", error);
    res.status(500).json({ error: "Erreur traitement notification" });
  }
});

// Route pour gérer les retours après paiement
router.get("/return", async (req, res) => {
  try {
    const { transaction_id, token } = req.query;
    
    // Ici vous pouvez vérifier le statut du paiement
    // et rediriger l'utilisateur vers la page appropriée
    
    res.redirect(`/payment/success?transaction=${transaction_id}`);
  } catch (error) {
    console.error("Erreur retour:", error);
    res.redirect("/payment/error");
  }
});

=======
const express = require("express");
const router = express.Router();
const axios = require("axios");

router.post("/pay", async (req, res) => {
  try {
    // Validation des paramètres requis
    if (!process.env.apikey || !process.env.site_id) {
      return res.status(500).json({ 
        error: "Configuration manquante : apikey ou site_id non défini" 
      });
    }

    // Extraction et validation des données du body
    const { 
      amount, 
      description, 
      customer_email, 
      customer_phone, 
      customer_name,
      customer_surname,
      customer_address,
      customer_city,
      invoice_data 
    } = req.body;

    // Validation des champs obligatoires
    if (!amount || !customer_email) {
      return res.status(400).json({ 
        error: "Paramètres manquants : amount et customer_email sont requis" 
      });
    }

    // Génération d'un transaction_id plus robuste
    const transaction_id = `TXN_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    const paymentData = {
      "apikey": process.env.apikey,
      "site_id": process.env.site_id,
      "transaction_id": transaction_id,
      "amount": parseInt(amount), // S'assurer que c'est un nombre
      "currency": "XAF",
      "alternative_currency": "", // Vide comme dans l'exemple agrégateur
      "description": description || "Paiement via votre application",
      "customer_id": req.body.customer_id || "172",
      "customer_name": customer_name || "Client",
      "customer_surname": customer_surname || "Anonyme",
      "customer_email": customer_email,
      "customer_phone_number": customer_phone || "",
      "customer_address": customer_address || "Yaoundé",
      "customer_city": customer_city || "Yaoundé",
      "customer_country": "CM",
      "customer_state": "CM",
      "customer_zip_code": "065100",
      "notify_url": process.env.NOTIFY_URL || "http://localhost:3000/sales/notify",
      "return_url": process.env.RETURN_URL || "http://localhost:3000/sales/return",
      "channels": "ALL",
      "metadata": req.body.metadata || "transaction_app",
      "lang": "FR",
      "invoice_data": invoice_data || {
        "Donnee1": "",
        "Donnee2": "",
        "Donnee3": ""
      }
    };

    const config = {
      method: "post",
      url: "https://api-checkout.cinetpay.com/v2/payment",
      headers: {
        "Content-Type": "application/json"
      },
      data: JSON.stringify(paymentData),
      timeout: 30000, // Timeout de 30 secondes
    };

    const response = await axios(config);

    // Vérifier si la réponse contient des erreurs
    if (response.data && response.data.code !== "201") {
      console.error("Erreur CinetPay:", response.data);
      return res.status(400).json({
        error: "Erreur de paiement",
        details: response.data.message || "Erreur inconnue"
      });
    }

    // Log pour le debug (retirer en production)
    console.log("Transaction créée:", transaction_id);
    
    // Renvoyer la réponse de CinetPay
    res.json({
      success: true,
      transaction_id: transaction_id,
      ...response.data
    });

  } catch (error) {
    console.error("Erreur complète:", error);
    
    // Gestion des erreurs spécifiques
    if (error.code === 'ECONNABORTED') {
      return res.status(408).json({ error: "Timeout - Réessayez plus tard" });
    }
    
    if (error.response) {
      console.error("Erreur réponse API:", error.response.data);
      return res.status(error.response.status || 500).json({ 
        error: "Erreur API CinetPay",
        details: error.response.data
      });
    }
    
    if (error.request) {
      return res.status(503).json({ error: "Service CinetPay indisponible" });
    }
    
    res.status(500).json({ error: "Erreur serveur interne" });
  }
});

// Route pour gérer les notifications de CinetPay
router.post("/notify", async (req, res) => {
  try {
    console.log("Notification reçue:", req.body);
    
    // Ici vous pouvez traiter la notification
    // Vérifier la signature, mettre à jour la base de données, etc.
    
    res.status(200).json({ message: "Notification reçue" });
  } catch (error) {
    console.error("Erreur notification:", error);
    res.status(500).json({ error: "Erreur traitement notification" });
  }
});

// Route pour gérer les retours après paiement
router.get("/return", async (req, res) => {
  try {
    const { transaction_id, token } = req.query;
    
    // Ici vous pouvez vérifier le statut du paiement
    // et rediriger l'utilisateur vers la page appropriée
    
    res.redirect(`/payment/success?transaction=${transaction_id}`);
  } catch (error) {
    console.error("Erreur retour:", error);
    res.redirect("/payment/error");
  }
});

>>>>>>> 6f53e33 (mise a jour du readme pour creation du shemas et du client prisma)
module.exports = router;