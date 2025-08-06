package schmooze.modules.aiphotopicker;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.graphics.RectF;
import android.os.Build;

import org.tensorflow.lite.Interpreter;
import org.tensorflow.lite.gpu.GpuDelegate;
import org.tensorflow.lite.Delegate;
import java.io.FileInputStream;
import java.io.IOException;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Date;
import java.util.List;
import java.util.Queue;
import java.util.ArrayList;
import java.util.stream.Collectors;
import java.util.Collections;
import java.util.Comparator;

class EmbeddingData {
    public long id;
    public String name;
    public String galleryImagePath;
    public float[] embeddings;
    public Date createdAt;
    public long timeTakenToProcessEachImage;
    public long photoTimestamp;

    public EmbeddingData(long id, String name, String galleryImagePath, float[] embeddings,
            Date createdAt, long timeTakenToProcessEachImage, long photoTimestamp) {
        this.id = id;
        this.name = name;
        this.galleryImagePath = galleryImagePath;
        this.embeddings = embeddings.clone();
        this.createdAt = createdAt;
        this.timeTakenToProcessEachImage = timeTakenToProcessEachImage;
        this.photoTimestamp = photoTimestamp;
    }
}

class EmbeddingWithScore {
    private final EmbeddingData data;
    private final double score;

    public EmbeddingWithScore(EmbeddingData data, double score) {
        this.data = data;
        this.score = score;
    }

    public EmbeddingData get() {
        return data;
    }

    public double getScore() {
        return score;
    }
}

public class MobileFaceNet {
    private static final String MODEL_FILE = "facenet_512.tflite";

    public static final int INPUT_IMAGE_SIZE = 160;
    private long lastProcessedId = -1;
    private long nextId = 1;
    private final Interpreter interpreter;
    private final List<EmbeddingData> embeddingsList;

    public MobileFaceNet(AssetManager assetManager) throws IOException {
        GpuDelegate gpuDelegate = new GpuDelegate();
        Interpreter.Options options = new Interpreter.Options();
        options.setNumThreads(4);
        options.setUseNNAPI(true);
        options.addDelegate(gpuDelegate);
        interpreter = new Interpreter(loadModelFile(assetManager, MODEL_FILE), options);

        // Initialize in-memory storage
        embeddingsList = Collections.synchronizedList(new ArrayList<>());
        System.out.println(">>MobileFaceNet constructor - In-memory storage initialized successfully");
        System.out.println(">>MobileFaceNet constructor completed with in-memory storage");
    }

