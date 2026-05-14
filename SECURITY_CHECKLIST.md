# Security Checklist
- Keep validation in FormRequests for all writes.
- Keep permission checks at controller boundaries.
- Use structured logging for domain mutations.
- Force HTTPS in production.
- Avoid exposing unnecessary table fields in Inertia props.
- Re-run authorization and validation checks in feature tests.
