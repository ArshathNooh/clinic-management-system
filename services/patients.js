/**
 * Patients Service
 * Handles CRUD operations for patients
 */

class PatientsService {
  constructor() {
    this.collection = 'patients';
  }

  /**
   * Get all patients
   */
  async getAllPatients() {
    try {
      const snapshot = await firebase.firestore().collection(this.collection)
        .orderBy('createdAt', 'desc')
        .get();
      const patients = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      Logger.info(`Retrieved ${patients.length} patients`);
      return { success: true, data: patients };
    } catch (error) {
      Logger.error('Error getting patients:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get patient by ID
   */
  async getPatientById(id) {
    try {
      const doc = await firebase.firestore().collection(this.collection).doc(id).get();
      if (doc.exists) {
        return { success: true, data: { id: doc.id, ...doc.data() } };
      }
      return { success: false, error: 'Patient not found' };
    } catch (error) {
      Logger.error('Error getting patient:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Register new patient
   */
  async registerPatient(patientData) {
    try {
      // Validate required fields
      if (!patientData.name || !patientData.phone || !patientData.age || !patientData.gender) {
        return { success: false, error: 'Name, phone, age, and gender are required' };
      }

      // Check if patient already exists (by phone)
      const existingPatients = await firebase.firestore()
        .collection(this.collection)
        .where('phone', '==', patientData.phone.trim())
        .get();

      if (!existingPatients.empty) {
        return { success: false, error: 'Patient with this phone number already exists' };
      }

      const patient = {
        name: patientData.name.trim(),
        phone: patientData.phone.trim(),
        email: patientData.email?.trim() || '',
        age: parseInt(patientData.age) || 0,
        gender: patientData.gender.trim(),
        address: patientData.address?.trim() || '',
        bloodGroup: patientData.bloodGroup?.trim() || '',
        emergencyContact: patientData.emergencyContact?.trim() || '',
        medicalHistory: patientData.medicalHistory || [],
        allergies: patientData.allergies || [],
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const docRef = await firebase.firestore().collection(this.collection).add(patient);
      Logger.info(`Patient registered: ${patient.name} (ID: ${docRef.id})`);
      return { success: true, id: docRef.id };
    } catch (error) {
      Logger.error('Error registering patient:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update patient
   */
  async updatePatient(id, patientData) {
    try {
      const patient = {
        name: patientData.name?.trim() || '',
        phone: patientData.phone?.trim() || '',
        email: patientData.email?.trim() || '',
        age: patientData.age ? parseInt(patientData.age) : 0,
        gender: patientData.gender?.trim() || '',
        address: patientData.address?.trim() || '',
        bloodGroup: patientData.bloodGroup?.trim() || '',
        emergencyContact: patientData.emergencyContact?.trim() || '',
        medicalHistory: patientData.medicalHistory || [],
        allergies: patientData.allergies || [],
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      // Remove empty fields
      Object.keys(patient).forEach(key => {
        if (patient[key] === '' || (Array.isArray(patient[key]) && patient[key].length === 0 && key !== 'medicalHistory' && key !== 'allergies')) {
          delete patient[key];
        }
      });

      await firebase.firestore().collection(this.collection).doc(id).update(patient);
      Logger.info(`Patient updated: ${id}`);
      return { success: true };
    } catch (error) {
      Logger.error('Error updating patient:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get patient history (visits, prescriptions, etc.)
   */
  async getPatientHistory(patientId) {
    try {
      const [tokens, prescriptions, bills] = await Promise.all([
        firebase.firestore().collection('tokens')
          .where('patientId', '==', patientId)
          .orderBy('createdAt', 'desc')
          .get(),
        firebase.firestore().collection('prescriptions')
          .where('patientId', '==', patientId)
          .orderBy('createdAt', 'desc')
          .get(),
        firebase.firestore().collection('billing')
          .where('patientId', '==', patientId)
          .orderBy('createdAt', 'desc')
          .get()
      ]);

      const history = {
        tokens: tokens.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        prescriptions: prescriptions.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        bills: bills.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      };

      Logger.info(`Retrieved history for patient: ${patientId}`);
      return { success: true, data: history };
    } catch (error) {
      Logger.error('Error getting patient history:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Search patients
   */
  async searchPatients(query) {
    try {
      const allPatients = await this.getAllPatients();
      if (!allPatients.success) return allPatients;

      const searchTerm = query.toLowerCase();
      const filtered = allPatients.data.filter(patient => 
        patient.name?.toLowerCase().includes(searchTerm) ||
        patient.phone?.includes(searchTerm) ||
        patient.email?.toLowerCase().includes(searchTerm)
      );

      Logger.info(`Search "${query}" returned ${filtered.length} patients`);
      return { success: true, data: filtered };
    } catch (error) {
      Logger.error('Error searching patients:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create singleton instance
const patientsService = new PatientsService();

