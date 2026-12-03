import React, { createContext, useContext, useEffect, useState } from 'react';
import { subscribeCollection } from '../services/dataService';
import { GymBranch } from '../types/models';

interface GymContextValue {
  gyms: GymBranch[];
  selectedGymId: string;
  setSelectedGymId: (id: string) => void;
  getGymName: (id: string) => string;
}

const GymContext = createContext<GymContextValue | null>(null);

export const GymProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gyms, setGyms] = useState<GymBranch[]>([]);
  const [selectedGymId, setSelectedGymId] = useState<string>('all');

  useEffect(() => {
    return subscribeCollection('gyms', setGyms);
  }, []);

  const getGymName = (id: string) =>
    gyms.find((g) => g.id === id)?.name ?? 'Unassigned Branch';

  return (
    <GymContext.Provider
      value={{ gyms, selectedGymId, setSelectedGymId, getGymName }}
    >
      {children}
    </GymContext.Provider>
  );
};

export function useGyms() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGyms must be used inside GymProvider');
  return ctx;
}
