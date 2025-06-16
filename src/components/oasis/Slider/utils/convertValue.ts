const convertValueToOffset = (data: {
  value: number;
  min: number;
  max: number;
  width: number;
  thumbWidth: number;
}) => {
  const maxOffset = data.width - data.thumbWidth;
  const proportion = (data.value - data.min) / (data.max - data.min);
  const offset = proportion * maxOffset;
  return offset;
};

const convertOffsetToValue = (data: {
  offset: number;
  min: number;
  max: number;
  width: number;
  thumbWidth: number;
}) => {
  const maxOffset = data.width - data.thumbWidth;
  const proportion = data.offset / maxOffset;
  const value = Math.round(data.min + (data.max - data.min) * proportion);
  return value;
};

export { convertOffsetToValue, convertValueToOffset };
