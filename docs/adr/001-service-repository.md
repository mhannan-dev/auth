# ADR 001: Service + Repository + DTO

- Status: Accepted
- Controllers are orchestration-only.
- Services own business rules, logging, and cache invalidation.
- Repositories isolate Eloquent persistence.
- DTOs map 1:1 to the existing tables only.
