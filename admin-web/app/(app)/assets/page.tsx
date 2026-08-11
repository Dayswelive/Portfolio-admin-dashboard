'use client';

import { ResourcePage } from '@/components/resource-page';
import { assetsResource } from '@/lib/resources';

export default function AssetsPage() {
  return <ResourcePage resource={assetsResource} />;
}
