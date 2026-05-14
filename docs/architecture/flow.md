# Laravel -> Inertia -> React Flow

1. Route resolves to a thin controller.
2. `FormRequest` validates incoming write data.
3. Domain service handles business logic.
4. Repository maps persistence against existing tables only.
5. DTO/resource mapper shapes Inertia props.
6. React page loads route-split domain components.
7. Zod validates before submit; Laravel validates again on the server.