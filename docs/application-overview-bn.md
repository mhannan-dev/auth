# অ্যাপ্লিকেশন কীভাবে কাজ করে

এই অ্যাপটি একটি Laravel + Inertia + React ভিত্তিক ACL Admin Panel। এর মূল কাজ হলো:

- user login ও session management
- role/group/permission ভিত্তিক access control
- todo management
- profile management
- activity/audit log tracking

অ্যাপের backend Laravel-এ এবং frontend Inertia + React TypeScript-এ তৈরি। তাই page change হলে পুরো SPA feel পাওয়া যায়, কিন্তু routing এবং data delivery Laravel controller থেকেই হয়।

## 1. High-Level Flow

একজন user সাধারণত এই flow-তে অ্যাপ ব্যবহার করে:

1. login page-এ username অথবা email দিয়ে sign in করে
2. successful login হলে `dashboard` route-এ যায়
3. sidebar-এ শুধুমাত্র তার permission অনুযায়ী menu item দেখা যায়
4. user যেই page open করে, backend controller সেই page-এর permission check করে
5. page allowed হলে Inertia response দিয়ে React page render হয়
6. create/update/delete action হলে database update হয় এবং অনেক ক্ষেত্রেই `activity_logs` table-এ audit record save হয়

## 2. Authentication কীভাবে কাজ করে

Login flow-এর main controller হলো [AuthenticatedSessionController.php](/e:/laragon/www/auth/app/Http/Controllers/Auth/AuthenticatedSessionController.php:1)।

এখানে:

- user `username` অথবা `email` দিয়ে login করতে পারে
- password hash check করা হয়
- inactive user হলে login block হয়
- login success হলে session regenerate করা হয়
- `last_login` update করা হয়
- user-কে `dashboard`-এ redirect করা হয়

Logout করলে:

- current session invalidate হয়
- CSRF token regenerate হয়
- user আবার login page-এ ফিরে যায়

## 3. Routing Structure

Main routes আছে [web.php](/e:/laragon/www/auth/routes/web.php:1)-এ।

### Guest routes

- `/`
- `/login`

### Authenticated routes

- `/dashboard`
- `/users`
- `/groups`
- `/permissions`
- `/content-types`
- `/activity-logs`
- `/profile`
- `/profile/password`
- `/todos`

অর্থাৎ login ছাড়া dashboard বা management page access করা যায় না।

## 4. Shared Inertia Data

[HandleInertiaRequests.php](/e:/laragon/www/auth/app/Http/Middleware/HandleInertiaRequests.php:1) সব authenticated request-এর জন্য shared props পাঠায়।

এই shared props-এর মধ্যে থাকে:

- logged-in user object
- effective permission list
- user-এর group list
- flash status message

এর ফলে frontend-এর প্রতিটি page খুব সহজে জানতে পারে:

- current user কে
- সে কোন permission পায়
- sidebar-এ কোন menu দেখাতে হবে

## 5. ACL / Permission System

এই অ্যাপের সবচেয়ে গুরুত্বপূর্ণ অংশ হলো ACL।

ACL configuration আছে [acl.php](/e:/laragon/www/auth/config/acl.php:1)-এ।

এখানে define করা আছে:

- কোন model/resource-এর জন্য কোন permission লাগবে
- কোন group-এ default কোন permission থাকবে
- কিছু direct user assignment

### Important permissions

- `manage_users`
- `manage_groups`
- `manage_permissions`
- `view_activity_logs`
- `view_dashboard`
- `view_todo`
- `create_todo`
- `update_todo`
- `delete_todo`

### Default assignment example

- `Administrators` group প্রায় সব access পায়
- `Managers` group `manage_users`, `view_dashboard` পায়
- `Members` group `view_dashboard` পায়
- `admin` user direct extra permissions-ও পায়

## 6. Sidebar ও Navigation কীভাবে কাজ করে

Sidebar structure আছে [navigation.ts](/e:/laragon/www/auth/resources/js/lib/navigation.ts:1)-এ, আর UI rendering আছে [AppLayout.tsx](/e:/laragon/www/auth/resources/js/layouts/AppLayout.tsx:1)-এ।

Behavior:

