import { useFetchUgcMemes } from '@hooks';
import { UgcMemesField } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { useMemo } from 'react';
import { View } from 'react-native';

const Memes = () => {
  const { data: memes } = useFetchUgcMemes();
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.memes);
  }, [memes]);

  return (
    <View>
      <UgcMemesField
        data={ugcMemes}
        flow="profile"
        ownerName="Self"
        variant="blue"
      />
    </View>
  );
};

export default Memes;
