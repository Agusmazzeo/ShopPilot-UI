import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { supplierService } from '@/services/supplier.service';
import { Supplier } from '@/models/supplier.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { SupplierTable } from '@/components/suppliers/SupplierTable';
import { Truck, Plus, Search } from 'lucide-react';

export default function SupplierList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId) {
      loadSuppliers();
    }
  }, [clientId, page]);

  const loadSuppliers = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      const result = await supplierService.list(clientId, page, pageSize);
      setSuppliers(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load suppliers', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!clientId) return;

    if (!searchQuery.trim()) {
      loadSuppliers();
      return;
    }

    // For now, filter locally since we don't have a search endpoint
    const filtered = suppliers.filter(
      (supplier) =>
        supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        supplier.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        supplier.phone?.includes(searchQuery)
    );
    setSuppliers(filtered);
    setTotal(filtered.length);
  };

  const handleDelete = async (supplierId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to delete this supplier?')) return;

    try {
      await supplierService.delete(clientId, supplierId);
      toast.success('Supplier deleted successfully');
      loadSuppliers();
    } catch (error: any) {
      toast.error('Failed to delete supplier', error.response?.data?.message);
    }
  };

  const handleView = (supplierId: string) => {
    navigate(`/suppliers/${supplierId}`);
  };

  const handleEdit = (supplierId: string) => {
    navigate(`/suppliers/${supplierId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Proveedores</h1>
          <p className="text-(--text-medium)">Gestioná tus proveedores</p>
        </div>
        <Button onClick={() => navigate('/suppliers/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar proveedor
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Buscar proveedores por nombre, email o teléfono..."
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

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Cargando proveedores...</p>
          </div>
        </div>
      ) : suppliers.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Truck className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron proveedores</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Intentá con otro término de búsqueda' : 'Comenzá agregando tu primer proveedor'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/suppliers/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Agregar proveedor
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          <SupplierTable
            suppliers={suppliers}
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
      )}
    </div>
  );
}
