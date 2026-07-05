<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Spatie\Activitylog\Models\Activity;

/**
 * @property-read Activity $resource
 */
class ActivityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->id,
            'log_name' => $this->resource->log_name,
            'description' => $this->resource->description,
            'event' => $this->resource->event,
            'causer' => $this->resource->causer instanceof User ? $this->resource->causer->name : null,
            'subject_type' => $this->resource->subject_type ? class_basename($this->resource->subject_type) : null,
            'properties' => $this->resource->properties,
            'created_at' => $this->resource->created_at,
        ];
    }
}
