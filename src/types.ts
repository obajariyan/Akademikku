export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface Task {
  id?: string;
  userId: string;
  judul: string;
  mataKuliah: string;
  deskripsi?: string;
  deadline: string; // ISO String
  status: TaskStatus;
  createdAt?: string;
}

export type Semester = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

export interface Material {
  id?: string;
  userId: string;
  nama: string;
  mataKuliah: string;
  semester: Semester;
  fileUrl: string;
  fileType: string;
  createdAt: string;
}
