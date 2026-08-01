import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { userService } from '@/services/user.service';
import { isPlatformUser } from '@/lib/roles';
import { ClientUser, PlatformUser } from '@/models/user.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Pencil, Mail, Phone, User, Calendar, Shield } from 'lucide-react';

const STATUS_LABEL: Record<number, string> = { 1: 'active', 2: 'inactive', 3: 'suspended' };
const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'success'> = {
  active: 'success',
  inactive: 'secondary',
  suspended: 'destructive',
};
const ROLE_LABEL: Record<string, string> = {
  client_admin: 'Admin',
  inventory_manager: 'Inventory Manager',
  viewer: 'Viewer',
  super_admin: 'Super Admin',
  client_manager: 'Client Manager',
};

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const { toast } = useToast();
  const [userData, setUserData] = useState<ClientUser | PlatformUser | null>(null);
  const [loading, setLoading] = useState(true);

  const isPlatform = isPlatformUser(authUser);
  const clientId = searchParams.get('clientId') ?? authUser?.clientId ?? null;
  const editUrl = clientId
    ? `/users/${id}/edit?clientId=${clientId}`
    : `/users/${id}/edit`;

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setLoading(true);
        if (clientId) {
          setUserData(await userService.client.get(clientId, id));
        } else if (isPlatform) {
          setUserData(await userService.platform.get(id));
        }
      } catch (error: any) {
        toast.error('Failed to load user', error.response?.data?.message);
        navigate('/users');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-(--text-medium)">Loading user...</p>
        </div>
      </div>
    );
  }

  if (!userData) return null;

  const isClientUser = 'userStatusId' in userData;
  const statusKey = isClientUser
    ? STATUS_LABEL[(userData as ClientUser).userStatusId] ?? 'unknown'
    : (userData as PlatformUser).status ?? 'unknown';
  const roleName = (userData as any).roleName as string | undefined;
  const firstName = (userData as any).firstName as string ?? '';
  const lastName = (userData as any).lastName as string ?? '';
  const displayName = `${firstName} ${lastName}`.trim() || userData.username;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-(--text-dark)">{displayName}</h1>
            <p className="text-sm text-(--text-medium)">@{userData.username}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate(editUrl)}>
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Identity */}
        <Card className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
            <User className="h-4 w-4" />
            Identity
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Full Name</dt>
              <dd className="text-sm text-(--text-dark)">{displayName || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Username</dt>
              <dd className="text-sm text-(--text-medium) font-mono">@{userData.username}</dd>
            </div>
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Status</dt>
              <dd>
                <Badge variant={STATUS_VARIANT[statusKey] ?? 'secondary'}>{statusKey}</Badge>
              </dd>
            </div>
          </dl>
        </Card>

        {/* Contact */}
        <Card className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Contact
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Email</dt>
              <dd className="text-sm text-(--text-dark) flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-(--text-light)" />
                {userData.email}
              </dd>
            </div>
            {userData.phone && (
              <div>
                <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Phone</dt>
                <dd className="text-sm text-(--text-dark) flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-(--text-light)" />
                  {userData.phone}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        {/* Role & Access */}
        {(roleName || isClientUser) && (
          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Role & Access
            </h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Role</dt>
                <dd>
                  {roleName ? (
                    <Badge variant="outline">{ROLE_LABEL[roleName] ?? roleName.replace(/_/g, ' ')}</Badge>
                  ) : (
                    <span className="text-sm text-(--text-light)">No role assigned</span>
                  )}
                </dd>
              </div>
            </dl>
          </Card>
        )}

        {/* Timestamps */}
        <Card className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-(--text-dark) flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Activity
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Created</dt>
              <dd className="text-sm text-(--text-dark)">
                {formatDate((userData as any).createdAt ?? (userData as any).created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Last Updated</dt>
              <dd className="text-sm text-(--text-dark)">
                {formatDate((userData as any).updatedAt ?? (userData as any).updated_at)}
              </dd>
            </div>
            {(userData as any).lastLoginAt && (
              <div>
                <dt className="text-xs text-(--text-light) uppercase tracking-wide mb-0.5">Last Login</dt>
                <dd className="text-sm text-(--text-dark)">{formatDate((userData as any).lastLoginAt)}</dd>
              </div>
            )}
          </dl>
        </Card>
      </div>
    </div>
  );
}
