import { create } from 'zustand';
import { Doctor } from '../types';

interface DoctorState {
  currentDoctor: Doctor | null;
  login: (doctor: Doctor) => void;
  logout: () => void;
}

export const useDoctorStore = create<DoctorState>((set) => ({
  currentDoctor: null,
  login: (doctor) => set({ currentDoctor: doctor }),
  logout: () => set({ currentDoctor: null }),
}));
