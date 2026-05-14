<?php

namespace App\Support\Acl;

class PermissionSummaryFormatter
{
    public static function lines(array $summary): array
    {
        return [
            'Definitions scanned: '.$summary['definitions'],
            'Permissions targeted: '.$summary['permissions'],
            'Content types created: '.$summary['content_types_created'],
            'Content types updated: '.$summary['content_types_updated'],
            'Permissions created: '.$summary['permissions_created'],
            'Permissions updated: '.$summary['permissions_updated'],
            'Group assignments added: '.$summary['group_assignments_added'],
            'User assignments added: '.$summary['user_assignments_added'],
        ];
    }
}
