import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { canManageShops } from '@/lib/roles';
import { useToast } from '@/hooks/useToast';
import { shopService } from '@/services/shop.service';
import { Shop } from '@/models/shop.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ShopTable } from '@/components/shops/ShopTable';
import { Store, Plus, Search } from 'lucide-react';

export default function ShopList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;
  const canManage = canManageShops(user);

  useEffect(() => {
    if (clientId) {
      loadShops();
    }
  }, [clientId, page]);

  const loadShops = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      const result = await shopService.list(clientId, page, pageSize);
      setShops(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load shops', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      loadShops();
      return;
    }

    // Filter shops locally by name or address
    const filtered = shops.filter(
      (shop) =>
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.address?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setShops(filtered);
  };

  const handleDelete = async (shopId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to delete this shop?')) return;

    try {
      await shopService.delete(clientId, shopId);
      toast.success('Shop deleted successfully');
      loadShops();
    } catch (error: any) {
      toast.error('Failed to delete shop', error.response?.data?.message);
    }
  };

  const handleView = (shopId: string) => {
    navigate(`/shops/${shopId}`);
  };

  const handleEdit = (shopId: string) => {
    navigate(`/shops/${shopId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Tiendas</h1>
          <p className="text-(--text-medium)">Gestioná tus tiendas</p>
        </div>
        {canManage && (
          <Button onClick={() => navigate('/shops/new')} className="gap-2">
            <Plus className="h-4 w-4" />
            Agregar tienda
          </Button>
        )}
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Buscar tiendas por nombre o dirección..."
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
            <p className="text-(--text-medium)">Cargando tiendas...</p>
          </div>
        </div>
      ) : shops.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Store className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron tiendas</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Intentá con otro término de búsqueda' : 'Comenzá agregando tu primera tienda'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/shops/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Agregar tienda
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          <ShopTable
            shops={shops}
            onView={handleView}
            onEdit={canManage ? handleEdit : undefined}
            onDelete={canManage ? handleDelete : undefined}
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
