import { useEffect, useRef } from 'react';
import { Props } from './types';

const useSchmoozedYouTabVisit = ({ fetchNewMatches }: Props) => {
  console.log({ sadsa: fetchNewMatches?.toString() });
  /**
   *
   */
  const counter = useRef(0);
  console.log('counter', counter.current);

  useEffect(() => {
    const timeout = setTimeout(() => {
      console.log('counter', counter.current);
      counter.current += 1;
    }, 3000);

    return () => {
      clearTimeout(timeout);
    };
  }, []);
};

export default useSchmoozedYouTabVisit;
