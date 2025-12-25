/**
 * Billing Service
 * Handles billing and charges
 */

class BillingService {
  constructor() {
    this.collection = 'billing';
  }

  /**
   * Create new bill
   */
  async createBill(billData) {
    try {
      // Validate required fields
      if (!billData.patientId || !billData.items || billData.items.length === 0) {
        return { success: false, error: 'Patient ID and items are required' };
      }

      // Calculate totals
      const subtotal = billData.items.reduce((sum, item) => {
        return sum + (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 1);
      }, 0);

      const tax = billData.tax || 0;
      const discount = billData.discount || 0;
      const total = subtotal + tax - discount;

      const bill = {
        patientId: billData.patientId,
        tokenId: billData.tokenId || null,
        prescriptionId: billData.prescriptionId || null,
        items: billData.items.map(item => ({
          name: item.name.trim(),
          description: item.description?.trim() || '',
          price: parseFloat(item.price) || 0,
          quantity: parseInt(item.quantity) || 1,
          total: (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 1)
        })),
        subtotal: subtotal,
        tax: tax,
        discount: discount,
        total: total,
        paymentStatus: billData.paymentStatus || 'pending', // pending, paid, partial
        paymentMethod: billData.paymentMethod || '',
        notes: billData.notes?.trim() || '',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const docRef = await firebase.firestore().collection(this.collection).add(bill);
      Logger.info(`Bill created for patient ${billData.patientId} (ID: ${docRef.id})`);
      return { success: true, id: docRef.id };
    } catch (error) {
      Logger.error('Error creating bill:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all bills
   */
  async getAllBills() {
    try {
      const snapshot = await firebase.firestore().collection(this.collection)
        .orderBy('createdAt', 'desc')
        .get();
      const bills = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      Logger.info(`Retrieved ${bills.length} bills`);
      return { success: true, data: bills };
    } catch (error) {
      Logger.error('Error getting bills:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get bill by ID
   */
  async getBillById(id) {
    try {
      const doc = await firebase.firestore().collection(this.collection).doc(id).get();
      if (doc.exists) {
        return { success: true, data: { id: doc.id, ...doc.data() } };
      }
      return { success: false, error: 'Bill not found' };
    } catch (error) {
      Logger.error('Error getting bill:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get bills by patient
   */
  async getBillsByPatient(patientId) {
    try {
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('patientId', '==', patientId)
        .orderBy('createdAt', 'desc')
        .get();
      
      const bills = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      Logger.info(`Retrieved ${bills.length} bills for patient: ${patientId}`);
      return { success: true, data: bills };
    } catch (error) {
      Logger.error('Error getting bills by patient:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update bill payment status
   */
  async updatePaymentStatus(id, paymentStatus, paymentMethod = '') {
    try {
      const validStatuses = ['pending', 'paid', 'partial'];
      if (!validStatuses.includes(paymentStatus)) {
        return { success: false, error: 'Invalid payment status' };
      }

      await firebase.firestore().collection(this.collection).doc(id).update({
        paymentStatus: paymentStatus,
        paymentMethod: paymentMethod,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      Logger.info(`Bill payment status updated: ${id} to ${paymentStatus}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error updating payment status:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get billing statistics
   */
  async getBillingStats(startDate = null, endDate = null) {
    try {
      let query = firebase.firestore().collection(this.collection);
      
      if (startDate && endDate) {
        query = query.where('createdAt', '>=', firebase.firestore.Timestamp.fromDate(new Date(startDate)))
                     .where('createdAt', '<=', firebase.firestore.Timestamp.fromDate(new Date(endDate)));
      }

      const snapshot = await query.get();
      const bills = snapshot.docs.map(doc => doc.data());

      const stats = {
        totalBills: bills.length,
        totalRevenue: bills.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + (b.total || 0), 0),
        pendingAmount: bills.filter(b => b.paymentStatus === 'pending').reduce((sum, b) => sum + (b.total || 0), 0),
        paidBills: bills.filter(b => b.paymentStatus === 'paid').length,
        pendingBills: bills.filter(b => b.paymentStatus === 'pending').length
      };

      return { success: true, data: stats };
    } catch (error) {
      Logger.error('Error getting billing stats:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete bill
   */
  async deleteBill(id) {
    try {
      await firebase.firestore().collection(this.collection).doc(id).delete();
      Logger.info(`Bill deleted: ${id}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error deleting bill:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create singleton instance
const billingService = new BillingService();

