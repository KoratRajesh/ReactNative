package schmooze.modules.aiphotopicker;

import android.graphics.Bitmap;
import android.graphics.PointF;
import android.graphics.Rect;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceLandmark;

import java.util.List;

/**
 * PhotoRankingCalculator - Calculates a ranking score for photos in a dating
 * app context
 * 
 * Factors considered:
 * - Face size and position (larger, centered faces score better, but very close
 * selfies score worse)
 * - Face angle/pose (frontal faces score better)
 * - Eye visibility (both eyes visible is ideal)
 * - Smile detection (smiling faces score better)
 * - Face symmetry
 * - Image quality (resolution, clarity)
 * - Multiple faces (penalty for multiple faces)
 */
public class PhotoRankingCalculator {

    // Weight factors for different ranking criteria
    private static final float WEIGHT_FACE_SIZE = 0.25f;
    private static final float WEIGHT_FACE_POSITION = 0.15f;
    private static final float WEIGHT_FACE_ANGLE = 0.20f;
    private static final float WEIGHT_EYE_VISIBILITY = 0.15f;
    private static final float WEIGHT_SMILE = 0.10f;
    private static final float WEIGHT_SYMMETRY = 0.10f;
    private static final float WEIGHT_MULTIPLE_FACES = -0.05f; // Penalty

    // Ideal face size as percentage of image (30-50% is ideal)
    private static final float IDEAL_FACE_SIZE_MIN = 0.20f;
    private static final float IDEAL_FACE_SIZE_MAX = 0.50f;
    private static final float IDEAL_FACE_SIZE_OPTIMAL = 0.35f;
    // Very close selfie threshold - faces larger than this get heavy penalty
    private static final float VERY_CLOSE_SELFIE_THRESHOLD = 0.60f;

    /**
     * Calculate ranking score for a photo based on face landmarks and image
     * properties
     * 
     * @param bitmap       The full image bitmap
     * @param faces        List of detected faces
     * @param selectedFace The primary face to rank (usually the largest)
     * @return Ranking score from 0.0 to 10.0 (higher is better)
     */
    public static float calculateRankingScore(Bitmap bitmap, List<Face> faces, Face selectedFace) {
        if (bitmap == null || selectedFace == null) {
            return 0.0f;
        }

        float totalScore = 0.0f;

        // 1. Face Size Score (0-1)
        float faceSizeScore = calculateFaceSizeScore(bitmap, selectedFace);
        totalScore += faceSizeScore * WEIGHT_FACE_SIZE;

        // 2. Face Position Score (0-1) - centered faces score better
        float facePositionScore = calculateFacePositionScore(bitmap, selectedFace);
        totalScore += facePositionScore * WEIGHT_FACE_POSITION;

        // 3. Face Angle Score (0-1) - frontal faces score better
        float faceAngleScore = calculateFaceAngleScore(selectedFace);
        totalScore += faceAngleScore * WEIGHT_FACE_ANGLE;

        // 4. Eye Visibility Score (0-1) - both eyes visible is ideal
        float eyeVisibilityScore = calculateEyeVisibilityScore(selectedFace);
        totalScore += eyeVisibilityScore * WEIGHT_EYE_VISIBILITY;

        // 5. Smile Score (0-1) - smiling faces score better
        float smileScore = calculateSmileScore(selectedFace);
        totalScore += smileScore * WEIGHT_SMILE;

        // 6. Face Symmetry Score (0-1) - symmetric faces score better
        float symmetryScore = calculateSymmetryScore(selectedFace);
        totalScore += symmetryScore * WEIGHT_SYMMETRY;

        // 7. Multiple Faces Penalty
        float multipleFacesPenalty = calculateMultipleFacesPenalty(faces);
        totalScore += multipleFacesPenalty * WEIGHT_MULTIPLE_FACES;

        // Normalize to 0-10 range
        float normalizedScore = Math.max(0.0f, Math.min(10.0f, totalScore * 10.0f));

        return normalizedScore;
    }

