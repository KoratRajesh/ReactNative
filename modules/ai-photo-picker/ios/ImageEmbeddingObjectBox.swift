//
//  ImageEmbeddingObjectBox.swift
//  Schmooze
//
//  Created by Ayush Singh on 6/26/25.
//

import ObjectBox

// objectbox: entity
class ImageEmbedding {
    var id: Id = 0
    var name:String = ""
    var galleryFacePath:String = ""
    var galleryImagePath:String = ""
    var providedImagePath:String = ""
    var providedFacePath:String = ""
    
  // objectbox:hnswIndex: dimensions=512, distanceType="cosine"
  var embeddings: [Float]? = []
  var createdAt:Date = Date.now
    
    init() {} // Used by ObjectBox
    
  init(id: Id = 0,name:String,galleryFacePath:String,galleryImagePath:String,providedImagePath:String,providedFacePath:String, embeddings: [Float]?, createdAt:Date) {
        self.id = id
        self.name = name
        self.galleryFacePath = galleryFacePath
        self.galleryImagePath = galleryImagePath
        self.providedImagePath = providedImagePath
        self.providedFacePath = providedFacePath
        self.embeddings = embeddings
        self.createdAt = createdAt
    }
}
