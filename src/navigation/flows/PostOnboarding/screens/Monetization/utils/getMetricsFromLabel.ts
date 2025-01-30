const getMetricsFromLabel = (label: string) => {
  const metrics = label.split(' ');
  if (metrics[1] == 'Lifetime') {
    return { validityCount: 10000, validityType: 'Lifetime' };
  } else {
    return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
  }
};

export default getMetricsFromLabel;
