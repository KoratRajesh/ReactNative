import {
  Alert,
  Image,
  NativeEventEmitter,
  NativeModules,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppState, DeviceEventEmitter } from 'react-native';
import { FaceComparisonResult, MobileFaceNet } from '../modules';
import React, { useEffect, useState } from 'react';

import AiPhotoPicker from '../../modules/ai-photo-picker';
import { FaceComparisonData } from 'modules/MobileFaceNet';
import FastImage from '@d11/react-native-fast-image';
import { FlashList } from '@shopify/flash-list';
import ImagePicker from 'react-native-image-crop-picker';
import { colors } from '@foundation';

const FaceComparisonExample: React.FC = () => {
  const [image1Uri, setImage1Uri] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] =
    useState<FaceComparisonData | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [totalImages, setTotalImages] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [progressPercent, setProgressPercent] = useState(0);
  const [processedImages, setProcessedImages] = useState<any[]>([]);

  AiPhotoPicker.addListener('progress', (data) => {
    console.log('progress', data);
    setPhotos(data.progress);
  });
  useEffect(() => {
    console.log('Setting up event listeners for New Architecture...');
    console.log(
      'NativeModules.MobileFaceNet available:',
      !!NativeModules.MobileFaceNet
    );
    console.log('DeviceEventEmitter available:', !!DeviceEventEmitter);

    const listeners: any[] = [];

    const setupEventListeners = () => {
      const deviceStartedListener = DeviceEventEmitter.addListener(
        'FaceComparisonStarted',
        (data) => {
          // console.log('>>FaceComparisonStarted', data);
          if (data.totalImages) {
            setTotalImages(Number(data.totalImages));
          }
        }
      );

      const deviceProgressListener = DeviceEventEmitter.addListener(
        'FaceComparisonProgress',
        (data) => {
          // console.log('>>FaceComparisonProgress--data', data);
          setComparisonResult(data);
          setProcessedImages(
            data.processedPhotos
              .filter(
                (item: any) =>
                  !!item.similarityScore && item.similarityScore > 0.6
              )
              .sort((a: any, b: any) => b.similarityScore - a.similarityScore)
          );
          // console.log('>>dataUpdated');
          setProgressPercent(
            parseFloat(Number(data.progressPercent).toFixed(1))
          );
          // if(data?.progressData?.totalImagesProcessed){
          //   console.log(">>data.progressData",data.progressData)
          //   const totalImagesProcessed = Number(data.progressData?.totalImagesProcessed);
          //   const totalImages = Number(data.progressData?.totalImages);
          //   const progressPercent = (totalImagesProcessed/totalImages)*100;
          //   setProgressPercent(progressPercent);
          // }
        }
      );

      const deviceCompletedListener = DeviceEventEmitter.addListener(
        'FaceComparisonCompleted',
        (data) => {
          // console.log('>>FaceComparisonCompleted', data);
        }
      );

      const deviceErrorListener = DeviceEventEmitter.addListener(
        'FaceComparisonError',
        (data) => {
          // console.log('>>FaceComparisonError', data);
        }
      );

      listeners.push(
        deviceStartedListener,
        deviceProgressListener,
        deviceCompletedListener,
        deviceErrorListener
      );
    };
    setupEventListeners();

    return () => {
      console.log('Cleaning up event listeners...');
      listeners.forEach((listener) => {
        try {
          if (listener && listener.remove) {
            listener.remove();
          }
        } catch (error) {
          console.log('Error removing listener:', error);
        }
      });
    };
  }, []);

  const selectImage = (imageNumber: 1 | 2) => {
    ImagePicker.openPicker({
      width: 300,
      height: 300,
      cropping: false,
      mediaType: 'photo',
      compressImageQuality: 0.8,
    })
      .then((image) => {
        setImage1Uri(image.path);
      })
      .catch((error) => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          Alert.alert('Error', 'Failed to select image');
        }
      });
  };
  const sortResultByScore = (
    a: FaceComparisonResult,
    b: FaceComparisonResult
  ) => {
    //sort by photoQuality.totalScore descending order and then sort by .score in ascending order
    if (!a.photoQuality || !b.photoQuality) {
      return 0;
    }

    // Handle both Map and plain object cases
    const getTotalScore = (photoQuality: any) => {
      if (typeof photoQuality.get === 'function') {
        return photoQuality.get('totalScore') || 0;
      }
      return photoQuality.totalScore || 0;
    };

    const totalScoreA = getTotalScore(a.photoQuality);
    const totalScoreB = getTotalScore(b.photoQuality);
    const scoreA = Number(a.score || 0);
    const scoreB = Number(b.score || 0);

    if (totalScoreB > totalScoreA) {
      return 1;
    } else if (totalScoreA > totalScoreB) {
      return -1;
    }
    if (scoreA > scoreB) {
      return 1;
    }

    return -1;
  };

  const compareFaces = async () => {
    if (!image1Uri) {
      Alert.alert('Error', 'Please select image');
      return;
    }

    setIsComparing(true);
    try {
      console.log('image1Uri', image1Uri);
      const photos = await AiPhotoPicker.getPhotos('file://' + image1Uri);

      setPhotos(photos);
      return;
      const result = await MobileFaceNet.compare(`file://${image1Uri}`);
      const filteredResult = result.data.filter(
        (item) => Number(item.score || 0) <= 0.4
      );
      filteredResult.sort(sortResultByScore);
      setComparisonResult({ ...result, data: filteredResult });
    } catch (error) {
      console.log('error', error);
      Alert.alert('Error', `Failed to compare faces: ${error}`);
    } finally {
      setIsComparing(false);
    }
  };

  const reset = () => {
    setImage1Uri(null);
    setComparisonResult(null);
  };

  // console.log('comparisonResults', comparisonResult.data[0]);
  // console.log('comparisonResult', comparisonResult);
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
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          (!image1Uri || isComparing) && styles.buttonDisabled,
        ]}
        onPress={compareFaces}
        disabled={!image1Uri || isComparing}
      >
        <Text style={styles.buttonText}>
          {isComparing
            ? 'Comparing... ' + progressPercent + '%'
            : 'Compare Faces'}
        </Text>
      </TouchableOpacity>
      <Text>{'>0<=1 is valid'}</Text>
      <Text>{'-2 no face detected'}</Text>
      <Text>{'-1 bitmap not loaded'}</Text>
      <ScrollView>
        <View>
          <Text>
            Time taken to scan gallery in sec:{' '}
            {comparisonResult?.timeTakenToScanGalleryInSec}
          </Text>
          <Text>
            Time taken to get data from db in sec:{' '}
            {comparisonResult?.timeTakenToGetDataFromDbInSec}
          </Text>
          <Text>
            Total images processed: {comparisonResult?.totalImagesProcessed}
          </Text>
          <Text>total time taken in sec: {comparisonResult?.time}</Text>
        </View>

        <FlashList
          data={photos}
          renderItem={({ item, index }) => {
            // console.log('item', item);
            // const filePath = item.replace('ph://', '');
            // const fileUrl = `file://${filePath}`;
            let path = '';
            const stringIndex = item.indexOf('/var/');
            if (stringIndex !== -1) {
              path = item.substring(stringIndex);
            }

            return (
              <FastImage
                resizeMode="contain"
                source={{ uri: 'file://' + path }}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 12,
                  backgroundColor: colors.red,
                }}
              />
            );
            // return (
            //   <View
            //     key={index}
            //     style={{
            //       flexDirection: 'row',
            //       justifyContent: 'space-between',
            //       marginTop: 16,
            //       alignItems: 'center',
            //     }}
            //   >
            //     <Image
            //       source={{ uri: `file://` + item.facePath }}
            //       style={{
            //         width: 100,
            //         height: 100,
            //         borderRadius: 12,
            //         resizeMode: 'contain',
            //       }}
            //       resizeMode="contain"
            //     />

            //     <Text style={styles.resultText}>
            //       {Number(item.similarityScore || 0).toFixed(4)}
            //     </Text>
            //     <Text style={styles.resultText}>
            //       {'   time: ' + Number(item.processingTime || 0)}
            //     </Text>
            //     {(() => {
            //       const totalScore =
            //         typeof item.photoQuality?.get === 'function'
            //           ? item.photoQuality.get('totalScore')
            //           : (item.photoQuality as any)?.totalScore;
            //       return (
            //         !!totalScore && (
            //           <Text style={styles.resultText}>
            //             {'   totalScore: ' + Number(totalScore || 0)}
            //           </Text>
            //         )
            //       );
            //     })()}
            //     {/* <Image source={{ uri: 'file://'+result.providedImagePath }} style={{width:100, height:100,borderRadius:12,resizeMode:'contain'}} resizeMode='contain' /> */}
            //     {/* <Image source={{ uri: 'file://'+result.matchedImagePath }} style={{width:100, height:100,borderRadius:12,resizeMode:'contain'}} resizeMode='contain' /> */}
            //   </View>
            // );
          }}
        />

        {/* {Array.isArray(photos) &&
          photos.map((result, index) => {
            let path = "";
            const stringIndex = result.indexOf('/var/');
            if (stringIndex !== -1) {
              path = result.substring(stringIndex);
            }
           
            // const filePath = result.replace('ph://', '');
            // const fileUrl = `file://${filePath}`;
            return (
              <FastImage
                resizeMode="contain"
                source={{ uri: "file://" + path }}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 12,
                  backgroundColor: colors.red,
                }}
              />
            );
          })} */}
      </ScrollView>
      <TouchableOpacity style={styles.resetButton} onPress={reset}>
        <Text style={styles.resetButtonText}>Reset</Text>
      </TouchableOpacity>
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
    color: '#000',
    fontWeight: 'bold',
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
