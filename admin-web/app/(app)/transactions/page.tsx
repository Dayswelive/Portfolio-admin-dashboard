'use client';

import { ResourcePage } from '@/components/resource-page';
import { transactionsResource } from '@/lib/resources';

export default function TransactionsPage() {
  return <ResourcePage resource={transactionsResource} />;
}
