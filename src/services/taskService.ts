import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Task, TaskStatus } from '../types';

const TASKS_PATH = 'tasks';

export const subscribeToTasks = (userId: string, callback: (tasks: Task[]) => void, onError: (error: any) => void) => {
  const q = query(collection(db, TASKS_PATH), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
    callback(tasks);
  }, onError);
};

export const addTask = async (task: Omit<Task, 'id'>) => {
  return await addDoc(collection(db, TASKS_PATH), { ...task, createdAt: new Date().toISOString() });
};

export const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
  const taskRef = doc(db, TASKS_PATH, taskId);
  return await updateDoc(taskRef, { status });
};

export const deleteTask = async (taskId: string) => {
  const taskRef = doc(db, TASKS_PATH, taskId);
  return await deleteDoc(taskRef);
};
