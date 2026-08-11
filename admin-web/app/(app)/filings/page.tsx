'use client';

import { ResourcePage } from '@/components/resource-page';
import { filingsResource } from '@/lib/resources';

export default function FilingsPage() {
  return <ResourcePage resource={filingsResource} />;
}
