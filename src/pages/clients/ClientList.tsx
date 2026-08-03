import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { isPlatformUser } from '@/lib/roles';
import { useToast } from '@/hooks/useToast';
import { clientService } from '@/services/client.service';
import { Client } from '@/models/client.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ClientTable } from '@/components/clients/ClientTable';
import { Building2, Plus } from 'lucide-react';

export default function ClientList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  // Only allow platform admins to access this page
  useEffect(() => {
    if (user && !isPlatformUser(user)) {
      toast.error('Access denied', 'Only platform administrators can manage clients');
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    loadClients();
  }, [page]);

  const loadClients = async () => {
    try {
      setLoading(true);
      const result = await clientService.list(page, pageSize);
      setClients(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load clients', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (clientId: string) => {
    if (!confirm('Are you sure you want to delete this client? This action cannot be undone.')) return;

    try {
      await clientService.delete(clientId);
      toast.success('Client deleted successfully');
      loadClients();
    } catch (error: any) {
      toast.error('Failed to delete client', error.response?.data?.message);
    }
  };

  const handleActivate = async (clientId: string) => {
    try {
      await clientService.activate(clientId);
      toast.success('Client activated successfully');
      loadClients();
    } catch (error: any) {
      toast.error('Failed to activate client', error.response?.data?.message);
    }
  };

  const handleDeactivate = async (clientId: string) => {
    if (!confirm('Are you sure you want to deactivate this client?')) return;

    try {
      await clientService.deactivate(clientId);
      toast.success('Client deactivated successfully');
      loadClients();
    } catch (error: any) {
      toast.error('Failed to deactivate client', error.response?.data?.message);
    }
  };

  const handleView = (clientId: string) => {
    navigate(`/clients/${clientId}`);
  };

  const handleEdit = (clientId: string) => {
    navigate(`/clients/${clientId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Clientes</h1>
          <p className="text-(--text-medium)">Gestioná todas las organizaciones</p>
        </div>
        <Button onClick={() => navigate('/clients/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar cliente
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Cargando clientes...</p>
          </div>
        </div>
      ) : clients.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Building2 className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron clientes</h3>
            <p className="text-(--text-medium) mb-4">
              Comenzá agregando tu primera organización
            </p>
            <Button onClick={() => navigate('/clients/new')} className="gap-2">
              <Plus className="h-4 w-4" />
              Agregar cliente
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <ClientTable
            clients={clients}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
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
      )}
    </div>
  );
}
