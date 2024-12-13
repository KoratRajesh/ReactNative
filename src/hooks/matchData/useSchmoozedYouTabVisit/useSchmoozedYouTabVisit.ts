import { useEffect, useRef } from 'react';
import { Props } from './types';

const useSchmoozedYouTabVisit = ({ fetchNewMatches }: Props) => {
  console.log({ sadsa: fetchNewMatches?.toString() });
  /**
   *
   */
  const timeSpentOnPage = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      timeSpentOnPage.current += 1000;
    }, 1000);

    return () => {
      console.log('clearing interval', timeSpentOnPage.current);
      clearInterval(interval);
    };
  }, []);
};

export default useSchmoozedYouTabVisit;
