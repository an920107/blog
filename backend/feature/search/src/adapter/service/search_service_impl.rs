use std::sync::Arc;

use async_trait::async_trait;
use post::{
    application::port::search_service::SearchService,
    domain::{entity::post::Post, error::post_error::PostError},
};

use crate::application::use_case::{
    index_post_use_case::IndexPostUseCase, recommend_posts_use_case::RecommendPostsUseCase,
    search_posts_use_case::SearchPostsUseCase,
};

pub struct SearchServiceImpl {
    index_post_use_case: Arc<dyn IndexPostUseCase>,
    query_posts_use_case: Arc<dyn SearchPostsUseCase>,
    recommend_posts_use_case: Arc<dyn RecommendPostsUseCase>,
}

impl SearchServiceImpl {
    pub fn new(
        index_post_use_case: Arc<dyn IndexPostUseCase>,
        query_posts_use_case: Arc<dyn SearchPostsUseCase>,
        recommend_posts_use_case: Arc<dyn RecommendPostsUseCase>,
    ) -> Self {
        Self {
            index_post_use_case,
            query_posts_use_case,
            recommend_posts_use_case,
        }
    }
}

#[async_trait]
impl SearchService for SearchServiceImpl {
    async fn index_post(&self, post: Post) -> Result<(), PostError> {
        self.index_post_use_case
            .execute(post)
            .await
            .map_err(|e| PostError::Unexpected(anyhow::anyhow!(e)))
    }

    async fn search_posts(
        &self,
        keyword: &str,
        scope: &Option<Vec<i32>>,
    ) -> Result<Vec<i32>, PostError> {
        self.query_posts_use_case
            .execute(keyword, scope)
            .await
            .map_err(|e| PostError::Unexpected(anyhow::anyhow!(e)))
    }

    async fn recommend_posts(
        &self,
        post_id: i32,
        scope: &Option<Vec<i32>>,
        limit: usize,
    ) -> Result<Vec<i32>, PostError> {
        self.recommend_posts_use_case
            .execute(post_id, scope, limit)
            .await
            .map_err(|e| PostError::Unexpected(anyhow::anyhow!(e)))
    }
}
