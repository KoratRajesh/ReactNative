import { PrimaryButton, SearchIcon, StyledText } from '@components';
import { GTMaruFont, colors, dimensions } from '@foundation';
import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { memo } from 'react';

const AiSearchCard = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title}>Search your ideal type</StyledText>
      <View style={styles.contentWrap}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/sy-empty-ai-search.webp')}
          style={styles.avtar}
        />
        <View style={styles.introInfo}>
          <StyledText style={styles.introTileText}>
            Describe looks, vibes you’re into and get profiles instant
          </StyledText>
          <PrimaryButton
            borderWidth={0}
            label={''}
            size="md"
            customChild={
              <View style={styles.searchButtonContent}>
                <SearchIcon color={colors.common.white} size={16} />
                <StyledText
                  style={{ color: colors.common.white }}
                >{`Find a girl into indie music...`}</StyledText>
              </View>
            }
            onPress={onPressSearch}
          />
        </View>
      </View>
    </View>
  );
};

export default memo(AiSearchCard);

const styles = StyleSheet.create({
  avtar: {
    alignSelf: 'center',
    height: 120,
    width: '100%',
  },
  contentWrap: {
    backgroundColor: colors.common.white,
    borderRadius: 24,
    gap: dimensions[4],
    height: 290,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    paddingBottom: dimensions[4],
  },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
  },
  introTileText: {
    textAlign: 'center',
  },
  searchButtonContent: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
  },
  title: {
    color: colors.typography.vampireBlack,
    fontFamily: GTMaruFont.ItalicBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[4],
    marginHorizontal: dimensions[5],
  },
});
