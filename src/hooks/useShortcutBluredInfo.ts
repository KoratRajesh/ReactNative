import { useMemo } from 'react';
import { useUserDetailsQuery } from './userDetails';

const names = [
  'Ayushi',
  'N',
  'Shreya',
  'Akansha',
  'Niveda',
  'Amaya',
  'R',
  'Khushi',
  'Swati',
  'Srishti',
  'D',
  'Vinny',
  'Aarya',
  'Swarali',
  'Kriti',
  'P',
  'Priya',
  'Maansa',
  'Harshita',
  'Siya',
  'J',
  'Rishita',
  'Pooja',
  'Isha',
  'K',
  'Mamta',
  'Anjali',
  'Nidhi',
  'Vani',
  'M',
  'Nikita',
  'Padma',
  'Priksha',
  'K',
  'Madhu',
  'Poorvi',
  'Sneha',
  'S',
  'Sonia',
  'Mahi',
  'Vidushi',
  'T',
  'Dipti',
  'Sandra',
  'Rashmika',
  'D',
  'Shreya',
  'Nishi',
  'Nandni',
  'Nancy',
  'A',
  'Tani',
  'Aisha',
  'Roohi',
  'Shreeja',
  'Nisha',
  'Sidhi',
  'P',
  'Nafira',
  'Manisha',
  'Rachna',
  'R',
  'Mehali',
  'anika',
  'Jinia',
  'Mushkan',
  'B',
  'Priti',
  'Divyash',
  'Pri',
  'Amu',
];

type Profile = {
  name: string;
  age: number;
  isVerified: boolean;
};

type Props = {
  count: number;
  excludeSingleLetters?: boolean;
};

const useShortcutBluredInfo = ({
  count = 10,
  excludeSingleLetters = false,
}: Props): Profile[] => {
  const { data } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });
  const minAge: number = data?.matchWithMinAge ?? 19;
  const maxAge: number = data?.matchWithMaxAge ?? 24;

  return useMemo(() => {
    const filtered = excludeSingleLetters
      ? names.filter((n) => n.length > 1)
      : names;
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    const verifiedIndices: number[] = [];
    const totalVerified = Math.min(6, count);

    const mustVerifiedIndex = Math.floor(Math.random() * Math.min(2, count));
    verifiedIndices.push(mustVerifiedIndex);

    while (verifiedIndices.length < totalVerified) {
      const idx = Math.floor(Math.random() * count);
      if (!verifiedIndices.includes(idx)) verifiedIndices.push(idx);
    }

    return selected.map((name, idx) => ({
      name,
      age: Math.floor(Math.random() * (maxAge - minAge + 1)) + minAge,
      isVerified: verifiedIndices.includes(idx),
    }));
  }, [count, minAge, maxAge, excludeSingleLetters]);
};

export default useShortcutBluredInfo;
