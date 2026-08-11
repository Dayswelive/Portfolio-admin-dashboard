'use client';

import { ResourcePage } from '@/components/resource-page';
import { investmentsResource } from '@/lib/resources';

export default function InvestmentsPage() {
  return (
    <ResourcePage
      resource={investmentsResource}
      detailHref={(row) => `/investments/${row.id}`}
    />
  );
}
