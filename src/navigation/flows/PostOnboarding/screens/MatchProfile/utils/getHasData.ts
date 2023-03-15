const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

export default getHasData;
