import { Dimensions, StyleSheet, View } from 'react-native';

import { StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const CuratingProfilesView = () => {
  return (
    <View style={styles.container}>
      <StyledText style={styles.text} variant="b2-m">
        Riya is curating profiles for you. They will be ready in a minute
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          justifyContent: 'center',
          marginTop: 20,
        }}
      >
        {[1, 2, 3].map((item) => {
          return (
            <View
              key={item.toString()}
              style={{
                width: (Dimensions.get('window').width - 40 - 20) / 3,
                aspectRatio: 3 / 4,
                borderRadius: 20,
                backgroundColor:
                  item == 3
                    ? colors.common.white + convertBase100ToHex(10)
                    : colors.common.white + convertBase100ToHex(4),
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
});

export default CuratingProfilesView;
