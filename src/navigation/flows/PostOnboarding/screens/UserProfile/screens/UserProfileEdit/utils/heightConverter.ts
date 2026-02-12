export const centimetersToFeetAndInches = (centimeters: number): string => {
  if (centimeters < 0) {
    throw new Error('Centimeters must be a non-negative number');
  }
  if (centimeters === 0) {
    return '';
  }

  const inches = centimeters / 2.54;
  let feet = Math.floor(inches / 12);
  let remainingInches = Math.round(inches - feet * 12);
  if (remainingInches === 12) {
    feet += 1;
    remainingInches = 0;
  }

  return `${feet}' ${remainingInches}"`;
};

export const inchesToFeetAndInches = (totalInches: number): string => {
  if (totalInches < 0) {
    return '';
  }
  let feet = Math.floor(totalInches / 12);
  let remainingInches = Math.round(totalInches - feet * 12);
  if (remainingInches === 12) {
    feet += 1;
    remainingInches = 0;
  }
  return `${feet}' ${remainingInches}"`;
};

export const feetAndInchesToCentimeters = (height: string): number => {
  if (!height) {
    return 152.5;
  }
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
