use std::{collections::HashMap, sync::Arc};

use image::{
    application::port::image_repository::ImageRepository,
    domain::entity::image_meta_data::ImageMetaData,
};

use crate::{
    application::service::image_extractor::ImageExtractor,
    domain::{
        entity::{post::Post, post_info::PostInfo},
        error::post_error::PostError,
    },
};

/// Attaches the preview image's MIME type and size to posts. The metadata lives in the image
/// feature, so it cannot be read as part of the post query; consumers such as the RSS feed need
/// it to emit a valid `<enclosure>`.
pub struct PreviewImageMetadataService;

impl PreviewImageMetadataService {
    pub async fn attach(
        image_repository: Arc<dyn ImageRepository>,
        posts: &mut [PostInfo],
    ) -> Result<(), PostError> {
        let preview_image_ids = collect_preview_image_ids(posts.iter());
        let metadata_map = fetch_metadata(image_repository, &preview_image_ids).await?;
        apply_metadata(posts.iter_mut(), &preview_image_ids, &metadata_map);
        Ok(())
    }

    pub async fn attach_to_posts(
        image_repository: Arc<dyn ImageRepository>,
        posts: &mut [Post],
    ) -> Result<(), PostError> {
        let preview_image_ids = collect_preview_image_ids(posts.iter().map(|post| &post.info));
        let metadata_map = fetch_metadata(image_repository, &preview_image_ids).await?;
        apply_metadata(
            posts.iter_mut().map(|post| &mut post.info),
            &preview_image_ids,
            &metadata_map,
        );
        Ok(())
    }
}

fn collect_preview_image_ids<'a>(posts: impl Iterator<Item = &'a PostInfo>) -> Vec<Option<i32>> {
    posts
        .map(|post| ImageExtractor::extract_preview_image_id(&post.preview_image_url))
        .collect()
}

async fn fetch_metadata(
    image_repository: Arc<dyn ImageRepository>,
    preview_image_ids: &[Option<i32>],
) -> Result<HashMap<i32, ImageMetaData>, PostError> {
    let image_ids: Vec<i32> = preview_image_ids.iter().flatten().copied().collect();
    if image_ids.is_empty() {
        return Ok(HashMap::new());
    }

    image_repository
        .get_image_meta_data_by_ids(&image_ids)
        .await
        .map_err(|e| PostError::Unexpected(anyhow::anyhow!(e.to_string())))
}

fn apply_metadata<'a>(
    posts: impl Iterator<Item = &'a mut PostInfo>,
    preview_image_ids: &[Option<i32>],
    metadata_map: &HashMap<i32, ImageMetaData>,
) {
    for (post, image_id) in posts.zip(preview_image_ids) {
        if let Some(meta_data) = image_id.and_then(|id| metadata_map.get(&id)) {
            post.preview_image_mime_type = Some(meta_data.mime_type.clone());
            post.preview_image_size = meta_data.size;
        }
    }
}