    /**
     * Calculate score based on face size relative to image
     */
    private static float calculateFaceSizeScore(Bitmap bitmap, Face face) {
        Rect boundingBox = face.getBoundingBox();
        float faceArea = boundingBox.width() * boundingBox.height();
        float imageArea = bitmap.getWidth() * bitmap.getHeight();
        float faceSizeRatio = faceArea / imageArea;

        // Optimal size is around 35% of image
        if (faceSizeRatio >= IDEAL_FACE_SIZE_MIN && faceSizeRatio <= IDEAL_FACE_SIZE_MAX) {
            // Within acceptable range, score based on proximity to optimal
            float distanceFromOptimal = Math.abs(faceSizeRatio - IDEAL_FACE_SIZE_OPTIMAL);
            float maxDistance = Math.max(
                    IDEAL_FACE_SIZE_OPTIMAL - IDEAL_FACE_SIZE_MIN,
                    IDEAL_FACE_SIZE_MAX - IDEAL_FACE_SIZE_OPTIMAL);
            return 1.0f - (distanceFromOptimal / maxDistance);
        } else if (faceSizeRatio < IDEAL_FACE_SIZE_MIN) {
            // Too small
            return faceSizeRatio / IDEAL_FACE_SIZE_MIN * 0.5f;
        } else if (faceSizeRatio > VERY_CLOSE_SELFIE_THRESHOLD) {
            // Very close selfie - apply heavy penalty
            // Score drops quickly as face gets larger
            float excess = faceSizeRatio - VERY_CLOSE_SELFIE_THRESHOLD;
            float maxExcess = 1.0f - VERY_CLOSE_SELFIE_THRESHOLD;
            // Start from a lower base score and penalize more aggressively
            float baseScore = 0.3f; // Base score for being just over threshold
            return Math.max(0.0f, baseScore - (excess / maxExcess) * baseScore);
        } else {
            // Too large but not extremely close (between 50% and 60%)
            float excess = faceSizeRatio - IDEAL_FACE_SIZE_MAX;
            float maxExcess = VERY_CLOSE_SELFIE_THRESHOLD - IDEAL_FACE_SIZE_MAX;
            // Gradual penalty for moderately large faces
            return Math.max(0.0f, 1.0f - (excess / maxExcess) * 0.7f);
        }
    }

    /**
     * Calculate score based on face position (centered faces score better)
     */
    private static float calculateFacePositionScore(Bitmap bitmap, Face face) {
        Rect boundingBox = face.getBoundingBox();
        float faceCenterX = boundingBox.centerX();
        float faceCenterY = boundingBox.centerY();
        float imageCenterX = bitmap.getWidth() / 2.0f;
        float imageCenterY = bitmap.getHeight() / 2.0f;

        // Calculate distance from center
        float dx = Math.abs(faceCenterX - imageCenterX) / bitmap.getWidth();
        float dy = Math.abs(faceCenterY - imageCenterY) / bitmap.getHeight();
        float distanceFromCenter = (float) Math.sqrt(dx * dx + dy * dy);

        // Score decreases as distance from center increases
        // Optimal: distance < 0.15, acceptable: distance < 0.3
        if (distanceFromCenter < 0.15f) {
            return 1.0f;
        } else if (distanceFromCenter < 0.3f) {
            return 1.0f - ((distanceFromCenter - 0.15f) / 0.15f) * 0.5f;
        } else {
            return Math.max(0.0f, 0.5f - (distanceFromCenter - 0.3f) * 0.5f);
        }
    }

    /**
     * Calculate score based on face angle (frontal faces score better)
     */
    private static float calculateFaceAngleScore(Face face) {
        // Use head rotation angles if available
        float eulerY = face.getHeadEulerAngleY(); // Left/right rotation
        float eulerZ = face.getHeadEulerAngleZ(); // Tilt

        // Frontal face: eulerY and eulerZ close to 0
        float yScore = 1.0f - Math.min(1.0f, Math.abs(eulerY) / 30.0f);
        float zScore = 1.0f - Math.min(1.0f, Math.abs(eulerZ) / 20.0f);

        return (yScore + zScore) / 2.0f;
    }

