import * as MediaLibrary from 'expo-media-library';

import {
  Alert,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FaceComparisonResult, MobileFaceNet } from '../modules';
import React, { useEffect, useState } from 'react';

import { GalleryMediaItem } from '@hooks/useAlbumMediaQuery';
import ImagePicker from 'react-native-image-crop-picker';

const FaceComparisonExample: React.FC = () => {
  const [image1Uri, setImage1Uri] = useState<string | null>(null);
  const [image2Uri, setImage2Uri] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] =
    useState<FaceComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  const selectImage = (imageNumber: 1 | 2) => {
    ImagePicker.openPicker({
      width: 128,
      height: 128,
      cropping: false,
      mediaType: 'photo',
      compressImageQuality: 0.8,
    })
      .then((image) => {
        if (imageNumber === 1) {
          setImage1Uri(image.path);
        } else {
          setImage2Uri(image.path);
        }
      })
      .catch((error) => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          Alert.alert('Error', 'Failed to select image');
        }
      });
  };

  const [assets, setAssets] = useState<GalleryMediaItem[]>([]);

  // Helper function to batch promises

  useEffect(() => {
    const getAssets = async () => {
      console.log('getAssets');
      await MediaLibrary.requestPermissionsAsync();
      const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
      console.log('albums', albums);
      const data = await MediaLibrary.getAssetsAsync({
        first: 56,
        album: albums.filter(album => album.title === 'Ayush')[0],
        mediaType: 'photo',
        after: undefined,
        sortBy: 'creationTime',
      });
      console.log('data', data);
      const list = [] as GalleryMediaItem[];
      for (const a of data.assets) {
        let asset = {
          id: a.id,
          fileName: a.filename,
          uri: a.uri,
          height: a.height,
          width: a.width,
        };
        if (Platform.OS === 'ios') {
          const hash = a.uri.replace('ph://', '').split('/')[0];
          const ext = 'jpg';
          const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
          asset = {
            ...asset,
            uri: changedUri,
          };
        }
        list.push(asset);
      }
      setAssets(list);
    };
    getAssets();
  }, []);

  const compareFaces2 = async () => {
    if (!image1Uri) {
      Alert.alert('Error', 'Please select image 1');
      return;
    }

    if (assets.length === 0) {
      Alert.alert('Error', 'No assets available for comparison');
      return;
    }

    setIsComparing(true);
    try {
      const startTime = Date.now();
      // const results = [];

      console.log(
        `Starting comparison of image1 against ${assets.length} assets...`
      );
      const comparisonPromises = assets.map(async (asset, index) => {
        try {
          const result = await MobileFaceNet.compare(
            `file://${image1Uri}`,
            asset.uri
          );

          return {
            success: true,
            assetId: asset.id,
            fileName: asset.fileName,
            similarity: result.similarity,
            isMatch: result.isMatch,
            index: index + 1,
          };
        } catch (assetError) {
          console.log(
            `Failed to compare with asset ${asset.fileName}:`,
            assetError
          );
          return {
            success: false,
            assetId: asset.id,
            fileName: asset.fileName,
            error: assetError,
            index: index + 1,
          };
        }
      });

      // Execute all comparisons in parallel
      const results = await Promise.allSettled(comparisonPromises);
      //console.log('results', results);
      let totalMatchCount = 0;
      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value.success) {
          const comparison = result.value;
          console.log(
            `Asset ${comparison.index}/${assets.length} - ${comparison.fileName}:`,
            `Similarity: ${(comparison.similarity * 100).toFixed(2)}%`,
            `Match: ${comparison.isMatch ? 'Yes' : 'No'}`
          );
          if (comparison.isMatch) {
            totalMatchCount++;
          }
        } else if (result.status === 'fulfilled' && !result.value.success) {
          // Error was already logged in the promise
        } else {
          // console.log(`Unexpected error for asset ${index + 1}:`, result.reason);
        }
      });
      // for (let i = 0; i < assets.length; i++) {
      //   const asset = assets[i];
      //   try {
      //     const result = await MobileFaceNet.compare(
      //       `file://${image1Uri}`,
      //       asset.uri
      //     );

      //     // const comparisonData = {
      //     //   assetId: asset.id,
      //     //   fileName: asset.fileName,
      //     //   similarity: result.similarity,
      //     //   isMatch: result.isMatch
      //     // };

      //     // results.push(comparisonData);

      //     console.log(
      //       `Asset ${i + 1}/${assets.length} - ${asset.fileName}:`,
      //       `Similarity: ${(result.similarity * 100).toFixed(2)}%`,
      //       `Match: ${result.isMatch ? 'Yes' : 'No'}`
      //     );
      //     if (result.isMatch) {
      //       totalMatchCount++;
      //     }
      //   } catch (assetError) {
      //     console.log(
      //       `Failed to compare with asset ${asset.fileName}:`,
      //       assetError
      //     );
      //   }
      // }

      const totalTime = (Date.now() - startTime) / 1000;
      console.log(`Comparison completed in ${totalTime}s`);
      console.log(`Total matches: ${totalMatchCount}`);
      // Find best matches
      // const matches = results.filter(r => r.isMatch);
      // const bestMatch = results.reduce((best, current) =>
      //   current.similarity > best.similarity ? current : best
      // );

      // console.log(`Total comparisons: ${results.length}`);
      // console.log(`Matches found: ${matches.length}`);
      // console.log(`Best match: ${bestMatch.fileName} (${(bestMatch.similarity * 100).toFixed(2)}%)`);

      // Alert.alert(
      //   'Comparison Complete',
      //   `Compared against ${results.length} images\nMatches: ${matches.length}\nBest: ${bestMatch.fileName} (${(bestMatch.similarity * 100).toFixed(2)}%)`,
      //   [{ text: 'OK' }]
      // );

      // // Store the best match as comparison result for display
      // setComparisonResult({
      //   similarity: bestMatch.similarity,
      //   isMatch: bestMatch.isMatch
      // });
    } catch (error) {
      console.log('error', error);
      Alert.alert('Error', `Failed to compare faces: ${error}`);
    } finally {
      setIsComparing(false);
    }
  };

  const compareFaces = async () => {
    if (!image1Uri || !image2Uri) {
      Alert.alert('Error', 'Please select both images');
      return;
    }

    setIsComparing(true);
    try {
      const time = Date.now();

      const result = await MobileFaceNet.compare(
        `file://${image1Uri}`,
        `file://${image2Uri}`
      );
      console.log('compare time', (Date.now() - time) / 1000, 's');
      setComparisonResult(result);

      Alert.alert(
        'Comparison Result',
        `Similarity: ${(result.similarity * 100).toFixed(2)}%\nMatch: ${
          result.isMatch ? 'Yes' : 'No'
        }`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.log('error', error);
      Alert.alert('Error', `Failed to compare faces: ${error}`);
    } finally {
      setIsComparing(false);
    }
  };

  const reset = () => {
    setImage1Uri(null);
    setImage2Uri(null);
    setComparisonResult(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Face Comparison Example</Text>

      <View style={styles.imageContainer}>
        <View style={styles.imageSection}>
          <Text style={styles.imageLabel}>Image 1</Text>
          <TouchableOpacity
            style={styles.imagePicker}
            onPress={() => selectImage(1)}
          >
            {image1Uri ? (
              <Image
                source={{ uri: `file://${image1Uri}` }}
                style={styles.image}
              />
            ) : (
              <Text style={styles.imagePickerText}>Tap to select image</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.imageSection}>
          <Text style={styles.imageLabel}>Image 2</Text>
          <TouchableOpacity
            style={styles.imagePicker}
            onPress={() => selectImage(2)}
          >
            {image2Uri ? (
              <Image
                source={{ uri: `file://${image2Uri}` }}
                style={styles.image}
              />
            ) : (
              <Text style={styles.imagePickerText}>Tap to select image</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          // (!image1Uri || !image2Uri || isComparing) && styles.buttonDisabled,
        ]}
        onPress={compareFaces2}
        disabled={!image1Uri || isComparing}
      >
        <Text style={styles.buttonText}>
          {isComparing ? 'Comparing...' : 'Compare Faces'}
        </Text>
      </TouchableOpacity>

      {comparisonResult && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Result:</Text>
          <Text style={styles.resultText}>
            Similarity: {(comparisonResult.similarity * 100).toFixed(2)}%
          </Text>
          <Text
            style={[
              styles.resultText,
              comparisonResult.isMatch ? styles.matchText : styles.noMatchText,
            ]}
          >
            Match: {comparisonResult.isMatch ? 'Yes' : 'No'}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.resetButton} onPress={reset}>
        <Text style={styles.resetButtonText}>Reset</Text>
      </TouchableOpacity>
      <FlatList data={assets} renderItem={({ item }) => <View>
        <Image source={{ uri: item.uri }} style={{width: 100, height: 100}} />
        <Text>{item.fileName}</Text>
      </View>} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  imageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  imageSection: {
    flex: 1,
    marginHorizontal: 10,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
    color: '#666',
  },
  imagePicker: {
    height: 150,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ccc',
    borderStyle: 'dashed',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imagePickerText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  resultText: {
    fontSize: 16,
    marginBottom: 5,
    color: '#666',
  },
  matchText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  noMatchText: {
    color: '#F44336',
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#FF6B6B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default FaceComparisonExample;
