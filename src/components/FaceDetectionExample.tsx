import * as MediaLibrary from 'expo-media-library';

import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FaceDetectionModule, {
  Face,
  FaceDetectionResult,
  FaceSimilarityResult,
} from '../modules/FaceDetection/FaceDetectionModule';
import {
  ImagePickerResponse,
  MediaType,
  launchImageLibrary,
} from 'react-native-image-picker';
import React, { useEffect, useState } from 'react';

import ImagePicker from 'react-native-image-crop-picker';

const { width: screenWidth } = Dimensions.get('window');

interface FaceDetectionExampleProps {
  onDetectionComplete?: (result: FaceDetectionResult) => void;
  onComparisonComplete?: (result: FaceSimilarityResult) => void;
}

const FaceDetectionExample: React.FC<FaceDetectionExampleProps> = ({
  onDetectionComplete,
  onComparisonComplete,
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage1, setSelectedImage1] = useState<string | null>(null);
  const [selectedImage2, setSelectedImage2] = useState<string | null>(null);
  const [detectionResult, setDetectionResult] =
    useState<FaceDetectionResult | null>(null);
  const [comparisonResult, setComparisonResult] =
    useState<FaceSimilarityResult | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initializeFaceDetection();

    // Cleanup on unmount
    return () => {
      FaceDetectionModule.cleanup().catch(console.error);
    };
  }, []);

  const initializeFaceDetection = async () => {
    try {
      setIsLoading(true);
      setInitError(null);

      if (!FaceDetectionModule.isSupported()) {
        throw new Error('Face detection is not supported on this platform');
      }

      const initialized = await FaceDetectionModule.initialize();

      if (initialized) {
        setIsInitialized(true);
        // Set detection confidence
        await FaceDetectionModule.setDetectionConfidence(0.7);
        console.log('Face detection initialized successfully');
      } else {
        throw new Error('Failed to initialize face detection');
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setInitError(
        error instanceof Error ? error.message : 'Unknown initialization error'
      );
      Alert.alert(
        'Initialization Error',
        'Failed to initialize face detection module'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectImage = async (imageNumber: 1 | 2) => {
    await MediaLibrary.requestPermissionsAsync();
    const options = {
      mediaType: 'photo' as MediaType,
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
      includeBase64: false,
    };
    ImagePicker.openPicker({
      width: 128,
      height: 128,
      cropping: false,
      mediaType: 'photo',
      compressImageQuality: 0.8,
    })
      .then((image) => {
        if (imageNumber === 1) {
          setSelectedImage1(image.path);
        } else {
          setSelectedImage2(image.path);
        }
      })
      .catch((error) => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          Alert.alert('Error', 'Failed to select image');
        }
      });
    // launchImageLibrary(options, (response: ImagePickerResponse) => {
    //   if (response.didCancel || response.errorMessage) {
    //     if (response.errorMessage) {
    //       Alert.alert('Error', response.errorMessage);
    //     }
    //     return;
    //   }

    //   if (response.assets && response.assets[0]) {
    //     const imageUri = response.assets[0].uri;
    //     if (imageNumber === 1) {
    //       setSelectedImage1(imageUri || null);
    //     } else {
    //       setSelectedImage2(imageUri || null);
    //     }

    //     // Clear previous results when new image is selected
    //     setDetectionResult(null);
    //     setComparisonResult(null);
    //   }
    // });
  };

  const detectFaces = async (imagePath: string) => {
    if (!isInitialized) {
      Alert.alert(
        'Not Initialized',
        'Please wait for initialization to complete'
      );
      return;
    }

    try {
      setIsLoading(true);

      const result = await FaceDetectionModule.detectAndExtractFaces(imagePath);
      setDetectionResult(result);
      onDetectionComplete?.(result);

      console.log(`Detected ${result.faces.length} faces`);
      Alert.alert(
        'Face Detection Complete',
        `Found ${result.faces.length} face(s) in the image`
      );
    } catch (error) {
      console.error('Face detection error:', error);
      Alert.alert('Detection Error', 'Failed to detect faces in the image');
    } finally {
      setIsLoading(false);
    }
  };

  const compareFaces = async () => {
    if (!isInitialized) {
      Alert.alert(
        'Not Initialized',
        'Please wait for initialization to complete'
      );
      return;
    }

    if (!selectedImage1 || !selectedImage2) {
      Alert.alert('Missing Images', 'Please select both images to compare');
      return;
    }

    try {
      setIsLoading(true);

      // First, detect faces in both images
      const result1 = await FaceDetectionModule.detectAndExtractFaces(
        selectedImage1
      );
      const result2 = await FaceDetectionModule.detectAndExtractFaces(
        selectedImage2
      );

      if (result1.faces.length === 0 || result2.faces.length === 0) {
        Alert.alert(
          'No Faces Found',
          'Could not find faces in one or both images'
        );
        return;
      }

      // Compare the first face from each image
      const face1Embedding = result1.faces[0].embedding;
      const face2Embedding = result2.faces[0].embedding;

      if (!face1Embedding || !face2Embedding) {
        Alert.alert('Embedding Error', 'Could not extract face embeddings');
        return;
      }

      const comparison = await FaceDetectionModule.compareFaces(
        face1Embedding,
        face2Embedding,
        0.6 // 60% similarity threshold
      );

      setComparisonResult(comparison);
      onComparisonComplete?.(comparison);

      const message = comparison.isMatch
        ? `Faces match! Similarity: ${(comparison.similarity * 100).toFixed(
            1
          )}%`
        : `Faces don't match. Similarity: ${(
            comparison.similarity * 100
          ).toFixed(1)}%`;

      Alert.alert('Comparison Result', message);
    } catch (error) {
      console.error('Face comparison error:', error);
      Alert.alert('Comparison Error', 'Failed to compare faces');
    } finally {
      setIsLoading(false);
    }
  };

  const renderFaceInfo = (face: Face, index: number) => (
    <View key={index} style={styles.faceInfo}>
      <Text style={styles.faceTitle}>Face {index + 1}</Text>
      <Text style={styles.faceDetail}>
        Confidence: {(face.confidence * 100).toFixed(1)}%
      </Text>
      <Text style={styles.faceDetail}>
        Position: ({Math.round(face.boundingBox.x)},{' '}
        {Math.round(face.boundingBox.y)})
      </Text>
      <Text style={styles.faceDetail}>
        Size: {Math.round(face.boundingBox.width)}×
        {Math.round(face.boundingBox.height)}
      </Text>
      <Text style={styles.faceDetail}>Landmarks: {face.landmarks.length}</Text>
      <Text style={styles.faceDetail}>
        Has Embedding: {face.embedding ? 'Yes' : 'No'}
      </Text>
    </View>
  );

  const renderStatusIndicator = () => {
    if (isLoading && !isInitialized) {
      return (
        <View style={styles.statusIndicator}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.statusText}>Initializing...</Text>
        </View>
      );
    }

    if (initError) {
      return (
        <View style={[styles.statusIndicator, styles.errorIndicator]}>
          <Text style={styles.errorStatusText}>❌ Initialization Failed</Text>
        </View>
      );
    }

    if (isInitialized) {
      return (
        <View style={[styles.statusIndicator, styles.successIndicator]}>
          <Text style={styles.successStatusText}>✅ Ready</Text>
        </View>
      );
    }

    return null;
  };

  if (isLoading && !isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing Face Detection...</Text>
        <Text style={styles.loadingSubtext}>This may take a few seconds</Text>
      </View>
    );
  }

  if (initError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Initialization Failed</Text>
        <Text style={styles.errorDetail}>{initError}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={initializeFaceDetection}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Face Detection & Comparison</Text>

      {/* Status Indicator */}
      {renderStatusIndicator()}

      {/* Image Selection Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Images</Text>

        <View style={styles.imageRow}>
          <View style={styles.imageContainer}>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={() => selectImage(1)}
            >
              {selectedImage1 ? (
                <Image
                  source={{ uri: selectedImage1 }}
                  style={styles.selectedImage}
                />
              ) : (
                <Text style={styles.imageButtonText}>
                  📷{'\n'}Select Image 1
                </Text>
              )}
            </TouchableOpacity>

            {selectedImage1 && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => detectFaces(selectedImage1)}
                disabled={isLoading}
              >
                <Text style={styles.actionButtonText}>Detect Faces</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.imageContainer}>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={() => selectImage(2)}
            >
              {selectedImage2 ? (
                <Image
                  source={{ uri: selectedImage2 }}
                  style={styles.selectedImage}
                />
              ) : (
                <Text style={styles.imageButtonText}>
                  📷{'\n'}Select Image 2
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Face Comparison Section */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[
            styles.compareButton,
            (!selectedImage1 || !selectedImage2 || isLoading) &&
              styles.disabledButton,
          ]}
          onPress={compareFaces}
          disabled={!selectedImage1 || !selectedImage2 || isLoading}
        >
          <Text style={styles.compareButtonText}>
            {isLoading ? 'Processing...' : '🔍 Compare Faces'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Detection Results */}
      {detectionResult && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Detection Results</Text>
          <View style={styles.resultSummary}>
            <Text style={styles.resultText}>
              Image Size: {detectionResult.imageWidth}×
              {detectionResult.imageHeight}
            </Text>
            <Text style={styles.resultText}>
              Faces Found: {detectionResult.faces.length}
            </Text>
          </View>

          {detectionResult.faces.map((face, index) =>
            renderFaceInfo(face, index)
          )}
        </View>
      )}

      {/* Comparison Results */}
      {comparisonResult && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Comparison Results</Text>
          <View
            style={[
              styles.comparisonResult,
              {
                backgroundColor: comparisonResult.isMatch
                  ? '#E8F5E8'
                  : '#FFF0F0',
              },
            ]}
          >
            <Text
              style={[
                styles.matchText,
                { color: comparisonResult.isMatch ? '#2E7D32' : '#C62828' },
              ]}
            >
              {comparisonResult.isMatch ? '✅ MATCH' : '❌ NO MATCH'}
            </Text>
            <Text style={styles.similarityText}>
              Similarity: {(comparisonResult.similarity * 100).toFixed(1)}%
            </Text>
            <Text style={styles.thresholdText}>
              Threshold: {(comparisonResult.threshold * 100).toFixed(0)}%
            </Text>
          </View>
        </View>
      )}

      {/* Loading Overlay */}
      {isLoading && isInitialized && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingModal}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        </View>
      )}

      {/* Module Info */}
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>Module Information</Text>
        <Text style={styles.infoText}>
          Version: {FaceDetectionModule.getVersion()}
        </Text>
        <Text style={styles.infoText}>Platform: {Platform.OS}</Text>
        <Text style={styles.infoText}>
          Supported: {FaceDetectionModule.isSupported() ? 'Yes' : 'No'}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1a1a1a',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  successIndicator: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  errorIndicator: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  statusText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#856404',
    fontWeight: '500',
  },
  successStatusText: {
    fontSize: 14,
    color: '#155724',
    fontWeight: '600',
  },
  errorStatusText: {
    fontSize: 14,
    color: '#721c24',
    fontWeight: '600',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  imageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  imageContainer: {
    flex: 1,
  },
  imageButton: {
    height: 140,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  imageButtonText: {
    color: '#6c757d',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  compareButton: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  compareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultSummary: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  resultText: {
    fontSize: 14,
    marginBottom: 4,
    color: '#495057',
    fontWeight: '500',
  },
  faceInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  faceTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  faceDetail: {
    fontSize: 14,
    marginBottom: 4,
    color: '#666',
  },
  comparisonResult: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
  },
  matchText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  similarityText: {
    fontSize: 18,
    marginBottom: 8,
    color: '#333',
    fontWeight: '600',
  },
  thresholdText: {
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingModal: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    minWidth: 150,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  loadingSubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#999',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDetail: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#e9ecef',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#495057',
  },
  infoText: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 4,
  },
});

export default FaceDetectionExample;
