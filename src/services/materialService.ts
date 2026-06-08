import { collection, doc, addDoc, deleteDoc, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Material } from '../types';

const MATERIALS_PATH = 'materials';

export const subscribeToMaterials = (userId: string, callback: (materials: Material[]) => void, onError: (error: any) => void) => {
  const q = query(collection(db, MATERIALS_PATH), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const materials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Material));
    callback(materials);
  }, onError);
};

export const uploadMaterial = async (file: File, materialData: Omit<Material, 'id' | 'fileUrl' | 'fileType' | 'createdAt'>) => {
  // Check file size (limit to ~700KB to fit well within Firestore's 1MB document limit)
  const MAX_FILE_SIZE = 700 * 1024;
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Ukuran file maksimal adalah 700KB karena keterbatasan penyimpanan berbasis database. Jika Anda membutuhkan file yang lebih besar, harap host file di tempat lain dan gunakan link URL.');
  }

  // Convert file to Base64
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });

  // Save metadata AND file data to Firestore
  const newMaterial: Omit<Material, 'id'> = {
    ...materialData,
    fileUrl: base64Data, // We store the base64 URL directly in the fileUrl field
    fileType: file.type || 'application/octet-stream',
    createdAt: new Date().toISOString()
  };
  
  return await addDoc(collection(db, MATERIALS_PATH), newMaterial);
};

export const deleteMaterial = async (material: Material) => {
  if (!material.id) return;
  
  // 1. Delete from Firestore (this also deletes the base64 file data)
  const materialRef = doc(db, MATERIALS_PATH, material.id);
  await deleteDoc(materialRef);
};
