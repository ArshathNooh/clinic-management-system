/**
 * Prescriptions Service
 * Handles prescription management
 */

class PrescriptionsService {
  constructor() {
    this.collection = 'prescriptions';
  }

  /**
   * Create new prescription
   */
  async createPrescription(prescriptionData) {
    try {
      // Validate required fields
      if (!prescriptionData.patientId || !prescriptionData.doctorId || !prescriptionData.diagnosis) {
        return { success: false, error: 'Patient ID, doctor ID, and diagnosis are required' };
      }

      const prescription = {
        patientId: prescriptionData.patientId,
        doctorId: prescriptionData.doctorId,
        tokenId: prescriptionData.tokenId || null,
        diagnosis: prescriptionData.diagnosis.trim(),
        symptoms: prescriptionData.symptoms?.trim() || '',
        medicines: prescriptionData.medicines || [],
        tests: prescriptionData.tests || [],
        notes: prescriptionData.notes?.trim() || '',
        followUpDate: prescriptionData.followUpDate || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const docRef = await firebase.firestore().collection(this.collection).add(prescription);
      Logger.info(`Prescription created for patient ${prescriptionData.patientId} (ID: ${docRef.id})`);
      return { success: true, id: docRef.id };
    } catch (error) {
      Logger.error('Error creating prescription:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all prescriptions
   */
  async getAllPrescriptions() {
    try {
      const snapshot = await firebase.firestore().collection(this.collection)
        .orderBy('createdAt', 'desc')
        .get();
      const prescriptions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      Logger.info(`Retrieved ${prescriptions.length} prescriptions`);
      return { success: true, data: prescriptions };
    } catch (error) {
      Logger.error('Error getting prescriptions:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get prescription by ID
   */
  async getPrescriptionById(id) {
    try {
      const doc = await firebase.firestore().collection(this.collection).doc(id).get();
      if (doc.exists) {
        return { success: true, data: { id: doc.id, ...doc.data() } };
      }
      return { success: false, error: 'Prescription not found' };
    } catch (error) {
      Logger.error('Error getting prescription:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get prescriptions by patient
   */
  async getPrescriptionsByPatient(patientId) {
    try {
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('patientId', '==', patientId)
        .orderBy('createdAt', 'desc')
        .get();
      
      const prescriptions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      Logger.info(`Retrieved ${prescriptions.length} prescriptions for patient: ${patientId}`);
      return { success: true, data: prescriptions };
    } catch (error) {
      Logger.error('Error getting prescriptions by patient:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get prescriptions by doctor
   */
  async getPrescriptionsByDoctor(doctorId) {
    try {
      const snapshot = await firebase.firestore()
        .collection(this.collection)
        .where('doctorId', '==', doctorId)
        .orderBy('createdAt', 'desc')
        .get();
      
      const prescriptions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      Logger.info(`Retrieved ${prescriptions.length} prescriptions for doctor: ${doctorId}`);
      return { success: true, data: prescriptions };
    } catch (error) {
      Logger.error('Error getting prescriptions by doctor:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update prescription
   */
  async updatePrescription(id, prescriptionData) {
    try {
      const prescription = {
        diagnosis: prescriptionData.diagnosis?.trim() || '',
        symptoms: prescriptionData.symptoms?.trim() || '',
        medicines: prescriptionData.medicines || [],
        tests: prescriptionData.tests || [],
        notes: prescriptionData.notes?.trim() || '',
        followUpDate: prescriptionData.followUpDate || null,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      // Remove empty fields
      Object.keys(prescription).forEach(key => {
        if (prescription[key] === '' || (Array.isArray(prescription[key]) && prescription[key].length === 0 && key !== 'medicines' && key !== 'tests')) {
          delete prescription[key];
        }
      });

      await firebase.firestore().collection(this.collection).doc(id).update(prescription);
      Logger.info(`Prescription updated: ${id}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error updating prescription:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete prescription
   */
  async deletePrescription(id) {
    try {
      await firebase.firestore().collection(this.collection).doc(id).delete();
      Logger.info(`Prescription deleted: ${id}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error deleting prescription:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create singleton instance
const prescriptionsService = new PrescriptionsService();

