import { useFetchMemesQuery, useUserDetailsQuery } from '@hooks';
import { UgcMemesField } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { NewUgcMeme } from '@types';
import { useMemo } from 'react';
import { View } from 'react-native';

const Memes = () => {
  const { data: memes } = useFetchMemesQuery({ publishSection: 1 });
  const { data } = useUserDetailsQuery();
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.items as NewUgcMeme[]);
  }, [memes]);
  const totalMemes = useMemo(() => {
    if (!memes) return 0;
    return memes.pages[0].totalCount;
  }, [memes]);

  return (
    <View>
      <UgcMemesField
        data={ugcMemes.slice(0, 4)}
        flow="profile"
        otherUserId={data?.userId ?? 0}
        ownerName={data?.firstName ?? ''}
        totalCount={totalMemes}
        variant={'blue'}
      />
    </View>
  );
};

export default Memes;
