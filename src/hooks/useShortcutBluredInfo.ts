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
const bools = [true, false];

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
  excludeSingleLetters = true,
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
    return shuffled.slice(0, count).map((name) => ({
      name,
      age: Math.floor(Math.random() * (maxAge - minAge + 1)) + minAge,
      isVerified: bools[Math.floor(Math.random() * bools.length)],
    }));
  }, [count, minAge, maxAge, excludeSingleLetters]);
};

export default useShortcutBluredInfo;
