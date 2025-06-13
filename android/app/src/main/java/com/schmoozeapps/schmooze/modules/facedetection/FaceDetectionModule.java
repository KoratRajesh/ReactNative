package com.schmoozeapps.schmooze.modules.facedetection;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Rect;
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

import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class FaceDetectionModule extends ReactContextBaseJavaModule {

    private static final String MODULE_NAME = "FaceDetectionModule";
    private static final String TAG = "FaceDetectionModule";

    private FaceDetector detector;
    private boolean isInitialized = false;
    private float detectionConfidence = 0.5f;
    private ExecutorService executorService;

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
                // Initialize ML Kit Face Detection
                FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                        .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                        .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                        .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL)
                        .setMinFaceSize(0.1f)
                        .enableTracking()
                        .build();

                detector = FaceDetection.getClient(options);
                isInitialized = true;
                promise.resolve(true);

            } catch (Exception e) {
                Log.e(TAG, "Failed to initialize ML Kit Face Detection", e);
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

                InputImage image = InputImage.fromBitmap(bitmap, 0);

                detector.process(image)
                        .addOnSuccessListener(new OnSuccessListener<List<Face>>() {
                            @Override
                            public void onSuccess(List<Face> faces) {
                                WritableArray facesArray = convertFacesToArray(faces);

                                WritableMap result = Arguments.createMap();
                                result.putArray("faces", facesArray);
                                result.putInt("imageWidth", bitmap.getWidth());
                                result.putInt("imageHeight", bitmap.getHeight());

                                promise.resolve(result);
                            }
                        })
                        .addOnFailureListener(new OnFailureListener() {
                            @Override
                            public void onFailure(@NonNull Exception e) {
                                Log.e(TAG, "Face detection failed", e);
                                promise.reject("DETECTION_ERROR", "Face detection failed: " + e.getMessage());
                            }
                        });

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
                double[] embedding1 = null;
                double[] embedding2 = null;

                // Convert ReadableArray to double array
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

                int x = (int) boundingBox.getDouble("x");
                int y = (int) boundingBox.getDouble("y");
                int width = (int) boundingBox.getDouble("width");
                int height = (int) boundingBox.getDouble("height");

                // Ensure coordinates are within bitmap bounds
                x = Math.max(0, Math.min(x, bitmap.getWidth() - 1));
                y = Math.max(0, Math.min(y, bitmap.getHeight() - 1));
                width = Math.min(width, bitmap.getWidth() - x);
                height = Math.min(height, bitmap.getHeight() - y);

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

                InputImage image = InputImage.fromBitmap(bitmap, 0);

                detector.process(image)
                        .addOnSuccessListener(new OnSuccessListener<List<Face>>() {
                            @Override
                            public void onSuccess(List<Face> faces) {
                                WritableArray facesWithEmbeddings = convertFacesToArrayWithEmbeddings(faces, bitmap);

                                WritableMap result = Arguments.createMap();
                                result.putArray("faces", facesWithEmbeddings);
                                result.putInt("imageWidth", bitmap.getWidth());
                                result.putInt("imageHeight", bitmap.getHeight());

                                promise.resolve(result);
                            }
                        })
                        .addOnFailureListener(new OnFailureListener() {
                            @Override
                            public void onFailure(@NonNull Exception e) {
                                Log.e(TAG, "Face detection and extraction failed", e);
                                promise.reject("DETECTION_ERROR",
                                        "Face detection and extraction failed: " + e.getMessage());
                            }
                        });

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
                if (detector != null) {
                    // ML Kit detector doesn't need explicit cleanup
                    detector = null;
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

    private WritableArray convertFacesToArray(List<Face> faces) {
        WritableArray facesArray = Arguments.createArray();

        for (Face face : faces) {
            WritableMap faceMap = Arguments.createMap();

            Rect boundingBox = face.getBoundingBox();
            WritableMap boundingBoxMap = Arguments.createMap();
            boundingBoxMap.putDouble("x", boundingBox.left);
            boundingBoxMap.putDouble("y", boundingBox.top);
            boundingBoxMap.putDouble("width", boundingBox.width());
            boundingBoxMap.putDouble("height", boundingBox.height());

            faceMap.putMap("boundingBox", boundingBoxMap);
            faceMap.putArray("landmarks", Arguments.createArray()); // Could be extended with landmarks
            faceMap.putDouble("confidence", 0.8); // ML Kit doesn't provide confidence directly

            facesArray.pushMap(faceMap);
        }

        return facesArray;
    }

    private WritableArray convertFacesToArrayWithEmbeddings(List<Face> faces, Bitmap bitmap) {
        WritableArray facesArray = Arguments.createArray();

        for (Face face : faces) {
            WritableMap faceMap = Arguments.createMap();

            Rect boundingBox = face.getBoundingBox();
            WritableMap boundingBoxMap = Arguments.createMap();
            boundingBoxMap.putDouble("x", boundingBox.left);
            boundingBoxMap.putDouble("y", boundingBox.top);
            boundingBoxMap.putDouble("width", boundingBox.width());
            boundingBoxMap.putDouble("height", boundingBox.height());

            faceMap.putMap("boundingBox", boundingBoxMap);
            faceMap.putArray("landmarks", Arguments.createArray());
            faceMap.putDouble("confidence", 0.8);

            // Extract face region and generate embedding
            try {
                int x = Math.max(0, boundingBox.left);
                int y = Math.max(0, boundingBox.top);
                int width = Math.min(boundingBox.width(), bitmap.getWidth() - x);
                int height = Math.min(boundingBox.height(), bitmap.getHeight() - y);

                if (width > 0 && height > 0) {
                    Bitmap faceBitmap = Bitmap.createBitmap(bitmap, x, y, width, height);
                    WritableArray embedding = extractFaceEmbeddingFromBitmap(faceBitmap);
                    if (embedding != null) {
                        faceMap.putArray("embedding", embedding);
                    }
                }
            } catch (Exception e) {
                Log.w(TAG, "Failed to extract embedding for face", e);
            }

            facesArray.pushMap(faceMap);
        }

        return facesArray;
    }

    private WritableArray extractFaceEmbeddingFromBitmap(Bitmap bitmap) {
        try {
            // Generate a mock 128-dimensional embedding
            // In a real implementation, this would use a proper face recognition model
            WritableArray embedding = Arguments.createArray();

            // Generate deterministic values based on bitmap characteristics
            for (int i = 0; i < 128; i++) {
                // Use bitmap properties to generate consistent embeddings
                double value = Math.sin(i * 0.1 + bitmap.getWidth() * 0.001 + bitmap.getHeight() * 0.001);
                embedding.pushDouble(value);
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