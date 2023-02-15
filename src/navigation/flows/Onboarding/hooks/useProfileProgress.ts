import { create } from 'zustand';

interface ProfileProgressStore {
  currentStep: number;
  totalSteps: number;

  initialize: (currentStep: number, totalSteps: number) => void;
  increaseProgress: () => void;
}

const useProfileProgress = create<ProfileProgressStore>((set, get) => ({
  currentStep: 0,
  totalSteps: 1,

  initialize: (currentStep, totalSteps) => set({ currentStep, totalSteps }),
  increaseProgress: () => {
    const { currentStep, totalSteps } = get();
    if (currentStep < totalSteps) {
      set({ currentStep: currentStep + 1 });
    }
  },
}));

export default useProfileProgress;
