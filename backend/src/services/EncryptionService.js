const crypto = require('crypto');
const { promisify } = require('util');

const generateKeyPair = promisify(crypto.generateKeyPair);

class EncryptionService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
  }

  async generateUserKeys() {
    try {
      const { publicKey, privateKey } = await generateKeyPair('rsa', {
        modulusLength: 4096,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem'
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem'
        }
      });

      const keyId = crypto.randomBytes(16).toString('hex');

      return {
        publicKey,
        privateKey,
        keyId
      };
    } catch (error) {
      console.error('Key generation error:', error);
      throw new Error('Failed to generate encryption keys');
    }
  }

  encryptMessage(message, recipientPublicKey) {
    // Generate a random symmetric key for this message
    const symmetricKey = crypto.randomBytes(32);
    const iv = crypto.randomBytes(12);

    // Encrypt the message with the symmetric key
    const cipher = crypto.createCipheriv(this.algorithm, symmetricKey, iv);
    let encryptedMessage = cipher.update(message, 'utf8', 'base64');
    encryptedMessage += cipher.final('base64');
    const authTag = cipher.getAuthTag();

    // Encrypt the symmetric key with recipient's public key
    const encryptedSymmetricKey = crypto.publicEncrypt(
      recipientPublicKey,
      symmetricKey
    );

    return {
      encryptedMessage,
      encryptedSymmetricKey: encryptedSymmetricKey.toString('base64'),
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64')
    };
  }

  decryptMessage(encryptedData, privateKey) {
    try {
      // Decrypt the symmetric key
      const symmetricKey = crypto.privateDecrypt(
        privateKey,
        Buffer.from(encryptedData.encryptedSymmetricKey, 'base64')
      );

      // Decrypt the message
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        symmetricKey,
        Buffer.from(encryptedData.iv, 'base64')
      );

      decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'base64'));

      let decrypted = decipher.update(
        encryptedData.encryptedMessage,
        'base64',
        'utf8'
      );
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt message');
    }
  }

  // For storing sensitive data like financial information
  encryptSensitiveData(data, masterKey) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(this.algorithm, masterKey, iv);
    
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64');
    encrypted += cipher.final('base64');
    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64')
    };
  }

  decryptSensitiveData(encryptedData, masterKey) {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      masterKey,
      Buffer.from(encryptedData.iv, 'base64')
    );

    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'base64'));

    let decrypted = decipher.update(encryptedData.encrypted, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  }
}

module.exports = new EncryptionService();
