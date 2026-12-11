use std::sync::Arc;

use auth::{
    adapter::{
        delivery::auth_controller::{AuthController, AuthControllerImpl},
        gateway::auth_repository_impl::AuthRepositoryImpl,
    },
    application::use_case::{
        exchange_auth_code_use_case::ExchangeAuthCodeUseCaseImpl,
        get_auth_url_use_case::LoginUseCaseImpl, get_user_use_case::GetUserUseCaseImpl,
    },
    framework::{
        db::user_db_service_impl::UserDbServiceImpl,
        oidc::auth_oidc_service_impl::AuthOidcServiceImpl,
    },
};
use fastembed::TextEmbedding;
use image::{
    adapter::{
        delivery::image_controller::{ImageController, ImageControllerImpl},
        gateway::image_repository_impl::ImageRepositoryImpl,
    },
    application::use_case::{
        delete_image_use_case::DeleteImageUseCaseImpl,
        get_image_info_use_case::GetImageInfoUseCaseImpl, get_image_use_case::GetImageUseCaseImpl,
        list_images_use_case::ListImagesUseCaseImpl, upload_image_use_case::UploadImageUseCaseImpl,
    },
    framework::{
        db::image_db_service_impl::ImageDbServiceImpl,
        storage::image_storage_impl::ImageStorageImpl,
    },
};
use label::{
    adapter::{
        delivery::label_controller::{LabelController, LabelControllerImpl},
        gateway::label_repository_impl::LabelRepositoryImpl,
    },
    application::use_case::{
        create_label_use_case::CreateLabelUseCaseImpl,
        get_all_labels_use_case::GetAllLabelsUseCaseImpl,
        get_label_by_id_use_case::GetLabelByIdUseCaseImpl,
        update_label_use_case::UpdateLabelUseCaseImpl,
    },
    framework::db::label_db_service_impl::LabelDbServiceImpl,
};
use openidconnect::reqwest;
use post::{
    adapter::{
        delivery::post_controller::{PostController, PostControllerImpl},
        gateway::post_repository_impl::PostRepositoryImpl,
    },
    application::use_case::{
        create_post_use_case::CreatePostUseCaseImpl,
        get_all_post_info_use_case::GetAllPostInfoUseCaseImpl,
        get_post_by_id_use_case::GetFullPostUseCaseImpl,
        get_post_by_semantic_id_use_case::GetPostBySemanticIdUseCaseImpl,
        get_related_posts_use_case::GetRelatedPostsUseCaseImpl,
        update_post_use_case::UpdatePostUseCaseImpl,
    },
    framework::db::post_db_service_impl::PostDbServiceImpl,
};
use qdrant_client::Qdrant;
use search::{
    adapter::{
        gateway::search_repository_impl::SearchRepositoryImpl,
        port::search_query_embedding_cache::SearchQueryEmbeddingCache,
        service::search_service_impl::SearchServiceImpl,
    },
    application::use_case::{
        index_post_use_case::IndexPostUseCaseImpl,
        recommend_posts_use_case::RecommendPostsUseCaseImpl,
        search_posts_use_case::SearchPostsUseCaseImpl,
    },
    framework::{
        cache::search_query_embedding_cache_redis_impl::SearchQueryEmbeddingCacheRedisImpl,
        db::search_vector_db_service_impl::SearchVectorDbServiceImpl,
    },
};
use sqlx::Postgres;
use text_splitter::MarkdownSplitter;
use tokenizers::Tokenizer;
use tokio::sync::Mutex;

use crate::configuration::Configuration;

pub struct Container {
    pub auth_controller: Arc<dyn AuthController>,
    pub image_controller: Arc<dyn ImageController>,
    pub label_controller: Arc<dyn LabelController>,
    pub post_controller: Arc<dyn PostController>,
}

