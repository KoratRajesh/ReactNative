package com.facedetection;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.RectF;
import android.net.Uri;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;

import com.google.mediapipe.components.FrameProcessor;
import com.google.mediapipe.components.PermissionHelper;
import com.google.mediapipe.framework.AndroidAssetUtil;
import com.google.mediapipe.framework.AndroidPacketCreator;
import com.google.mediapipe.framework.Packet;
import com.google.mediapipe.framework.PacketGetter;
import com.google.mediapipe.glutil.EglManager;

import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class FaceDetectionModule extends ReactContextBaseJavaModule {

    private static final String MODULE_NAME = "FaceDetection";
    private static final String TAG = "FaceDetectionModule";
    private static final String BINARY_GRAPH_NAME = "face_detection_mobile_gpu.binaryproto";
    private static final String INPUT_VIDEO_STREAM_NAME = "input_video";
    private static final String OUTPUT_VIDEO_STREAM_NAME = "output_video";
    private static final String OUTPUT_LANDMARKS_STREAM_NAME = "face_landmarks";
    private static final String OUTPUT_DETECTIONS_STREAM_NAME = "face_detections";

    static {
        System.loadLibrary("mediapipe_jni");
        System.loadLibrary("opencv_java3");
    }

    private FrameProcessor processor;
    private EglManager eglManager;
    private boolean isInitialized = false;
    private float detectionConfidence = 0.5f;
    private ExecutorService executorService;
    private AndroidPacketCreator packetCreator;

    public FaceDetectionModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.executorService = Executors.newFixedThreadPool(4);
    }

    @Override
    @NonNull
    public String getName() {
        return MODULE_NAME;
    }

    @ReactMethod
    public void initialize(Promise promise) {
        executorService.execute(() -> {
            try {
                AndroidAssetUtil.initializeNativeAssetManager(getReactApplicationContext());
                
                eglManager = new EglManager(null);
                processor = new FrameProcessor(
                    getReactApplicationContext(),
                    eglManager.getNativeContext(),
                    BINARY_GRAPH_NAME,
                    INPUT_VIDEO_STREAM_NAME,
                    OUTPUT_VIDEO_STREAM_NAME
                );

                // Add output streams
                processor.getVideoSurfaceOutput().setFlipY(true);
                
                // Setup packet creator
                packetCreator = new AndroidPacketCreator(eglManager.getNativeContext());
                
                isInitialized = true;
                promise.resolve(true);
                
            } catch (Exception e) {
                Log.e(TAG, "Failed to initialize MediaPipe", e);
                promise.reject("INIT_ERROR", "Failed to initialize: " + e.getMessage());
            }
        });
    }

    @ReactMethod
    public void detectFaces(String imagePath, Promise promise) {
        if (!isInitialized) {
            promise.reject("NOT_INITIALIZED", "Face detection module not initialized");
            return;
        }

        executorService.execute(() -> {
            try {
                Bitmap bitmap = loadBitmapFromPath(imagePath);
                if (bitmap == null) {
                    promise.reject("IMAGE_ERROR", "Failed to load image");
                    return;
                }

                // Convert bitmap to MediaPipe packet
                Packet imagePacket = packetCreator.createRgbaImageFrame(bitmap);
                
                // Process with MediaPipe
                Map<String, Packet> inputPackets = new HashMap<>();
                inputPackets.put(INPUT_VIDEO_STREAM_NAME, imagePacket);
                
                Map<String, Packet> outputPackets = processor.process(inputPackets);
                
                // Extract face detections
                WritableArray faces = extractFaceDetections(outputPackets);
                
                WritableMap result = Arguments.createMap();
                result.putArray("faces", faces);
                result.putInt("imageWidth", bitmap.getWidth());
                result.putInt("imageHeight", bitmap.getHeight());
                
                promise.resolve(result);
                
            } catch (Exception e) {
                Log.e(TAG, "Face detection failed", e);
                promise.reject("DETECTION_ERROR", "Face detection failed: " + e.getMessage());
            }
        });
    }

    @ReactMethod
    public void compareFaces(ReadableArray face1, ReadableArray face2, double threshold, Promise promise) {
        executorService.execute(() -> {
            try {
                // Handle different input types
                double[] embedding1 = null;
                double[] embedding2 = null;

                // For simplicity, assuming face inputs are embeddings
                // In a real implementation, you'd handle image paths as well
                if (face1 != null) {
                    embedding1 = new double[face1.size()];
                    for (int i = 0; i < face1.size(); i++) {
                        embedding1[i] = face1.getDouble(i);
                    }
                }

                if (face2 != null) {
                    embedding2 = new double[face2.size()];
                    for (int i = 0; i < face2.size(); i++) {
                        embedding2[i] = face2.getDouble(i);
                    }
                }

                if (embedding1 == null || embedding2 == null) {
                    promise.reject("EMBEDDING_ERROR", "Failed to extract face embeddings");
                    return;
                }

                // Calculate cosine similarity
                double similarity = cosineSimilarity(embedding1, embedding2);
                boolean isMatch = similarity >= threshold;

                WritableMap result = Arguments.createMap();
                result.putDouble("similarity", similarity);
                result.putBoolean("isMatch", isMatch);
                result.putDouble("threshold", threshold);

                promise.resolve(result);

            } catch (Exception e) {
                Log.e(TAG, "Face comparison failed", e);
                promise.reject("COMPARISON_ERROR", "Face comparison failed: " + e.getMessage());
            }
        });
    }

    @ReactMethod
    public void extractFaceEmbedding(String imagePath, ReadableMap boundingBox, Promise promise) {
        executorService.execute(() -> {
            try {
                Bitmap bitmap = loadBitmapFromPath(imagePath);
                if (bitmap == null) {
                    promise.reject("IMAGE_ERROR", "Failed to load image");
                    return;
                }

                // Crop face region
                int x = (int) boundingBox.getDouble("x");
                int y = (int) boundingBox.getDouble("y");
                int width = (int) boundingBox.getDouble("width");
                int height = (int) boundingBox.getDouble("height");

                Bitmap faceBitmap = Bitmap.createBitmap(bitmap, x, y, width, height);
                WritableArray embedding = extractFaceEmbeddingFromBitmap(faceBitmap);

                if (embedding == null) {
                    promise.reject("EMBEDDING_ERROR", "Failed to extract face embedding");
                    return;
                }

                promise.resolve(embedding);

            } catch (Exception e) {
                Log.e(TAG, "Face embedding extraction failed", e);
                promise.reject("EXTRACTION_ERROR", "Face embedding extraction failed: " + e.getMessage());
            }
        });
    }

    @ReactMethod
    public void detectAndExtractFaces(String imagePath, Promise promise) {
        executorService.execute(() -> {
            try {
                Bitmap bitmap = loadBitmapFromPath(imagePath);
                if (bitmap == null) {
                    promise.reject("IMAGE_ERROR", "Failed to load image");
                    return;
                }

                // Convert bitmap to MediaPipe packet
                Packet imagePacket = packetCreator.createRgbaImageFrame(bitmap);
                
                // Process with MediaPipe
                Map<String, Packet> inputPackets = new HashMap<>();
                inputPackets.put(INPUT_VIDEO_STREAM_NAME, imagePacket);
                
                Map<String, Packet> outputPackets = processor.process(inputPackets);
                
                // Extract face detections with embeddings
                WritableArray facesWithEmbeddings = extractFaceDetectionsWithEmbeddings(outputPackets, bitmap);
                
                WritableMap result = Arguments.createMap();
                result.putArray("faces", facesWithEmbeddings);
                result.putInt("imageWidth", bitmap.getWidth());
                result.putInt("imageHeight", bitmap.getHeight());
                
                promise.resolve(result);

            } catch (Exception e) {
                Log.e(TAG, "Face detection and extraction failed", e);
                promise.reject("DETECTION_ERROR", "Face detection and extraction failed: " + e.getMessage());
            }
        });
    }

    @ReactMethod
    public void setDetectionConfidence(double confidence, Promise promise) {
        if (confidence < 0.0 || confidence > 1.0) {
            promise.reject("INVALID_CONFIDENCE", "Confidence must be between 0.0 and 1.0");
            return;
        }

        this.detectionConfidence = (float) confidence;
        promise.resolve(null);
    }

    @ReactMethod
    public void cleanup(Promise promise) {
        executorService.execute(() -> {
            try {
                if (processor != null) {
                    processor.close();
                    processor = null;
                }
                if (eglManager != null) {
                    eglManager.release();
                    eglManager = null;
                }
                isInitialized = false;
                promise.resolve(null);
            } catch (Exception e) {
                Log.e(TAG, "Cleanup failed", e);
                promise.reject("CLEANUP_ERROR", "Cleanup failed: " + e.getMessage());
            }
        });
    }

    // Helper Methods
    private Bitmap loadBitmapFromPath(String imagePath) {
        try {
            if (imagePath.startsWith("file://")) {
                imagePath = imagePath.substring(7);
            }
            
            File file = new File(imagePath);
            if (!file.exists()) {
                return null;
            }
            
            return BitmapFactory.decodeFile(imagePath);
        } catch (Exception e) {
            Log.e(TAG, "Failed to load bitmap", e);
            return null;
        }
    }

    private WritableArray extractFaceDetections(Map<String, Packet> outputPackets) {
        WritableArray faces = Arguments.createArray();
        
        try {
            // This would extract actual MediaPipe face detections
            // For now, returning mock data
            WritableMap face = Arguments.createMap();
            
            WritableMap boundingBox = Arguments.createMap();
            boundingBox.putDouble("x", 100);
            boundingBox.putDouble("y", 100);
            boundingBox.putDouble("width", 200);
            boundingBox.putDouble("height", 200);
            
            face.putMap("boundingBox", boundingBox);
            face.putArray("landmarks", Arguments.createArray());
            face.putDouble("confidence", 0.8);
            
            faces.pushMap(face);
            
        } catch (Exception e) {
            Log.e(TAG, "Failed to extract face detections", e);
        }
        
        return faces;
    }

    private WritableArray extractFaceDetectionsWithEmbeddings(Map<String, Packet> outputPackets, Bitmap bitmap) {
        WritableArray faces = extractFaceDetections(outputPackets);
        
        // Add embeddings to each face
        for (int i = 0; i < faces.size(); i++) {
            WritableMap face = faces.getMap(i);
            ReadableMap boundingBox = face.getMap("boundingBox");
            
            if (boundingBox != null) {
                int x = (int) boundingBox.getDouble("x");
                int y = (int) boundingBox.getDouble("y");
                int width = (int) boundingBox.getDouble("width");
                int height = (int) boundingBox.getDouble("height");
                
                try {
                    Bitmap faceBitmap = Bitmap.createBitmap(bitmap, x, y, width, height);
                    WritableArray embedding = extractFaceEmbeddingFromBitmap(faceBitmap);
                    if (embedding != null) {
                        face.putArray("embedding", embedding);
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Failed to extract embedding for face " + i, e);
                }
            }
        }
        
        return faces;
    }

    private WritableArray extractFaceEmbeddingFromBitmap(Bitmap bitmap) {
        try {
            // This would use MediaPipe's face recognition model
            // For now, returning mock embedding
            WritableArray embedding = Arguments.createArray();
            for (int i = 0; i < 128; i++) {
                embedding.pushDouble(Math.random());
            }
            return embedding;
        } catch (Exception e) {
            Log.e(TAG, "Failed to extract face embedding", e);
            return null;
        }
    }

    private double cosineSimilarity(double[] embedding1, double[] embedding2) {
        if (embedding1.length != embedding2.length) {
            return 0.0;
        }

        double dotProduct = 0.0;
        double norm1 = 0.0;
        double norm2 = 0.0;

        for (int i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
            norm1 += embedding1[i] * embedding1[i];
            norm2 += embedding2[i] * embedding2[i];
        }

        if (norm1 == 0.0 || norm2 == 0.0) {
            return 0.0;
        }

        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }

    @Override
    public void onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy();
        if (executorService != null && !executorService.isShutdown()) {
            executorService.shutdown();
        }
    }
} 