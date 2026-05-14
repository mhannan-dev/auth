# Data Flow Per Table

## Users (`users`)
- Model: `App\\Models\\User`
- Route surface: `/users`
- Columns: `id`, `username`, `first_name`, `last_name`, `email`, `is_staff`, `is_superuser`, `is_active`, `last_login`, `date_joined`, `created_at`, `updated_at`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Groups (`groups`)
- Model: `App\\Models\\Group`
- Route surface: `/groups`
- Columns: `id`, `name`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Permissions (`permissions`)
- Model: `App\\Models\\Permission`
- Route surface: `/permissions`
- Columns: `id`, `name`, `content_type_id`, `codename`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Group Permissions (`group_permissions`)
- Model: `App\\Models\\GroupPermission`
- Route surface: `/group-permissions`
- Columns: `id`, `group_id`, `permission_id`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## User Groups (`user_groups`)
- Model: `App\\Models\\UserGroup`
- Route surface: `/user-groups`
- Columns: `id`, `user_id`, `group_id`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## User Permissions (`user_permissions`)
- Model: `App\\Models\\UserPermission`
- Route surface: `/user-permissions`
- Columns: `id`, `user_id`, `permission_id`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Activity Logs (`activity_logs`)
- Model: `App\\Models\\ActivityLog`
- Route surface: `/activity-logs`
- Columns: `id`, `action_time`, `object_id`, `object_repr`, `action_flag`, `change_message`, `user_id`, `content_type_id`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Content Types (`content_types`)
- Model: `App\\Models\\ContentType`
- Route surface: `/content-types`
- Columns: `id`, `app_label`, `model`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`

## Todos (`todos`)
- Model: `App\\Models\\Todo`
- Route surface: `/todos`
- Columns: `id`, `name`, `slug`, `date`, `created_at`, `updated_at`
- DTO mapping lives under `app/Domain/.../DTO`
- Frontend domain entry lives under `resources/js/domains/...`
