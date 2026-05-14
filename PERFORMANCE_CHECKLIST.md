# Performance Checklist

- Cache repeated read models with table tags.
- Keep `activity_logs` paginated and index-backed.
- Eager load ACL relations instead of repeated permission checks.
- Keep Vite route-based splitting enabled for Inertia pages.
- Build and validate docs after schema-bound feature changes.
