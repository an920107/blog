use actix_web::{HttpResponse, Responder, web};
use anyhow::anyhow;
use auth::framework::web::auth_middleware::UserId;
use sentry::integrations::anyhow::capture_anyhow;

use crate::{
    adapter::delivery::{
        post_controller::PostController, post_response_dto::PostResponseDto,
        related_posts_query_dto::RelatedPostsQueryDto,
    },
    domain::error::post_error::PostError,
};

#[utoipa::path(
    get,
    path = "/post/{id}/related",
    tag = "post",
    summary = "Get related posts by ID or semantic ID",
    description = "Returns the top-k published posts most similar to the given post. Only authenticated users can query related posts of an unpublished post.",
    params(
        RelatedPostsQueryDto
    ),
    responses (
        (status = 200, body = [PostResponseDto]),
        (status = 404, description = PostError::NotFound),
    )
)]
pub async fn get_related_posts_handler(
    post_controller: web::Data<dyn PostController>,
    path: web::Path<String>,
    query: web::Query<RelatedPostsQueryDto>,
    user_id: Option<UserId>,
) -> impl Responder {
    let id_or_semantic_id = path.into_inner();
    let result = post_controller
        .get_related_posts(
            &id_or_semantic_id,
            query.into_inner(),
            user_id.map(|id| id.get()),
        )
        .await;

    match result {
        Ok(posts) => HttpResponse::Ok().json(posts),
        Err(e) => match e {
            PostError::NotFound => HttpResponse::NotFound().finish(),
            _ => {
                capture_anyhow(&anyhow!(e));
                HttpResponse::InternalServerError().finish()
            }
        },
    }
}