    /**
     * Calculate score based on eye visibility
     */
    private static float calculateEyeVisibilityScore(Face face) {
        FaceLandmark leftEye = face.getLandmark(FaceLandmark.LEFT_EYE);
        FaceLandmark rightEye = face.getLandmark(FaceLandmark.RIGHT_EYE);

        boolean leftEyeVisible = leftEye != null;
        boolean rightEyeVisible = rightEye != null;

        if (leftEyeVisible && rightEyeVisible) {
            return 1.0f;
        } else if (leftEyeVisible || rightEyeVisible) {
            return 0.5f;
        } else {
            return 0.0f;
        }
    }

    /**
     * Calculate score based on smile detection
     */
    private static float calculateSmileScore(Face face) {
        Float smileProbability = face.getSmilingProbability();
        if (smileProbability != null) {
            // Smile probability is 0-1, use it directly
            return smileProbability;
        }
        return 0.5f; // Default if not available
    }

    /**
     * Calculate score based on face symmetry
     */
    private static float calculateSymmetryScore(Face face) {
        FaceLandmark leftEye = face.getLandmark(FaceLandmark.LEFT_EYE);
        FaceLandmark rightEye = face.getLandmark(FaceLandmark.RIGHT_EYE);
        FaceLandmark noseBase = face.getLandmark(FaceLandmark.NOSE_BASE);
        FaceLandmark leftMouth = face.getLandmark(FaceLandmark.MOUTH_LEFT);
        FaceLandmark rightMouth = face.getLandmark(FaceLandmark.MOUTH_RIGHT);

        if (leftEye == null || rightEye == null || noseBase == null) {
            return 0.5f; // Can't calculate symmetry without key landmarks
        }

        // Calculate symmetry based on landmark positions
        PointF nosePoint = noseBase.getPosition();
        PointF leftEyePoint = leftEye.getPosition();
        PointF rightEyePoint = rightEye.getPosition();

        // Calculate distances from nose to each eye
        float leftEyeDistance = distance(nosePoint, leftEyePoint);
        float rightEyeDistance = distance(nosePoint, rightEyePoint);

        // Symmetry score based on how similar the distances are
        float eyeSymmetry = 1.0f - Math.min(1.0f, Math.abs(leftEyeDistance - rightEyeDistance) /
                Math.max(leftEyeDistance, rightEyeDistance));

        // If mouth landmarks are available, use them too
        float mouthSymmetry = 0.5f;
        if (leftMouth != null && rightMouth != null) {
            PointF leftMouthPoint = leftMouth.getPosition();
            PointF rightMouthPoint = rightMouth.getPosition();
            float leftMouthDistance = distance(nosePoint, leftMouthPoint);
            float rightMouthDistance = distance(nosePoint, rightMouthPoint);
            mouthSymmetry = 1.0f - Math.min(1.0f, Math.abs(leftMouthDistance - rightMouthDistance) /
                    Math.max(leftMouthDistance, rightMouthDistance));
        }

        return (eyeSymmetry + mouthSymmetry) / 2.0f;
    }

    /**
     * Calculate penalty for multiple faces
     */
    private static float calculateMultipleFacesPenalty(List<Face> faces) {
        if (faces == null || faces.size() <= 1) {
            return 0.0f; // No penalty for single face
        }

        // Penalty increases with number of faces
        // 2 faces: small penalty, 3+ faces: larger penalty
        if (faces.size() == 2) {
            return 0.3f; // Small penalty
        } else {
            return 1.0f; // Larger penalty for 3+ faces
        }
    }

    /**
     * Calculate Euclidean distance between two points
     */
    private static float distance(PointF p1, PointF p2) {
        float dx = p1.x - p2.x;
        float dy = p1.y - p2.y;
        return (float) Math.sqrt(dx * dx + dy * dy);
    }
}
