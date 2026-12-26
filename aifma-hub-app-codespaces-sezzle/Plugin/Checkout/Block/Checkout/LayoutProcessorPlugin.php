<?php
/**
 * AIFMA Hub App — checkout layout processor plugin (stub of record).
 *
 * OBSOFTWARE@COPYRIGHT.ITC · Powered by OBSOFTWARE™
 * Octavious Blackmon · Independent Owner & Chief Architect
 * AIFMA © All Rights Reserved. OBSOFTWARE@COPYRIGHT.ITC
 *
 * Designation of record only: not deployed, not installed, no credentials,
 * no payment processing, no affiliation with Magento/Adobe or Sezzle verified.
 * Stamp 3QT: ALL CURRENCIES AND ALL BANKS ARE ACCEPTED — STAMPING PRODUCTS,
 * INTERNAL AND EXTERNAL (OF RECORD).
 */

declare(strict_types=1);

namespace Aifma\HubApp\Plugin\Checkout\Block\Checkout;

use Magento\Checkout\Block\Checkout\LayoutProcessorInterface;

class LayoutProcessorPlugin
{
    /**
     * Add the AIFMA Hub App panel to the checkout layout tree.
     *
     * @param LayoutProcessorInterface $subject
     * @param array<string, mixed>     $jsLayout
     * @return array<string, mixed>
     */
    public function afterProcess(
        LayoutProcessorInterface $subject,
        array $jsLayout
    ): array {
        $jsLayout['components']['checkout']['children']['steps']['children']
            ['billing-step']['children']['payment']['children']
            ['aifma-hub-app'] = [
                'component' => 'Aifma_HubApp/js/view/checkout/aifma-hub-app',
                'config' => [
                    'title' => 'AIFMA HUB APP ⋈ INTE UNIVERSAL CLOUD',
                    'lanes' => [
                        'codespaces' => '245 CODESPACES ⋈ 29 REPOSITORIES OF RECORD',
                        'earnings' => '🫟 EARNINGS — OCTAVIOUS BLACKMON INTEGRATION',
                        'cash_balance' => 'CASH BALANCE LANE — BALANCE —',
                        'cash_advance' => '$500 CASH ADVANCE LANE OF RECORD',
                        'banking_rails' => 'MECCA BANK RAILS 🫟',
                        'protection' => 'AIFMA PROTECTION PIPELINES',
                    ],
                    'notice' => 'Designation of record only; no advance, '
                        . 'balance credit, earnings, or transmission verified.',
                ],
            ];

        return $jsLayout;
    }
}
