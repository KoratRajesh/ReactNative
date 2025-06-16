const getDobString = (dob: Date) => {
  const dobDate = dob.getUTCDate();
  const dobDateString = dobDate < 10 ? `0${dobDate}` : `${dobDate}`;
  const dobMonth = dob.getUTCMonth() + 1;
  const dobMonthString = dobMonth < 10 ? `0${dobMonth}` : `${dobMonth}`;
  const dobYear = dob.getUTCFullYear();

  const dobString = `${dobYear}-${dobMonthString}-${dobDateString}`;

  return dobString;
};

export default getDobString;