- dashboard সব authenticated user দেখতে পারে
- অন্য menu item-গুলো `requiredPermissions` অনুযায়ী show/hide হয়
- current request path অনুযায়ী active menu highlight হয়
- profile dropdown থেকে profile, password, logout access করা যায়
- user avatar থাকলে header ও sidebar-এ দেখায়

অর্থাৎ sidebar শুধু UI decoration না, এটি permission-driven navigation layer।

## 7. Dashboard কীভাবে কাজ করে

Dashboard controller হলো [DashboardController.php](/e:/laragon/www/auth/app/Http/Controllers/DashboardController.php:1)।

এখানে important rule:

- সব authenticated user dashboard page open করতে পারে
- কিন্তু dashboard-এর data widgets strict permission check-এর মাধ্যমে show হয়

উদাহরণ:

- user management permission থাকলে total users, active users, staff users count দেখা যাবে
- group permission থাকলে groups count দেখা যাবে
- permission management access থাকলে permissions এবং content types count দেখা যাবে
- activity log permission থাকলে activity log count দেখা যাবে

যার permission নেই, সে dashboard page দেখবে কিন্তু sensitive data পাবে না।

## 8. User Management Module

User management routes/controller:

- [UserController.php](/e:/laragon/www/auth/app/Http/Controllers/UserController.php:1)
- [UserService.php](/e:/laragon/www/auth/app/Domain/Users/Services/UserService.php:1)
- [UserRepositoryInterface.php](/e:/laragon/www/auth/app/Domain/Users/Repositories/UserRepositoryInterface.php:1)
- [EloquentUserRepository.php](/e:/laragon/www/auth/app/Domain/Users/Repositories/EloquentUserRepository.php:1)

এখন এই module layered pattern follow করে:

`Controller -> Service -> Repository Interface -> Concrete Repository`

### User list

`/users` page-এ:

- সব user list দেখা যায়
- relationship badges দেখানো হয়
- direct permissions, groups, effective permissions data আসে
- self-delete block করা আছে

### Add user

`/users/create` page-এ:

- username
- first name
- last name
- email
- password
- active/staff/superuser flags

দিয়ে নতুন user তৈরি করা যায়।

### Manage Access

প্রতি user-এর জন্য আলাদা access page আছে:

- `/users/{user}/access`

এখানে:

- group assignment update করা যায়
- direct permission assignment update করা যায়

sync action `AclAssignmentService` দিয়ে হয়।

## 9. Group Management Module

Group management controller হলো [GroupController.php](/e:/laragon/www/auth/app/Http/Controllers/GroupController.php:1)।

`/groups` page-এ:

- group list দেখা যায়
- group-এর user count
- permission count
- assigned users
- assigned permissions

দেখা যায়।

এছাড়া group-এর permissions update করা যায়।

অর্থাৎ group হলো role-like container, আর permission assignment group level-এও হতে পারে।

## 10. Permission Module

Permission page controller হলো [PermissionController.php](/e:/laragon/www/auth/app/Http/Controllers/PermissionController.php:1)।

`/permissions` page-এ:

- permission name
- codename
- related content type
- কোন group-এ আছে
- কোন user-কে direct assign করা হয়েছে

দেখা যায়।

UI-তে badge/pill format-এ relationships দেখানো হয়।

## 11. Content Types

`/content-types` page app-এর ACL-aware models/resources-এর metadata দেখায়।

এটি mainly permission scope বোঝার জন্য useful।

## 12. Todo Module

Todo system এই অ্যাপের productivity অংশ।

Main files:

- [TodoController.php](/e:/laragon/www/auth/app/Http/Controllers/TodoController.php:1)
- [TodoService.php](/e:/laragon/www/auth/app/Domain/Todos/Services/TodoService.php:1)

### Supported operations

- todo list view
- create
- edit
- delete
- bulk delete

### Permission rules

- list দেখতে `view_todo`
- create করতে `create_todo`
- update করতে `update_todo`
- delete করতে `delete_todo`

### Extra behaviors

- slug auto-generate হতে পারে
- update-এর পর `/todos`-এ redirect হয়
- delete-এর আগে confirmation modal show হয়
- multiple selected row delete করা যায়
- list data cache করা হয়

## 13. Profile Module

Profile related files:

- [ProfileController.php](/e:/laragon/www/auth/app/Http/Controllers/ProfileController.php:1)
- [Edit.tsx](/e:/laragon/www/auth/resources/js/pages/Profile/Edit.tsx:1)
- [Password.tsx](/e:/laragon/www/auth/resources/js/pages/Profile/Password.tsx:1)

