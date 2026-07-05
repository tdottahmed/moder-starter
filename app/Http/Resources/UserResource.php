<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property-read User $resource
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->id,
            'name' => $this->resource->name,
            'email' => $this->resource->email,
            'bio' => $this->resource->bio,
            'avatar_url' => $this->resource->avatar_url,
            'roles' => $this->resource->getRoleNames(),
            'email_verified_at' => $this->resource->email_verified_at,
            'created_at' => $this->resource->created_at,
        ];
    }
}
