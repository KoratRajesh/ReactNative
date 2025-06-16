const truncateText = (text: string, length: number) => {
  if (text.length > length) {
    return text.substring(0, length - 3) + '...';
  } else {
    return text;
  }
};

export default truncateText;