    public static MappedByteBuffer loadModelFile(AssetManager assetManager, String modelPath) throws IOException {
        AssetFileDescriptor fileDescriptor = assetManager.openFd(modelPath);
        FileInputStream inputStream = new FileInputStream(fileDescriptor.getFileDescriptor());
        FileChannel fileChannel = inputStream.getChannel();
        long startOffset = fileDescriptor.getStartOffset();
        long declaredLength = fileDescriptor.getDeclaredLength();
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength);
    }

    private double calculateDotProductDistance(float[] embedding1, float[] embedding2) {
        if (embedding1 == null || embedding2 == null || embedding1.length != embedding2.length) {
            return Double.MAX_VALUE; // Return maximum distance for invalid inputs
        }

        double dotProduct = 0.0;
        for (int i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
        }
        return 1.0 - dotProduct;
    }

    public void storeEmbedding(String name, String galleryImagePath, float[] embedding,
            long timeTakenToProcessEachImage, long photoTimestamp) {
        if (embeddingsList == null) {
            System.err.println(
                    ">>storeEmbedding - embeddingsList is null, cannot store embedding for: " + galleryImagePath);
            return;
        }

        synchronized (embeddingsList) {
            for (EmbeddingData existing : embeddingsList) {
                if (existing.galleryImagePath.equals(galleryImagePath)) {
                    System.out.println(">>storeEmbedding - Duplicate path found, skipping: " + galleryImagePath);
                    return;
                }
            }

            EmbeddingData embeddingData = new EmbeddingData(
                    nextId++,
                    name,
                    galleryImagePath,
                    embedding,
                    new Date(),
                    timeTakenToProcessEachImage,
                    photoTimestamp);

            try {
                embeddingsList.add(embeddingData);

                System.out.println(">>storeEmbedding - Successfully stored embedding for: " + galleryImagePath +
                        " with ID: " + embeddingData.id);
            } catch (Exception e) {
                System.err.println(">>storeEmbedding - Error storing embedding for: " + galleryImagePath);
                System.err.println(">>storeEmbedding - Exception: " + e.getMessage());
                e.printStackTrace();
            }
        }
    }

    public List<EmbeddingWithScore> getStoredEmbeddings(float[] embedding, double THRESHOLD) {
        if (embeddingsList == null) {
            System.err.println(">>getStoredEmbeddings - embeddingsList is null, cannot retrieve embeddings");
            return new ArrayList<>();
        }

        List<EmbeddingWithScore> scoredResults = new ArrayList<>();

        synchronized (embeddingsList) {
            for (EmbeddingData data : embeddingsList) {
                double distance = calculateDotProductDistance(embedding, data.embeddings);
                if (distance <= THRESHOLD) {
                    scoredResults.add(new EmbeddingWithScore(data, distance));
                }
            }
        }

        // Sort by photoTimestamp descending (newest first)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            scoredResults = scoredResults.stream()
                    .sorted((a, b) -> Long.compare(b.get().photoTimestamp, a.get().photoTimestamp))
                    .toList();
        } else {
            scoredResults = scoredResults.stream()
                    .sorted((a, b) -> Long.compare(b.get().photoTimestamp, a.get().photoTimestamp))
                    .collect(Collectors.toList());
        }

        System.out.println(
                ">>getStoredEmbeddings - Found " + scoredResults.size() + " matches with threshold " + THRESHOLD);
        return scoredResults;
    }

    public List<EmbeddingWithScore> getNewlyStoredEmbeddings(float[] embedding, double THRESHOLD) {
        if (embeddingsList == null) {
            System.err.println(">>getNewlyStoredEmbeddings - embeddingsList is null, cannot retrieve embeddings");
            return new ArrayList<>();
        }

        // Always process only embeddings with ID > lastProcessedId
        // When lastProcessedId == -1, this means process all embeddings (id > -1)

        List<EmbeddingWithScore> newResults = new ArrayList<>();

        synchronized (embeddingsList) {
            for (EmbeddingData data : embeddingsList) {
                if (data.id > lastProcessedId) {
                    double distance = calculateDotProductDistance(embedding, data.embeddings);
                    if (distance <= THRESHOLD) {
                        newResults.add(new EmbeddingWithScore(data, distance));
                    }
                }
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            newResults = newResults.stream()
                    .sorted((a, b) -> Long.compare(b.get().photoTimestamp, a.get().photoTimestamp))
                    .toList();
        } else {
            newResults = newResults.stream()
                    .sorted((a, b) -> Long.compare(b.get().photoTimestamp, a.get().photoTimestamp))
                    .collect(Collectors.toList());
        }

        // Update lastProcessedId to track progress
        if (!embeddingsList.isEmpty()) {
            long maxIdInStorage = embeddingsList.stream()
                    .mapToLong(data -> data.id)
                    .max()
                    .orElse(lastProcessedId);
            lastProcessedId = maxIdInStorage;
        }

        System.out.println(">>getNewlyStoredEmbeddings - Found " + newResults.size() +
                " new matches, updated lastProcessedId to: " + lastProcessedId);

        return newResults;
    }

    public void resetProcessingTracking() {
        System.out.println(">>resetProcessingTracking - Resetting lastProcessedId");
        lastProcessedId = -1;
    }

    public void removeEmbeddings() {
        if (embeddingsList != null) {
            System.out.println(">>removeEmbeddings - removing all embeddings");
            synchronized (embeddingsList) {
                embeddingsList.clear();
                nextId = 1;
            }
            resetProcessingTracking();
        } else {
            System.err.println(">>removeEmbeddings - embeddingsList is null, cannot remove embeddings");
        }
    }

    /**
     * Get all stored embedding data
     */
    public List<EmbeddingData> getAllEmbeddings() {
        if (embeddingsList == null) {
            System.err.println(">>getAllEmbeddings - embeddingsList is null");
            return new ArrayList<>();
        }

        synchronized (embeddingsList) {
            return new ArrayList<>(embeddingsList);
        }
    }

    public float[] getEmbeddings(Bitmap bitmap) {
        Bitmap scaledBitmap = Bitmap.createScaledBitmap(bitmap, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);

        float[][][][] dataset = new float[1][INPUT_IMAGE_SIZE][INPUT_IMAGE_SIZE][3];
        dataset[0] = normalizeImage(scaledBitmap);

        float[][] embedding = new float[1][512];
        interpreter.run(dataset, embedding);

        l2Normalize(embedding, 1e-10);

        return embedding[0];
    }

    public static void l2Normalize(float[][] embeddings, double epsilon) {
        for (int i = 0; i < embeddings.length; i++) {
            double squareSum = 0;
            for (int j = 0; j < embeddings[i].length; j++) {
                squareSum += embeddings[i][j] * embeddings[i][j];
            }
            double norm = Math.sqrt(Math.max(squareSum, epsilon));
            for (int j = 0; j < embeddings[i].length; j++) {
                embeddings[i][j] = (float) (embeddings[i][j] / norm);
            }
        }
    }

    public static float[][][] normalizeImage(Bitmap bitmap) {
        int h = bitmap.getHeight();
        int w = bitmap.getWidth();
        float[][][] floatValues = new float[h][w][3];

        // FaceNet-512 normalization parameters
        float imageMean = 127.5f;
        float imageStd = 128.0f;

        int[] pixels = new int[h * w];
        bitmap.getPixels(pixels, 0, bitmap.getWidth(), 0, 0, w, h);

        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                final int val = pixels[i * w + j];
                float r = (((val >> 16) & 0xFF) - imageMean) / imageStd;
                float g = (((val >> 8) & 0xFF) - imageMean) / imageStd;
                float b = ((val & 0xFF) - imageMean) / imageStd;
                floatValues[i][j] = new float[] { r, g, b };
            }
        }
        return floatValues;
    }

    // Cleanup method
    public void close() {
        if (interpreter != null) {
            interpreter.close();
        }
    }
}