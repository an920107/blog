use crate::framework::web::{
    create_post_handler, get_all_post_info_handler, get_post_by_id_handler,
    get_related_posts_handler, update_post_handler,
};
use utoipa::{OpenApi, openapi};

#[derive(OpenApi)]
#[openapi(paths(
    get_all_post_info_handler::get_all_post_info_handler,
    get_post_by_id_handler::get_post_by_id_handler,
    get_related_posts_handler::get_related_posts_handler,
    create_post_handler::create_post_handler,
    update_post_handler::update_post_handler,
))]
struct ApiDoc;

pub fn openapi() -> openapi::OpenApi {
    ApiDoc::openapi()
}
