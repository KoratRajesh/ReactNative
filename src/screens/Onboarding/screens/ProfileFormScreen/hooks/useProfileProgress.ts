import create from 'zustand';

interface ProfileProgressStore {
  progress: number;
  setProgress: (progress: number) => void;
}

const useProfileProgress = create<ProfileProgressStore>((set) => ({
  progress: 0,
  setProgress: (progress) => set({ progress }),
}));

export { useProfileProgress };
