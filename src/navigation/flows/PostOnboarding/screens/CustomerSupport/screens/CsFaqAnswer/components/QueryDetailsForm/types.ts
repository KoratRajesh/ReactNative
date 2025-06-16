export type Props = {
  formData: QueryFormData;
  setFormData: (data: QueryFormData) => void;
};

export type QueryFormData = {
  category: string;
  extraText: string;
  tagId: number;
};
