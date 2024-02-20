export type Props = {
  onClose: () => void;
  onSubmit: () => void;
  data: {
    header: string;
    body: string;
    highlightWordsHeader: string[];
  };
};
