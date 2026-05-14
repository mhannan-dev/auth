# ADR 002: Zod + Laravel Rule Sync

- Status: Accepted
- Laravel `FormRequest` remains the authoritative validation layer.
- Zod mirrors the same rules for fast client feedback.
- Rule changes must update both layers together.
