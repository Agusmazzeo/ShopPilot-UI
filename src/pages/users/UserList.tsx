import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { userService } from '@/services/user.service';
import { PlatformUser, ClientUser } from '@/models/user.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { UserTable } from '@/components/users/UserTable';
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
  const pageSize = 20;

  const clientId = user?.clientId;
  const isPlatformAdmin = user?.role === 'platform_admin' || user?.role === 'super_admin';

  useEffect(() => {
    loadUsers();
  }, [clientId, page, activeTab]);

  const loadUsers = async () => {
    try {
      setLoading(true);

      if (activeTab === 'platform' && isPlatformAdmin) {
        const result = await userService.platform.list(page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      } else if (clientId) {
        const result = await userService.client.list(clientId, page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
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

      if (activeTab === 'platform' && isPlatformAdmin) {
        const result = await userService.platform.search(searchQuery, page, pageSize);
        setUsers(result.data);
        setTotal(result.total);
      } else if (clientId) {
        const result = await userService.client.search(clientId, searchQuery, page, pageSize);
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
      if (activeTab === 'platform' && isPlatformAdmin) {
        await userService.platform.delete(userId);
      } else if (clientId) {
        await userService.client.delete(clientId, userId);
      }

      toast.success('User deleted successfully');
      loadUsers();
    } catch (error: any) {
      toast.error('Failed to delete user', error.response?.data?.message);
    }
  };

  const handleView = (userId: string) => {
    navigate(`/users/${userId}`);
  };

  const handleEdit = (userId: string) => {
    navigate(`/users/${userId}/edit`);
  };

  const renderUserContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Loading users...</p>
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
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No users found</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Try a different search term' : 'Get started by adding your first user'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/users/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Add User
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
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} users
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={page * pageSize >= total}
              >
                Next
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
          <h1 className="text-2xl font-bold text-(--text-dark)">Users</h1>
          <p className="text-(--text-medium)">Manage user accounts and permissions</p>
        </div>
        <Button onClick={() => navigate('/users/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          New User
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Search users by name, email, or username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-9"
            />
          </div>
          <Button onClick={handleSearch} variant="outline">
            Search
          </Button>
        </div>
      </Card>

      {isPlatformAdmin ? (
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'client' | 'platform')}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="client">Client Users</TabsTrigger>
            <TabsTrigger value="platform">Platform Users</TabsTrigger>
          </TabsList>

          <TabsContent value="client" className="space-y-4">
            {renderUserContent()}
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
