<?php

namespace App\Enums;

enum AnalyticsEventType: string
{
    case PageView = 'page_view';
    case ProjectView = 'project_view';
    case ContactSubmit = 'contact_submit';
    case LinkClick = 'link_click';
    case ShowreelPlay = 'showreel_play';
}
