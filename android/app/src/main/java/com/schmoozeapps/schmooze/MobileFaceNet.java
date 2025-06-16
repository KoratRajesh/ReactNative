package com.schmoozeapps.schmooze;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;

import com.google.mediapipe.framework.image.BitmapImageBuilder;
import com.google.mediapipe.framework.image.MPImage;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.vision.core.RunningMode;
import com.google.mediapipe.tasks.vision.facedetector.FaceDetector;
import com.google.mediapipe.tasks.vision.facedetector.FaceDetectorResult;
import com.google.mediapipe.tasks.vision.imageembedder.ImageEmbedder;
import com.google.mediapipe.tasks.vision.imageembedder.ImageEmbedderResult;
import com.google.mediapipe.tasks.components.containers.Detection;

import java.io.IOException;
import java.util.List;

/**
 * Enhanced face comparison using MediaPipe Face Detector and Image Embedder
 */
public class MobileFaceNet {
    // MediaPipe models - using the correct model names
    private static final String FACE_DETECTOR_MODEL = "blaze_face_short_range.tflite";
    private static final String IMAGE_EMBEDDER_MODEL = "mobilenet_v3_small.tflite";

    // Confidence thresholds
    public static final float HIGH_CONFIDENCE_THRESHOLD = 0.85f;
    public static final float MEDIUM_CONFIDENCE_THRESHOLD = 0.75f;
    public static final float LOW_CONFIDENCE_THRESHOLD = 0.65f;

    // MediaPipe components
    private FaceDetector faceDetector;
    private ImageEmbedder imageEmbedder;
    private Context context;

    public MobileFaceNet(Context context) throws IOException {
        this.context = context;
        initializeMediaPipe();
    }

    /**
     * Initialize MediaPipe Face Detector and Image Embedder
     */
    private void initializeMediaPipe() throws IOException {
        try {
            // Initialize Face Detector
            BaseOptions faceDetectorBaseOptions = BaseOptions.builder()
                    .setModelAssetPath(FACE_DETECTOR_MODEL)
                    .build();
            
            FaceDetector.FaceDetectorOptions faceDetectorOptions = 
                FaceDetector.FaceDetectorOptions.builder()
                    .setBaseOptions(faceDetectorBaseOptions)
                    .setRunningMode(RunningMode.IMAGE)
                    .setMinDetectionConfidence(0.5f)
                    .setMinSuppressionThreshold(0.3f)
                    .build();
            
            faceDetector = FaceDetector.createFromOptions(context, faceDetectorOptions);

            // Initialize Image Embedder
            BaseOptions imageEmbedderBaseOptions = BaseOptions.builder()
                    .setModelAssetPath(IMAGE_EMBEDDER_MODEL)
                    .build();
            
            ImageEmbedder.ImageEmbedderOptions imageEmbedderOptions = 
                ImageEmbedder.ImageEmbedderOptions.builder()
                    .setBaseOptions(imageEmbedderBaseOptions)
                    .setRunningMode(RunningMode.IMAGE)
                    .setL2Normalize(true)
                    .setQuantize(false)
                    .build();
            
            imageEmbedder = ImageEmbedder.createFromOptions(context, imageEmbedderOptions);
            
        } catch (Exception e) {
            throw new IOException("Failed to initialize MediaPipe components: " + e.getMessage(), e);
        }
    }

    /**
     * Enhanced comparison using MediaPipe Face Detection and Image Embedding
     */
    public float compare(Bitmap bitmap1, Bitmap bitmap2) {
        try {
            // Detect and crop faces from both images
            Bitmap face1 = detectAndCropFace(bitmap1);
            Bitmap face2 = detectAndCropFace(bitmap2);
            
            if (face1 == null || face2 == null) {
                return 0.0f; // No face detected in one or both images
            }

            // Enhance the cropped faces
            Bitmap enhanced1 = enhanceImage(face1);
            Bitmap enhanced2 = enhanceImage(face2);

            // Get embeddings using MediaPipe Image Embedder
            float[] embedding1 = getImageEmbedding(enhanced1);
            float[] embedding2 = getImageEmbedding(enhanced2);

            if (embedding1 == null || embedding2 == null) {
                return 0.0f; // Failed to get embeddings
            }

            // Calculate cosine similarity manually to avoid MediaPipe type issues
            double cosineSimilarity = calculateCosineSimilarity(embedding1, embedding2);

            // Convert to float and ensure positive value (cosine similarity ranges from -1 to 1)
            // For face comparison, we want values between 0 and 1, so we normalize
            float similarity = (float) Math.max(0.0, (cosineSimilarity + 1.0) / 2.0);
            System.out.println(">>similarity--"+similarity);
            return similarity;

        } catch (Exception e) {
            e.printStackTrace();
            return 0.0f;
        }
    }

