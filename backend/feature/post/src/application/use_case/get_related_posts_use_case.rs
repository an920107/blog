use std::sync::Arc;

use async_trait::async_trait;
use image::application::port::image_repository::ImageRepository;

use crate::{
    application::{
        port::{post_repository::PostRepository, search_service::SearchService},
        service::preview_image_metadata_service::PreviewImageMetadataService,
    },
    domain::{entity::post::Post, error::post_error::PostError},
};

const MAX_RELATED_POSTS_LIMIT: usize = 10;

#[async_trait]
pub trait GetRelatedPostsUseCase: Send + Sync {
    async fn execute(
        &self,
        id: i32,
        limit: usize,
        user_id: Option<i32>,
    ) -> Result<Vec<Post>, PostError>;

    async fn execute_by_semantic_id(
        &self,
        semantic_id: &str,
        limit: usize,
        user_id: Option<i32>,
    ) -> Result<Vec<Post>, PostError>;
}

pub struct GetRelatedPostsUseCaseImpl {
    post_repository: Arc<dyn PostRepository>,
    search_service: Arc<dyn SearchService>,
    image_repository: Arc<dyn ImageRepository>,
}

impl GetRelatedPostsUseCaseImpl {
    pub fn new(
        post_repository: Arc<dyn PostRepository>,
        search_service: Arc<dyn SearchService>,
        image_repository: Arc<dyn ImageRepository>,
    ) -> Self {
        Self {
            post_repository,
            search_service,
            image_repository,
        }
    }
}

#[async_trait]
impl GetRelatedPostsUseCase for GetRelatedPostsUseCaseImpl {
    async fn execute(
        &self,
        id: i32,
        limit: usize,
        user_id: Option<i32>,
    ) -> Result<Vec<Post>, PostError> {
        let source_post = self.post_repository.get_post_by_id(id).await?;
        if source_post.info.published_time.is_none() && user_id.is_none() {
            return Err(PostError::NotFound);
        }

        if limit == 0 {
            return Ok(vec![]);
        }
        let limit = limit.min(MAX_RELATED_POSTS_LIMIT);

        let scope: Vec<i32> = self
            .post_repository
            .get_published_post_ids()
            .await?
            .into_iter()
            .filter(|&candidate_id| candidate_id != id)
            .collect();
        if scope.is_empty() {
            return Ok(vec![]);
        }

        let related_ids = self
            .search_service
            .recommend_posts(id, &Some(scope), limit)
            .await?;
        if related_ids.is_empty() {
            return Ok(vec![]);
        }

        let mut posts = self.post_repository.get_posts_by_ids(&related_ids).await?;
        PreviewImageMetadataService::attach_to_posts(self.image_repository.clone(), &mut posts)
            .await?;

        Ok(posts)
    }

    async fn execute_by_semantic_id(
        &self,
        semantic_id: &str,
        limit: usize,
        user_id: Option<i32>,
    ) -> Result<Vec<Post>, PostError> {
        let id = self
            .post_repository
            .get_id_by_semantic_id(semantic_id)
            .await?;

        self.execute(id, limit, user_id).await
    }
}
