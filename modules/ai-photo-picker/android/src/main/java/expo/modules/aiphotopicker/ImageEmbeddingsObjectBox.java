package schmooze.modules.aiphotopicker;

import android.content.Context;

import java.util.Date;

import io.objectbox.BoxStore;
import io.objectbox.annotation.Entity;
import io.objectbox.annotation.HnswIndex;
import io.objectbox.annotation.Id;
import io.objectbox.annotation.Index;
import io.objectbox.annotation.Unique;
import io.objectbox.annotation.VectorDistanceType;

@Entity
public class ImageEmbeddingsObjectBox {
    @Id
    public long id;
    public String name;
    @Unique
    public String galleryImagePath;
    @HnswIndex(dimensions = 512, distanceType = VectorDistanceType.DOT_PRODUCT)
    public float[] embeddings;
    public Date createdAt;
    public long timeTakenToProcessEachImage;
    public long photoTimestamp; // Timestamp when the photo was originally taken
    public float datingRankScore; // Dating app photo ranking score (0.0 - 10.0)

}
