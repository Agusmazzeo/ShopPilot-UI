import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { shopService } from '@/services/shop.service';
import { Shop, ShopUser } from '@/models/shop.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Pencil, Globe, Trash2, ExternalLink } from 'lucide-react';
import { isClientAdmin } from '@/lib/roles';

export default function ShopDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [shop, setShop] = useState<Shop | null>(null);
  const [users, setUsers] = useState<ShopUser[]>([]);
  const [loading, setLoading] = useState(true);
  const clientId = user?.clientId;
  const canManage = isClientAdmin(user);

  useEffect(() => {
    if (clientId && id) loadShop();
  }, [clientId, id]);

  const loadShop = async () => {
    if (!clientId || !id) return;
    try {
      setLoading(true);
      const data = await shopService.get(clientId, id);
      setShop(data);
      if (isClientAdmin(user)) {
        const shopUsers = await shopService.getUsers(clientId, id);
        setUsers(shopUsers ?? []);
      }
    } catch (error: any) {
      toast.error('Failed to load shop', error.response?.data?.message);
      navigate('/shops');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUser = async (userRoleId: string) => {
    if (!clientId || !id || !confirm('Remove this user from the shop?')) return;
    try {
      await shopService.removeUser(clientId, id, userRoleId);
      toast.success('User removed');
      setUsers((prev) => prev.filter((u) => u.userId !== userRoleId));
    } catch (error: any) {
      toast.error('Failed to remove user', error.response?.data?.message);
    }
  };

  if (loading || !shop) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/shops')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-(--text-dark)">{shop.name}</h1>
              <Badge variant={shop.isActive ? 'default' : 'secondary'}>
                {shop.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-sm text-(--text-medium)">{shop.slug}</p>
          </div>
        </div>
        {canManage && (
          <Button onClick={() => navigate(`/shops/${id}/edit`)}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit Shop
          </Button>
        )}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          {canManage && <TabsTrigger value="users">Users</TabsTrigger>}
          <TabsTrigger value="storefront">Storefront</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-base font-semibold text-(--text-dark) mb-4">Contact</h2>
              <dl className="space-y-3">
                {shop.email && (
                  <div>
                    <dt className="text-xs font-medium text-(--text-medium) uppercase tracking-wide">Email</dt>
                    <dd className="text-sm text-(--text-dark)">{shop.email}</dd>
                  </div>
                )}
                {shop.phone && (
                  <div>
                    <dt className="text-xs font-medium text-(--text-medium) uppercase tracking-wide">Phone</dt>
                    <dd className="text-sm text-(--text-dark)">{shop.phone}</dd>
                  </div>
                )}
                {shop.description && (
                  <div>
                    <dt className="text-xs font-medium text-(--text-medium) uppercase tracking-wide">Description</dt>
                    <dd className="text-sm text-(--text-dark)">{shop.description}</dd>
                  </div>
                )}
              </dl>
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-semibold text-(--text-dark) mb-4">Address</h2>
              <dl className="space-y-3">
                {[
                  { label: 'Street', value: shop.address },
                  { label: 'City', value: shop.city },
                  { label: 'State', value: shop.state },
                  { label: 'Postal Code', value: shop.postalCode },
                  { label: 'Country', value: shop.country },
                ].filter((f) => f.value).map((field) => (
                  <div key={field.label}>
                    <dt className="text-xs font-medium text-(--text-medium) uppercase tracking-wide">{field.label}</dt>
                    <dd className="text-sm text-(--text-dark)">{field.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            {shop.logoUrl && (
              <Card className="p-6">
                <h2 className="text-base font-semibold text-(--text-dark) mb-4">Logo</h2>
                <img src={shop.logoUrl} alt={`${shop.name} logo`} className="h-24 object-contain rounded" />
              </Card>
            )}
          </div>
        </TabsContent>

        {canManage && (
          <TabsContent value="users">
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Assigned Users</h2>
              {users.length === 0 ? (
                <p className="text-sm text-(--text-medium)">No users assigned to this shop.</p>
              ) : (
                <div className="divide-y divide-(--border-color)">
                  {users.map((u) => (
                    <div key={u.userId} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-(--text-dark)">{u.userName}</p>
                        <p className="text-xs text-(--text-medium)">{u.userEmail}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{u.roleName}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveUser(u.userId)}
                          className="text-(--danger)"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        )}

        <TabsContent value="storefront">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="h-6 w-6 text-(--primary-blue)" />
              <h2 className="text-lg font-semibold text-(--text-dark)">Storefront</h2>
            </div>
            {shop.webpageUrl ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-(--text-medium) mb-1">Public storefront URL</p>
                  <a
                    href={shop.webpageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-(--primary-blue) hover:underline"
                  >
                    {shop.webpageUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-sm text-(--text-medium)">
                No storefront URL configured yet. Configure a template to get a public URL.
              </p>
            )}
            {canManage && (
              <div className="mt-6">
                <Button onClick={() => navigate(`/shops/${id}/storefront`)}>
                  Configure Template
                </Button>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
