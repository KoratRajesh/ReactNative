export type MemeSheetContextType = {
  selectedContacts: string[];
  setSelectedContacts: React.Dispatch<React.SetStateAction<string[]>>;
  handleShareContacts: () => Promise<void>;
  label: string;
  loading: boolean;
  setLabel: React.Dispatch<React.SetStateAction<string>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
};
