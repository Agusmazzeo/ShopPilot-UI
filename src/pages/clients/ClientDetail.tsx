import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { clientService } from '@/services/client.service';
import { shopService } from '@/services/shop.service';
import { userService } from '@/services/user.service';
import { Client } from '@/models/client.model';
import { Shop } from '@/models/shop.model';
import { ClientUser } from '@/models/user.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  Globe,
  Building2,
  Store,
  Users,
  Calendar,
  ExternalLink,
} from 'lucide-react';

function formatDate(dateStr: string) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getStatusLabel(user: ClientUser): string {
  const map: Record<number, string> = { 1: 'active', 2: 'inactive', 3: 'suspended' };
  return map[user.user_status_id] ?? 'unknown';
}

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [client, setClient] = useState<Client | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [users, setUsers] = useState<ClientUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadAll(id);
  }, [id]);

  const loadAll = async (clientId: string) => {
    try {
      setLoading(true);
      const [clientResult, shopsResult, usersResult] = await Promise.allSettled([
        clientService.get(clientId),
        shopService.list(clientId, 1, 100),
        userService.client.list(clientId, 1, 100),
      ]);

      if (clientResult.status === 'rejected') {
        toast.error('Client not found');
        navigate('/clients');
        return;
      }
      setClient(clientResult.value);

      if (shopsResult.status === 'fulfilled') setShops(shopsResult.value.data ?? []);
      if (usersResult.status === 'fulfilled') setUsers(usersResult.value.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-(--text-medium)">Loading client...</p>
        </div>
      </div>
    );
  }

  if (!client) return null;

  return (
    <div className="space-y-6">
      {/* Header card */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/clients')}
              className="mt-0.5 h-8 w-8 p-0 shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-(--text-dark)">{client.name}</h1>
                <Badge variant={client.isActive ? 'success' : 'secondary'}>
                  {client.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="text-sm text-(--text-medium) font-mono">/{client.slug}</p>
            </div>
          </div>
          <Button
            onClick={() => navigate(`/clients/${id}/edit`)}
            variant="outline"
            size="sm"
            className="gap-2 shrink-0"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </div>

        {(client.contactEmail || client.contactPhone || client.websiteUrl) && (
          <div className="mt-4 pt-4 border-t border-(--border-color) flex flex-wrap gap-6">
            {client.contactEmail && (
              <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                <Mail className="h-4 w-4 shrink-0" />
                <span>{client.contactEmail}</span>
              </div>
            )}
            {client.contactPhone && (
              <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                <Phone className="h-4 w-4 shrink-0" />
                <span>{client.contactPhone}</span>
              </div>
            )}
            {client.websiteUrl && (
              <a
                href={client.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-(--primary-blue) hover:underline"
              >
                <Globe className="h-4 w-4 shrink-0" />
                <span>{client.websiteUrl}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="bg-muted/40 border border-(--border-color) rounded-lg h-auto p-1 flex flex-wrap gap-0.5 justify-start w-full">
          <TabsTrigger
            value="overview"
            className="text-xs h-7 px-3 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="shops"
            className="text-xs h-7 px-3 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            Shops ({shops.length})
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="text-xs h-7 px-3 rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            Users ({users.length})
          </TabsTrigger>
        </TabsList>

        {/* Overview tab */}
        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Client Details
              </h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Name</dt>
                  <dd className="text-sm text-(--text-dark)">{client.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Slug</dt>
                  <dd className="text-sm text-(--text-medium) font-mono">{client.slug}</dd>
                </div>
                {client.description && (
                  <div>
                    <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Description</dt>
                    <dd className="text-sm text-(--text-medium)">{client.description}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Status</dt>
                  <dd>
                    <Badge variant={client.isActive ? 'success' : 'secondary'}>
                      {client.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Contact Information
              </h3>
              <dl className="space-y-3">
                {client.contactEmail && (
                  <div>
                    <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Email</dt>
                    <dd className="text-sm text-(--text-dark)">{client.contactEmail}</dd>
                  </div>
                )}
                {client.contactPhone && (
                  <div>
                    <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Phone</dt>
                    <dd className="text-sm text-(--text-dark)">{client.contactPhone}</dd>
                  </div>
                )}
                {client.websiteUrl && (
                  <div>
                    <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Website</dt>
                    <dd className="text-sm">
                      <a
                        href={client.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-(--primary-blue) hover:underline flex items-center gap-1"
                      >
                        {client.websiteUrl}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </dd>
                  </div>
                )}
                {!client.contactEmail && !client.contactPhone && !client.websiteUrl && (
                  <p className="text-sm text-(--text-light)">No contact information</p>
                )}
              </dl>

              <div className="pt-3 border-t border-(--border-color) space-y-2">
                <div className="flex items-center gap-2 text-xs text-(--text-light)">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Created {formatDate(client.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-(--text-light)">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Updated {formatDate(client.updatedAt)}</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Shops tab */}
        <TabsContent value="shops" className="mt-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-(--text-dark)">
                {shops.length} {shops.length === 1 ? 'Shop' : 'Shops'}
              </h3>
              <Button
                size="sm"
                variant="outline"
                className="gap-2"
                onClick={() => navigate(`/shops/new`)}
              >
                <Store className="h-4 w-4" />
                New Shop
              </Button>
            </div>

            {shops.length === 0 ? (
              <Card className="p-10 text-center">
                <Store className="h-8 w-8 text-(--text-light) mx-auto mb-3" />
                <p className="text-sm font-medium text-(--text-dark)">No shops yet</p>
                <p className="text-sm text-(--text-medium) mt-1">
                  This client has no shops. Create one to get started.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {shops.map((shop) => (
                  <Card
                    key={shop.id}
                    className="p-4 hover:border-(--primary-blue) transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-(--text-dark) truncate">{shop.name}</p>
                          <Badge variant={shop.isActive ? 'success' : 'secondary'}>
                            {shop.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        {(shop.city || shop.country) && (
                          <p className="text-sm text-(--text-medium) truncate">
                            {[shop.city, shop.country].filter(Boolean).join(', ')}
                          </p>
                        )}
                        {shop.email && (
                          <p className="text-sm text-(--text-light) truncate mt-0.5">{shop.email}</p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Users tab */}
        <TabsContent value="users" className="mt-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-(--text-dark)">
                {users.length} {users.length === 1 ? 'User' : 'Users'}
              </h3>
              <Button
                size="sm"
                variant="outline"
                className="gap-2"
                onClick={() => navigate(`/users/new?clientId=${id}`)}
              >
                <Users className="h-4 w-4" />
                New User
              </Button>
            </div>

            {users.length === 0 ? (
              <Card className="p-10 text-center">
                <Users className="h-8 w-8 text-(--text-light) mx-auto mb-3" />
                <p className="text-sm font-medium text-(--text-dark)">No users yet</p>
                <p className="text-sm text-(--text-medium) mt-1">
                  This client has no users. Add one to get started.
                </p>
              </Card>
            ) : (
              <Card>
                <div className="divide-y divide-(--border-color)">
                  {users.map((user) => {
                    const status = getStatusLabel(user);
                    const displayName =
                      `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.username;
                    return (
                      <div
                        key={user.id}
                        className="flex items-center justify-between px-4 py-3 hover:bg-(--bg-surface-2) transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-(--text-dark) truncate">{displayName}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-sm text-(--text-medium)">@{user.username}</span>
                            {user.email && (
                              <span className="text-sm text-(--text-light) truncate">{user.email}</span>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant={
                            status === 'active'
                              ? 'success'
                              : status === 'suspended'
                              ? 'destructive'
                              : 'secondary'
                          }
                        >
                          {status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
