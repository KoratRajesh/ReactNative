import { View } from 'react-native';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { useFetchAllUgcTags, useMemeTaggingData } from '@hooks';
import { useMemo } from 'react';
import { getSelectedSeedsV2 } from '../../../../utils';
import colorSchemes from '@components/oasis/Button/BaseButton/scheme';
const Footer = ({ isLoading, onPressUpload }: Props) => {
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { data: allTags } = useFetchAllUgcTags();

  const miscMin = useMemo(() => {
    return allTags?.filterSeeds.selectMin ?? 0;
  }, [allTags]);
  const categoryMin = useMemo(() => {
    return allTags?.memeVibeSeeds.selectMin ?? 0;
  }, [allTags]);
  const langMin = useMemo(() => {
    return allTags?.languageSeeds.selectMin ?? 0;
  }, [allTags]);

  const isDataPublishable = () => {
    if (!memeTaaggingData) return false;
    const validityArray = [...memeTaaggingData.ugcMemes.values()].map(
      (meme) => {
        if (meme?.publishSections?.has(2)) {
          const selectedCategpryLength = getSelectedSeedsV2(meme).length;
          const isValid =
            meme.languages.size >= langMin &&
            meme.miscTags.size >= miscMin &&
            selectedCategpryLength >= categoryMin &&
            meme.publishSections?.size > 0;
          return isValid;
        } else {
          return meme.publishSections?.size > 0;
        }
      }
    );
    return !validityArray.includes(false);
  };
  const isDisabled = !isDataPublishable() || isLoading;
  return (
    <View style={styles.footer}>
      <StyledText style={styles.footerText} variant="b2-m">
        Tag memes to publish
      </StyledText>
      <BaseButton
        isDisabled={isDisabled}
        isLoading={isLoading}
        label="Publish memes"
        icon={
          <UploadIcon
            color={
              isDisabled
                ? colorSchemes.blue.disabledContentColor
                : colorSchemes.blue.contentColor
            }
          />
        }
        onPress={onPressUpload}
      />
    </View>
  );
};

export default Footer;
