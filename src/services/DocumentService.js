import { db } from '../firebase';
import {
    ref,
    push,
    set,
    get,
    query,
    orderByChild,
    equalTo
} from 'firebase/database';

const REF_NAME = 'documents';

export const getDocuments = async (user) => {
    if (!user) return [];

    try {
        const docsRef = ref(db, REF_NAME);
        let snapshot;

        if (user.role === 'doctor') {
            // Doctor sees all documents
            // RTDB doesn't sort by date descending natively easily without index, 
            // getting all and sorting client side is fine for this scale.
            snapshot = await get(docsRef);
        } else {
            // Patient sees only their own documents
            // Requires rule or index on 'userId' in rules
            const q = query(docsRef, orderByChild('userId'), equalTo(user.uid));
            snapshot = await get(q);
        }

        if (!snapshot.exists()) return [];

        const data = snapshot.val();
        // Convert object of objects to array
        const docs = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
        }));

        // Sort by uploadDate descending
        return docs.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
    } catch (error) {
        console.error("Error fetching documents:", error);
        return [];
    }
};

export const addDocument = async (docData, user) => {
    try {
        const docListRef = ref(db, REF_NAME);
        const newDocRef = push(docListRef);

        const docToSave = {
            ...docData,
            userId: user.uid,
            userEmail: user.email,
            uploadDate: new Date().toISOString(), // Use simple ISO string for RTDB
            createdAt: new Date().toISOString()
        };

        await set(newDocRef, docToSave);
        return true;
    } catch (error) {
        console.error("Error adding document:", error);
        throw error;
    }
};

export const mockProcessDocument = (file) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Random medical data simulation
            const reportTypes = ["Lab Report", "Discharge Summary", "Prescription", "Radiology Report"];
            const type = reportTypes[Math.floor(Math.random() * reportTypes.length)];

            resolve({
                fileName: file.name,
                fileSize: (file.size / 1024).toFixed(2) + ' KB',
                status: 'Completed',
                extractedData: {
                    summary: `This is a ${type} for the patient. It contains extracted clinical findings and medication details.`,
                    entities: {
                        "Patient Name": ["John Smith", "Maria Garcia", "David Chen", "Sarah Jones"][Math.floor(Math.random() * 4)],
                        "DOB": "198" + Math.floor(Math.random() * 9) + "-05-12",
                        "Report Type": type,
                        "Diagnosis": ["Hypertension", "Type 2 Diabetes", "Acute Bronchitis", "Normal Findings"][Math.floor(Math.random() * 4)],
                        "Doctor": "Dr. " + ["Emily White", "Alan Grant", "Sanjay Gupta"][Math.floor(Math.random() * 3)]
                    },
                    rawText: "Patient Name: ... \nDate of Exam: ... \nFindings: ..."
                }
            });
        }, 2000); // 2s processing simulation
    });
};
