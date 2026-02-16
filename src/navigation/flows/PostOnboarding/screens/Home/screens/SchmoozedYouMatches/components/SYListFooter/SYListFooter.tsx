import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { ToPoke } from '../PokeSection';
import styles from '../../styles';

interface SYListFooterProps {
  isPaginating: boolean;
  pokeProfilesLength?: number;
  totalSyProfiles: number;
}

const SYListFooter = ({
  isPaginating,
  pokeProfilesLength,
  totalSyProfiles,
}: SYListFooterProps) => {
  return (
    <>
      {isPaginating ? (
        <View style={styles.paginationLoader}>
          <ActivityIndicator color={colors.primary.yaleBlue} size="large" />
        </View>
      ) : null}
      {!!pokeProfilesLength && (
        <View>
          {totalSyProfiles > 0 && (
            <FastImage
              source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
              style={{
                alignSelf: 'center',
                height: 4,
                marginBottom: dimensions[3],
                marginTop: dimensions[6],
                width: dimensions[40],
              }}
            />
          )}
          <ToPoke heading="They didn’t react yet. Nudge?" />
        </View>
      )}
    </>
  );
};

export default React.memo(SYListFooter);