### Profile edit

User update করতে পারে:

- first name
- last name
- email
- avatar

### Avatar behavior

- image upload public storage-এ save হয়
- `avatar_path`-এ full public URL save হয়
- নতুন avatar upload করলে পুরনো avatar file delete হয়
- sidebar/header-এ avatar preview দেখা যায়

### Password update

User profile password আলাদা page থেকে update করতে পারে।

## 14. Activity Logging / Audit Trail

Audit logging service হলো [ActivityLogService.php](/e:/laragon/www/auth/app/Services/ActivityLogService.php:1)।

Database table `activity_logs`-এ audit row save হয়।

সাধারণত log data-তে থাকে:

- action time
- object id
- object representation
- action flag
- change message
- actor user id
- content type id

### Currently logged actions

এই অ্যাপে এখন অনেক important mutation database audit log-এ save হয়:

- user create
- user access sync
- user delete
- group permission sync
- profile update
- password update
- todo create
- todo update
- todo delete
- todo bulk delete

`/activity-logs` page থেকে recent logs দেখা যায়।

## 15. Flash Message System

Shared flash message layout level-এ render হয়।

Behavior:

- action success হলে status message দেখায়
- message auto-hide হয় প্রায় 3 second পর
- user চাইলে manually dismiss-ও করতে পারে

## 16. Frontend Page Rendering

Frontend page files আছে `resources/js/pages`-এর মধ্যে।

Important pages:

- `Auth/Login.tsx`
- `Dashboard.tsx`
- `Users/Index.tsx`
- `Users/Create.tsx`
- `Users/Access.tsx`
- `Groups/Index.tsx`
- `Permissions/Index.tsx`
- `ActivityLogs/Index.tsx`
- `Profile/Edit.tsx`
- `Profile/Password.tsx`
- `Todo/Index.tsx`
- `Todo/Create.tsx`
- `Todo/Edit.tsx`

Laravel controller Inertia response return করে, আর সেই page component data receive করে UI render করে।

## 17. Data Flow Summary

এই অ্যাপে data flow সাধারণত এমন:

1. browser request পাঠায়
2. Laravel route matching হয়
3. controller permission check করে
4. service/repository layer data load বা save করে
5. Inertia response frontend page-এ props পাঠায়
6. React page UI render করে
7. create/update/delete হলে redirect + flash message দেখায়
8. important action হলে activity log লেখা হয়

## 18. Architecture Pattern

এখন অ্যাপটি mixed architecture use করছে, তবে কিছু domain-এ layered structure follow করা হচ্ছে।

### Fully/mostly layered

- Todo domain
- User domain

Pattern:

`Controller -> Service -> Repository -> Eloquent`

### Still controller-heavy

- Groups
- Permissions
- Profile
- Dashboard
- Activity Logs

অর্থাৎ future refactor করলে এই module-গুলোও একই pattern-এ আনা যেতে পারে।

## 19. Practical Example

ধরি একজন admin নতুন todo create করল:

1. admin `/todos/create` page open করল
2. backend check করল তার `create_todo` permission আছে কি না
3. form submit হলে `TodoController@store` call হলো
4. `TodoService` todo create করল
5. slug generate হলো
6. cache flush হলো
7. activity log write হলো
8. user todo edit page-এ redirect হলো
9. flash message show হলো

আর যদি user profile edit করে:

1. `/profile` page open করল
2. avatar select করল
3. form submit হলো
4. backend old avatar delete করল
5. new avatar public storage-এ save করল
6. full avatar URL `avatar_path`-এ save হলো
7. activity log write হলো
8. flash message show হলো

## 20. সংক্ষিপ্ত উপসংহার

এই অ্যাপটি মূলত একটি permission-driven admin panel যেখানে:

- login বাধ্যতামূলক
- menu visibility permission-based
- backend route access permission-based
- dashboard partially restricted data show করে
- user/group/permission management আছে
- todo module আছে
- profile ও avatar update আছে
- database audit logging আছে

সংক্ষেপে, এটি একটি ছোট কিন্তু structured ACL management application, যেখানে security, visibility control, এবং admin operations একসাথে কাজ করে।
