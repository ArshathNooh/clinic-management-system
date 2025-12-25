/**
 * Tokens Service
 * Handles token generation and management
 */

class TokensService {
  constructor() {
    this.collection = 'tokens';
  }

  /**
   * Generate new token for a patient
   */
  async generateToken(patientId, doctorId = null) {
    try {
      if (!patientId) {
        return { success: false, error: 'Patient ID is required' };
      }

      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0];

      // Get the last token number for today
      const todayTokens = await firebase.firestore()
        .collection(this.collection)
        .where('date', '==', today)
        .orderBy('tokenNumber', 'desc')
        .limit(1)
        .get();

      let nextTokenNumber = 1;
      if (!todayTokens.empty) {
        const lastToken = todayTokens.docs[0].data();
        nextTokenNumber = (lastToken.tokenNumber || 0) + 1;
      }

      const token = {
        patientId: patientId,
        doctorId: doctorId || null,
        tokenNumber: nextTokenNumber,
        date: today,
        status: 'pending', // pending, in-progress, completed, cancelled
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const docRef = await firebase.firestore().collection(this.collection).add(token);
      Logger.info(`Token generated: #${nextTokenNumber} for patient ${patientId} (ID: ${docRef.id})`);
      return { success: true, id: docRef.id, tokenNumber: nextTokenNumber };
    } catch (error) {
      Logger.error('Error generating token:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all tokens
   */
  async getAllTokens() {
    try {
      const snapshot = await firebase.firestore().collection(this.collection)
        .orderBy('date', 'desc')
        .orderBy('tokenNumber', 'asc')
        .get();
      const tokens = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      Logger.info(`Retrieved ${tokens.length} tokens`);
      return { success: true, data: tokens };
    } catch (error) {
      Logger.error('Error getting tokens:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get today's tokens
   */
  async getTodayTokens() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('date', '==', today)
        .orderBy('tokenNumber', 'asc')
        .get();
      
      const tokens = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      Logger.info(`Retrieved ${tokens.length} tokens for today`);
      return { success: true, data: tokens };
    } catch (error) {
      Logger.error('Error getting today tokens:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get tokens by doctor
   */
  async getTokensByDoctor(doctorId) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('doctorId', '==', doctorId)
        .where('date', '==', today)
        .where('status', 'in', ['pending', 'in-progress'])
        .orderBy('tokenNumber', 'asc')
        .get();
      
      const tokens = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      Logger.info(`Retrieved ${tokens.length} tokens for doctor: ${doctorId}`);
      return { success: true, data: tokens };
    } catch (error) {
      Logger.error('Error getting tokens by doctor:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get token by ID
   */
  async getTokenById(id) {
    try {
      const doc = await firebase.firestore().collection(this.collection).doc(id).get();
      if (doc.exists) {
        return { success: true, data: { id: doc.id, ...doc.data() } };
      }
      return { success: false, error: 'Token not found' };
    } catch (error) {
      Logger.error('Error getting token:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update token status
   */
  async updateTokenStatus(id, status) {
    try {
      const validStatuses = ['pending', 'in-progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return { success: false, error: 'Invalid status' };
      }

      await firebase.firestore().collection(this.collection).doc(id).update({
        status: status,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      Logger.info(`Token status updated: ${id} to ${status}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error updating token status:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Assign token to doctor
   */
  async assignTokenToDoctor(tokenId, doctorId) {
    try {
      await firebase.firestore().collection(this.collection).doc(tokenId).update({
        doctorId: doctorId,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      Logger.info(`Token assigned to doctor: ${tokenId} -> ${doctorId}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error assigning token to doctor:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get token statistics
   */
  async getTokenStats() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('date', '==', today)
        .get();

      const tokens = snapshot.docs.map(doc => doc.data());
      const stats = {
        total: tokens.length,
        pending: tokens.filter(t => t.status === 'pending').length,
        inProgress: tokens.filter(t => t.status === 'in-progress').length,
        completed: tokens.filter(t => t.status === 'completed').length,
        cancelled: tokens.filter(t => t.status === 'cancelled').length
      };

      return { success: true, data: stats };
    } catch (error) {
      Logger.error('Error getting token stats:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create singleton instance
const tokensService = new TokensService();

