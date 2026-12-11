use serde::Deserialize;
use utoipa::IntoParams;

#[derive(Deserialize, IntoParams)]
pub struct RelatedPostsQueryDto {
    #[param(default = 3, minimum = 1, maximum = 10)]
    pub limit: Option<usize>,
}
