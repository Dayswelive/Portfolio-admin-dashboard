'use client';

import { ResourcePage } from '@/components/resource-page';
import { distributionsResource } from '@/lib/resources';

export default function DistributionsPage() {
  return <ResourcePage resource={distributionsResource} />;
}
