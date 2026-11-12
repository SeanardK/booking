<?php

namespace App\Features\Resources;

use App\Shared\Http\Input;

final class ResourceInput
{
    private const FIELDS = ['name', 'description', 'opensAt', 'closesAt', 'active'];

    public static function read(string $raw, ?Resource $current): array
    {
        $input = Input::fromJson($raw, self::FIELDS);
        $creating = $current === null;
        $values = [];

        if ($creating || $input->has('name')) {
            $values['name'] = $input->text('name', 1, 100, 'Use 1 to 100 characters.');
        }
        if ($creating || $input->has('description')) {
            $values['description'] = $input->text('description', 0, 500, 'Use at most 500 characters.');
        }
        $opens = self::hour($input, 'opensAt', $current?->opensAt);
        $closes = self::hour($input, 'closesAt', $current?->closesAt);
        if ($opens !== null && $closes !== null && $closes <= $opens) {
            $input->fail('closesAt', 'Closing must be after opening.');
        }
        if ($creating || $input->has('opensAt')) {
            $values['opens_at'] = $opens;
        }
        if ($creating || $input->has('closesAt')) {
            $values['closes_at'] = $closes;
        }
        if ($input->has('active')) {
            $active = $input->raw('active');
            if (! is_bool($active)) {
                $input->fail('active', 'Send true or false.');
            }
            $values['active'] = (int) ($active === true);
        }
        $input->check();

        return $values;
    }

    private static function hour(Input $input, string $name, ?string $current): ?string
    {
        if (! $input->has($name) && $current !== null) {
            return $current;
        }
        $value = $input->raw($name);
        if (! is_string($value) || preg_match('/^([01]\d|2[0-3]):(00|30)$/D', $value) !== 1) {
            $input->fail($name, 'Use a time on the hour or half hour, such as 08:30.');

            return null;
        }

        return $value;
    }
}
