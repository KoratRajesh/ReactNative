import { create } from 'zustand';

interface ProfileProgressStore {
  currentStep: number;
  totalSteps: number;

  initialize: (currentStep: number, totalSteps: number) => void;
  increaseProgress: (steps?: number) => void;
}

const useProfileProgress = create<ProfileProgressStore>((set, get) => ({
  currentStep: 0,
  totalSteps: 1,

  initialize: (currentStep, totalSteps) => set({ currentStep, totalSteps }),
  increaseProgress: (steps = 1) => {
    const { currentStep, totalSteps } = get();
    const newStep = currentStep + steps;
    if (newStep <= totalSteps) {
      set({ currentStep: newStep });
    }
  },
}));

export default useProfileProgress;
