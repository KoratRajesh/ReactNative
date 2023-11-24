export const centimetersToFeetAndInches = (centimeters: number): string => {
  if (centimeters < 0) {
    throw new Error('Centimeters must be a non-negative number');
  }
  const inches = centimeters / 2.54;
  const feet = Math.floor(inches / 12);
  const remainingInches = Math.round(inches % 12);

  return `${feet}' ${remainingInches}"`;
};

export const feetAndInchesToCentimeters = (height: string): number => {
  const [feet, inches] = height.split("' ").map((value) => parseInt(value, 10));
  if (feet < 0 || inches < 0 || inches >= 12) {
    throw new Error(
      'Feet must be a non-negative number, and inches must be between 0 and 11 (inclusive).'
    );
  }

  const totalInches = feet * 12 + inches;
  const centimeters = totalInches * 2.54;

  return centimeters;
};