    /**
     * Calculate cosine similarity between two float arrays manually
     */
    private double calculateCosineSimilarity(float[] embedding1, float[] embedding2) {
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

    /**
     * Detect face in image and return cropped face bitmap
     */
    private Bitmap detectAndCropFace(Bitmap bitmap) {
        try {
            // Convert bitmap to MPImage
            MPImage mpImage = new BitmapImageBuilder(bitmap).build();
            
            // Detect faces
            FaceDetectorResult result = faceDetector.detect(mpImage);
            List<Detection> detections = result.detections();
            
            if (detections.size() != 1) {
                return null; // No face detected
            }
            
            // Get the first (and hopefully only) face
            Detection detection = detections.get(0);
            
            // Get bounding box
            RectF boundingBox = detection.boundingBox();
            
            // Validate and crop the face
            if (validateBoundingBox(bitmap, boundingBox)) {
                int left = Math.max(0, (int) boundingBox.left);
                int top = Math.max(0, (int) boundingBox.top);
                int width = Math.min((int) boundingBox.width(), bitmap.getWidth() - left);
                int height = Math.min((int) boundingBox.height(), bitmap.getHeight() - top);
                
                return Bitmap.createBitmap(bitmap, left, top, width, height);
            }
            
            return null;
            
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Get image embedding using MediaPipe Image Embedder
     */
    private float[] getImageEmbedding(Bitmap bitmap) {
        try {
            // Convert bitmap to MPImage
            MPImage mpImage = new BitmapImageBuilder(bitmap).build();
            
            // Get embedding
            ImageEmbedderResult result = imageEmbedder.embed(mpImage);
            
            if (result.embeddingResult().embeddings().isEmpty()) {
                return null;
            }
            
            // Get the first embedding and convert to float array
            return result.embeddingResult().embeddings().get(0).floatEmbedding();
            
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Validate bounding box to ensure it's within image bounds
     */
    private boolean validateBoundingBox(Bitmap bitmap, RectF boundingBox) {
        return boundingBox.left >= 0 && 
               boundingBox.top >= 0 && 
               boundingBox.right <= bitmap.getWidth() && 
               boundingBox.bottom <= bitmap.getHeight() &&
               boundingBox.width() > 0 && 
               boundingBox.height() > 0;
    }

    /**
     * Enhanced image preprocessing
     */
    private Bitmap enhanceImage(Bitmap original) {
        // Create a mutable copy
        Bitmap enhanced = original.copy(Bitmap.Config.ARGB_8888, true);
        Canvas canvas = new Canvas(enhanced);
        Paint paint = new Paint();

        // Apply histogram equalization effect through color matrix
        ColorMatrix colorMatrix = new ColorMatrix();
        // Increase contrast slightly
        colorMatrix.setSaturation(1.1f);

        // Brightness and contrast adjustment
        float brightness = 10f; // Slight brightness increase
        float contrast = 1.1f;   // Slight contrast increase

        colorMatrix.set(new float[]{
                contrast, 0, 0, 0, brightness,
                0, contrast, 0, 0, brightness,
                0, 0, contrast, 0, brightness,
                0, 0, 0, 1, 0
        });

        paint.setColorFilter(new ColorMatrixColorFilter(colorMatrix));
        canvas.drawBitmap(original, 0, 0, paint);

        return enhanced;
    }

    // Result classes
    public static class ComparisonResult {
        public final float combinedScore;
        public final float cosineSimilarity;
        public final float euclideanDistance;
        public final ConfidenceLevel confidence;

        public ComparisonResult(float combinedScore, float cosineSimilarity,
                                float euclideanDistance, ConfidenceLevel confidence) {
            this.combinedScore = combinedScore;
            this.cosineSimilarity = cosineSimilarity;
            this.euclideanDistance = euclideanDistance;
            this.confidence = confidence;
        }

        public boolean isSamePerson() {
            return combinedScore >= LOW_CONFIDENCE_THRESHOLD;
        }

        public boolean isHighConfidenceMatch() {
            return confidence == ConfidenceLevel.HIGH;
        }

        @Override
        public String toString() {
            return String.format("Score: %.3f, Cosine: %.3f, Euclidean: %.3f, Confidence: %s",
                    combinedScore, cosineSimilarity, euclideanDistance, confidence);
        }
    }

    public enum ConfidenceLevel {
        HIGH("High Confidence"),
        MEDIUM("Medium Confidence"),
        LOW("Low Confidence"),
        VERY_LOW("Very Low Confidence");

        private final String description;

        ConfidenceLevel(String description) {
            this.description = description;
        }

        @Override
        public String toString() {
            return description;
        }
    }

    // Cleanup method
    public void close() {
        if (faceDetector != null) {
            faceDetector.close();
        }
        if (imageEmbedder != null) {
            imageEmbedder.close();
        }
    }
}