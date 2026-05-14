<?php

namespace App\Http\Controllers;

use App\Domain\ContentTypes\Services\ContentTypeService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContentTypeController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly ContentTypeService $contentTypeService,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_permissions');

        return Inertia::render('ContentTypes/Index', [
            'contentTypes' => $this->contentTypeService->index(),
        ]);
    }
}
