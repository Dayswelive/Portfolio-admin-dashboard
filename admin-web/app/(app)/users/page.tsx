'use client';

import { ResourcePage } from '@/components/resource-page';
import { useAuth } from '@/lib/auth';
import { usersResource } from '@/lib/resources';
import { Card, CardBody } from '@/components/ui/card';

export default function UsersPage() {
  const { user } = useAuth();

  if (user?.role !== 'ADMIN') {
    return (
      <Card>
        <CardBody className="py-12 text-center text-sm text-muted-foreground">
          Only admins can manage users.
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <ResourcePage resource={usersResource} />
      <p className="text-xs text-muted-foreground">
        Adding a user here is all that is needed — they sign in with a one-time code, so there is no password to set.
      </p>
    </div>
  );
}
