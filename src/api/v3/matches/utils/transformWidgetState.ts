import type { WidgetStateRaw } from '../types';

const transformWidgetState = (data: WidgetStateRaw) => {
  return {
    label: data.widget_text,
    picUrlList: data.widget_user_photos,
  };
};

export default transformWidgetState;
