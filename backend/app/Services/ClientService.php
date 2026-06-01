<?php

namespace App\Services;

use App\Repositories\ClientRepository;

class ClientService extends CrudService
{
    public function __construct(ClientRepository $clients)
    {
        parent::__construct($clients);
    }
}
