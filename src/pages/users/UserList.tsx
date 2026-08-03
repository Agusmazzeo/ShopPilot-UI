import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { userService } from '@/services/user.service';
import { clientService } from '@/services/client.service';
import { PlatformUser, ClientUser } from '@/models/user.model';
import { Client } from '@/models/client.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { UserTable } from '@/components/users/UserTable';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function UserList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<(PlatformUser | ClientUser)[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [activeTab, setActiveTab] = useState<'client' | 'platform'>('client');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(user?.clientId ?? null);
  const pageSize = 20;

  const isPlatformRole = user?.roleName === 'super_admin' || user?.roleName === 'client_manager';

  // Sync selectedClientId when the global ClientSelector changes
  useEffect(() => {
    setSelectedClientId(user?.clientId ?? null);
  }, [user?.clientId]);

  // Load the client list for the picker (platform admins only)
  useEffect(() => {
    if (isPlatformRole) {
      clientService.list(1, 200).then((r) => setClients(r.data)).catch(() => {});
    }
  }, [isPlatformRole]);

  useEffect(() => {
    loadUsers();
  }, [selectedClientId, page, activeTab]);

  const loadUsers = async () => {
    try {
      setLoading(true);

      if (activeTab === 'platform' && isPlatformRole) {
        const result = await userService.platform.list(page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      } else if (activeTab === 'client' && selectedClientId) {
        const result = await userService.client.list(selectedClientId, page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      } else {
        setUsers([]);
        setTotal(0);
      }
    } catch (error: any) {
      toast.error('Failed to load users', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadUsers();
      return;
    }

    try {
      setLoading(true);

      if (activeTab === 'platform' && isPlatformRole) {
        const result = await userService.platform.search(searchQuery, page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      } else if (activeTab === 'client' && selectedClientId) {
        const result = await userService.client.search(selectedClientId, searchQuery, page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      }
    } catch (error: any) {
      toast.error('Search failed', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      if (activeTab === 'platform' && isPlatformRole) {
        await userService.platform.delete(userId);
      } else if (selectedClientId) {
        await userService.client.delete(selectedClientId, userId);
      }

      toast.success('User deleted successfully');
      loadUsers();
    } catch (error: any) {
      toast.error('Failed to delete user', error.response?.data?.message);
    }
  };

  const handleView = (userId: string) => {
    if (activeTab === 'client' && selectedClientId) {
      navigate(`/users/${userId}?clientId=${selectedClientId}`);
    } else {
      navigate(`/users/${userId}`);
    }
  };

  const handleEdit = (userId: string) => {
    if (activeTab === 'client' && selectedClientId) {
      navigate(`/users/${userId}/edit?clientId=${selectedClientId}`);
    } else {
      navigate(`/users/${userId}/edit`);
    }
  };

  const renderUserContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Cargando usuarios...</p>
          </div>
        </div>
      );
    }

    if (users.length === 0) {
      return (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron usuarios</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Intentá con otro término de búsqueda' : 'Comenzá agregando tu primer usuario'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/users/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Agregar usuario
              </Button>
            )}
          </div>
        </Card>
      );
    }

    return (
      <>
        <UserTable
          users={users}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {total > pageSize && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-(--text-medium)">
              Mostrando {(page - 1) * pageSize + 1} a {Math.min(page * pageSize, total)} de {total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={page * pageSize >= total}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Usuarios</h1>
          <p className="text-(--text-medium)">Gestioná cuentas de usuario y permisos</p>
        </div>
        <Button onClick={() => navigate('/users/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar usuario
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Buscar usuarios por nombre, email o usuario..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-9"
            />
          </div>
          <Button onClick={handleSearch} variant="outline">
            Buscar
          </Button>
        </div>
      </Card>

      {isPlatformRole ? (
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as 'client' | 'platform'); setPage(1); }}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="client">Usuarios de cliente</TabsTrigger>
            <TabsTrigger value="platform">Usuarios de plataforma</TabsTrigger>
          </TabsList>

          <TabsContent value="client" className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-(--text-medium) shrink-0">Cliente:</span>
              <Select
                value={selectedClientId ?? ''}
                onValueChange={(v) => { setSelectedClientId(v); setPage(1); }}
              >
                <SelectTrigger className="w-64 h-8">
                  <SelectValue placeholder="Seleccioná un cliente..." />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedClientId ? renderUserContent() : (
              <Card className="p-12 text-center">
                <Users className="h-10 w-10 text-(--text-light) mx-auto mb-3" />
                <p className="font-medium text-(--text-dark)">Seleccioná un cliente</p>
                <p className="text-sm text-(--text-medium) mt-1">Elegí un cliente arriba para ver sus usuarios.</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="platform" className="space-y-4">
            {renderUserContent()}
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-4">
          {renderUserContent()}
        </div>
      )}
    </div>
  );
}
