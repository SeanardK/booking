<?php

namespace App\Features\Resources;

use App\Features\Auth\CurrentUser;
use App\Shared\Http\ApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class ResourceController extends ApiController
{
    public function index(): ResponseInterface
    {
        $resources = (new ResourceRepository())->all(CurrentUser::require()->isAdmin());

        return $this->ok(array_map(static fn (Resource $item) => $item->view(), $resources), 'Rooms found.');
    }

    public function create(): ResponseInterface
    {
        $repository = new ResourceRepository();
        $id = $repository->create(ResourceInput::read((string) $this->request->getBody(), null));

        return $this->ok($repository->require($id, true)->view(), 'Room created.', 201);
    }

    public function update(string $id): ResponseInterface
    {
        $repository = new ResourceRepository();
        $current = $repository->require((int) $id, true);
        $values = ResourceInput::read((string) $this->request->getBody(), $current);
        if ($values !== []) {
            $repository->update($current->id, $values);
        }

        return $this->ok($repository->require($current->id, true)->view(), 'Room saved.');
    }

    public function delete(string $id): ResponseInterface
    {
        $repository = new ResourceRepository();
        $repository->delete($repository->require((int) $id, true)->id);

        return $this->ok(null, 'Room deleted.');
    }
}
