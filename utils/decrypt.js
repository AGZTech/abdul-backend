require("dotenv").config();

const crypto = require('crypto');
const fs = require('fs');

// Read the private key (ensure it's stored securely on the backend)
const privateKey = fs.readFileSync('./private.pem', 'utf8');

// Decrypt the payload using the private key
exports.decryptPassword = (encryptedData) => {

   
  try {
    const buffer = Buffer.from(encryptedData, 'base64');
  
    // Decrypt using RSA Private Key
    const decrypted = crypto.privateDecrypt(
      {
        key: privateKey,
        passphrase: 'mypass',
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256'
      },
      buffer
    );
  
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('Decryption error:', error.message);
    throw new Error(`Failed to decrypt data: ${error.message}`);
  }
  
};