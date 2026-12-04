<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

/**
 * Authoritative price calculation for Build-Your-Dream-Cake configurations.
 * The client shows a live estimate using the same rules (served from config),
 * but the server never trusts a client-supplied price.
 */
class PricingService
{
    public function options(): array
    {
        return config('cake_builder');
    }

    /**
     * @return array{total: float, breakdown: array<int, array{label: string, amount: float}>}
     */
    public function customCake(array $config): array
    {
        $o = $this->options();
        $size = $this->pick($o['sizes'], $config['size'] ?? null, 'size');
        $shape = $this->pick($o['shapes'], $config['shape'] ?? null, 'shape');
        $layers = $this->pick($o['layers'], (int) ($config['layers'] ?? 1), 'layers');
        $flavor = $this->pick($o['flavors'], $config['flavor'] ?? null, 'flavor');
        $filling = $this->pick($o['fillings'], $config['filling'] ?? null, 'filling');
        $frosting = $this->pick($o['frostings'], $config['frosting'] ?? null, 'frosting');
        $decoration = $this->pick($o['decorations'], $config['decoration'] ?? null, 'decoration');
        $factor = (float) $size['factor'];

        $lines = [
            ['label' => $size['label'] . ' base', 'amount' => (float) $size['price']],
        ];
        $add = function (string $label, float $amount) use (&$lines) {
            if ($amount > 0) {
                $lines[] = ['label' => $label, 'amount' => round($amount, 2)];
            }
        };

        $add($shape['label'] . ' shape', $shape['price']);
        $add($layers['label'], $size['price'] * $layers['multiplier']);
        $add($flavor['label'], $flavor['price'] * max($factor, 1));
        $add($filling['label'] . ' filling', $filling['price'] * max($factor, 1));
        $add($frosting['label'], $frosting['factor_scaled'] ? $frosting['price'] * $factor : $frosting['price']);
        $add($decoration['label'], $decoration['price'] * $factor);

        foreach (array_unique((array) ($config['toppings'] ?? [])) as $toppingId) {
            $topping = $this->pick($o['toppings'], $toppingId, 'toppings');
            $add($topping['label'], $topping['price']);
        }

        $total = round(array_sum(array_column($lines, 'amount')), 2);

        return ['total' => $total, 'breakdown' => $lines];
    }

    private function pick(array $list, mixed $id, string $field): array
    {
        foreach ($list as $item) {
            if ((string) $item['id'] === (string) $id) {
                return $item;
            }
        }

        throw ValidationException::withMessages([$field => "Please choose a valid {$field}."]);
    }
}
