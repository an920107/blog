use std::sync::Arc;

use async_trait::async_trait;

use crate::{
    application::port::search_repository::SearchRepository,
    domain::error::search_error::SearchError,
};

#[async_trait]
pub trait RecommendPostsUseCase: Send + Sync {
    async fn execute(
        &self,
        post_id: i32,
        scope: &Option<Vec<i32>>,
        limit: usize,
    ) -> Result<Vec<i32>, SearchError>;
}

pub struct RecommendPostsUseCaseImpl {
    search_repository: Arc<dyn SearchRepository>,
}

impl RecommendPostsUseCaseImpl {
    pub fn new(search_repository: Arc<dyn SearchRepository>) -> Self {
        Self { search_repository }
    }
}

#[async_trait]
impl RecommendPostsUseCase for RecommendPostsUseCaseImpl {
    async fn execute(
        &self,
        post_id: i32,
        scope: &Option<Vec<i32>>,
        limit: usize,
    ) -> Result<Vec<i32>, SearchError> {
        self.search_repository
            .recommend_posts(post_id, scope, limit)
            .await
    }
}