impl Container {
    pub fn new(
        db_pool: sqlx::Pool<Postgres>,
        redis_pool: deadpool_redis::Pool,
        qdrant_client: Arc<Qdrant>,
        http_client: reqwest::Client,
        text_embedding_model: Arc<Mutex<TextEmbedding>>,
        markdown_splitter: Arc<MarkdownSplitter<Tokenizer>>,
        configuration: Configuration,
    ) -> Self {
        // Auth
        let oidc_configuration = &configuration.oidc;
        let auth_oidc_service = Arc::new(AuthOidcServiceImpl::new(
            oidc_configuration.provider_metadata.clone(),
            &oidc_configuration.client_id,
            &oidc_configuration.client_secret,
            oidc_configuration.redirect_url.clone(),
            http_client,
        ));
        let user_db_service = Arc::new(UserDbServiceImpl::new(db_pool.clone()));

        let auth_repository = Arc::new(AuthRepositoryImpl::new(user_db_service, auth_oidc_service));

        let get_auth_url_use_case = Arc::new(LoginUseCaseImpl::new(auth_repository.clone()));
        let exchange_auth_code_use_case =
            Arc::new(ExchangeAuthCodeUseCaseImpl::new(auth_repository.clone()));
        let get_user_use_case = Arc::new(GetUserUseCaseImpl::new(auth_repository.clone()));

        let auth_controller = Arc::new(AuthControllerImpl::new(
            get_auth_url_use_case,
            exchange_auth_code_use_case,
            get_user_use_case,
        ));

        // Label
        let label_db_service = Arc::new(LabelDbServiceImpl::new(db_pool.clone()));

        let label_repository = Arc::new(LabelRepositoryImpl::new(label_db_service.clone()));

        let create_label_use_case = Arc::new(CreateLabelUseCaseImpl::new(label_repository.clone()));
        let update_label_use_case = Arc::new(UpdateLabelUseCaseImpl::new(label_repository.clone()));
        let get_all_labels_use_case =
            Arc::new(GetAllLabelsUseCaseImpl::new(label_repository.clone()));
        let get_label_by_id_use_case =
            Arc::new(GetLabelByIdUseCaseImpl::new(label_repository.clone()));

        let label_controller = Arc::new(LabelControllerImpl::new(
            create_label_use_case,
            update_label_use_case,
            get_all_labels_use_case,
            get_label_by_id_use_case,
        ));

        // Image metadata is built before Post because the post use case enriches posts with
        // their preview image's MIME type and size.
        let image_db_service = Arc::new(ImageDbServiceImpl::new(db_pool.clone()));
        let image_storage = Arc::new(ImageStorageImpl::new(&configuration.storage.storage_path));

        let image_repository = Arc::new(ImageRepositoryImpl::new(
            image_db_service.clone(),
            image_storage.clone(),
        ));

        // Search
        let search_vector_db_service = Arc::new(SearchVectorDbServiceImpl::new(
            qdrant_client,
            &configuration.qdrant.post_collection_name,
            configuration.qdrant.search_threshold,
            configuration.qdrant.search_limit,
        ));

        let query_embedding_cache: Arc<dyn SearchQueryEmbeddingCache> =
            Arc::new(SearchQueryEmbeddingCacheRedisImpl::new(
                redis_pool,
                &configuration.redis.search_query_embedding_prefix,
                &configuration.embedding.model_revision(),
            ));

        let search_repository = Arc::new(SearchRepositoryImpl::new(
            search_vector_db_service,
            markdown_splitter,
            text_embedding_model,
            query_embedding_cache,
        ));

        let index_post_use_case = Arc::new(IndexPostUseCaseImpl::new(search_repository.clone()));
        let query_posts_use_case = Arc::new(SearchPostsUseCaseImpl::new(search_repository.clone()));
        let recommend_posts_use_case =
            Arc::new(RecommendPostsUseCaseImpl::new(search_repository.clone()));

        let search_service = Arc::new(SearchServiceImpl::new(
            index_post_use_case,
            query_posts_use_case,
            recommend_posts_use_case,
        ));

        // Post
        let post_db_service = Arc::new(PostDbServiceImpl::new(db_pool.clone()));

        let post_repository = Arc::new(PostRepositoryImpl::new(post_db_service.clone()));

        let get_all_post_info_use_case = Arc::new(GetAllPostInfoUseCaseImpl::new(
            post_repository.clone(),
            search_service.clone(),
            image_repository.clone(),
        ));
        let get_post_by_id_use_case = Arc::new(GetFullPostUseCaseImpl::new(
            post_repository.clone(),
            image_repository.clone(),
        ));
        let get_post_by_semantic_id_use_case = Arc::new(GetPostBySemanticIdUseCaseImpl::new(
            post_repository.clone(),
            get_post_by_id_use_case.clone(),
        ));
        let get_related_posts_use_case = Arc::new(GetRelatedPostsUseCaseImpl::new(
            post_repository.clone(),
            search_service.clone(),
            image_repository.clone(),
        ));
        let create_post_use_case = Arc::new(CreatePostUseCaseImpl::new(
            post_repository.clone(),
            label_repository.clone(),
            search_service.clone(),
        ));
        let update_post_use_case = Arc::new(UpdatePostUseCaseImpl::new(
            post_repository.clone(),
            label_repository.clone(),
            search_service.clone(),
        ));

        let post_controller = Arc::new(PostControllerImpl::new(
            get_all_post_info_use_case,
            get_post_by_id_use_case,
            get_post_by_semantic_id_use_case,
            get_related_posts_use_case,
            create_post_use_case,
            update_post_use_case,
        ));

        // Image
        let upload_image_use_case = Arc::new(UploadImageUseCaseImpl::new(image_repository.clone()));
        let get_image_use_case = Arc::new(GetImageUseCaseImpl::new(image_repository.clone()));
        let get_image_info_use_case = Arc::new(GetImageInfoUseCaseImpl::new(
            image_repository.clone(),
            post_repository.clone(),
        ));
        let list_images_use_case = Arc::new(ListImagesUseCaseImpl::new(
            image_repository.clone(),
            post_repository.clone(),
        ));
        let delete_image_use_case = Arc::new(DeleteImageUseCaseImpl::new(image_repository.clone()));

        let image_controller = Arc::new(ImageControllerImpl::new(
            upload_image_use_case,
            get_image_use_case,
            get_image_info_use_case,
            list_images_use_case,
            delete_image_use_case,
        ));

        // Return the container with all controllers
        Self {
            auth_controller,
            image_controller,
            label_controller,
            post_controller,
        }
    }
}
