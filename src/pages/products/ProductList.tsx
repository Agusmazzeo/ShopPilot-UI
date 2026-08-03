import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { productService } from '@/services/product.service';
import { Product } from '@/models/product.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductTable } from '@/components/products/ProductTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Package, Plus, Search, SlidersHorizontal, ArrowDownUp } from 'lucide-react';
import { canManageProducts } from '@/lib/roles';
import { useShopStore } from '@/stores/shop.store';

export default function ProductList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { selectedShopId, shops } = useShopStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const pageSize = 20;

  const clientId = user?.clientId;
  const canWrite = canManageProducts(user);

  const loadProducts = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const result = await productService.list(clientId, selectedShopId ?? undefined, page, pageSize);
      setProducts(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Error al cargar productos', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  }, [clientId, selectedShopId, page]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleDelete = async (productId: string) => {
    if (!clientId || !confirm('¿Eliminar este producto?')) return;
    try {
      await productService.delete(clientId, productId);
      toast.success('Producto eliminado');
      loadProducts();
    } catch (error: any) {
      toast.error('Error al eliminar producto', error.response?.data?.message);
    }
  };

  const handleNewProduct = () => {
    const defaultShopId = selectedShopId ?? shops[0]?.id ?? '';
    navigate(`/products/new${defaultShopId ? `?shopId=${defaultShopId}` : ''}`);
  };

  const handleToggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleToggleAll = () => {
    setSelected((prev) =>
      prev.size === products.length ? new Set() : new Set(products.map((p) => p.id))
    );
  };

  const filtered = searchQuery
    ? products.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.code?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : products;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Productos"
        actions={
          canWrite ? (
            <>
              <Button variant="outline" size="sm">Organizar</Button>
              <Button variant="outline" size="sm">
                <span>↓</span> Exportar e importar
              </Button>
              <Button
                onClick={handleNewProduct}
                size="sm"
                className="gap-1"
              >
                <Plus className="h-4 w-4" />
                Agregar producto
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Search + filter bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
          <Input
            placeholder="Buscar por nombre, SKU o tags"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5">
          <SlidersHorizontal className="h-4 w-4" /> Filtrar
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5">
          <ArrowDownUp className="h-4 w-4" /> Mayor precio
        </Button>
      </div>

      {/* Count */}
      <p className="text-sm text-(--text-medium)">{total} productos</p>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-(--primary-blue)"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-(--border-color) rounded-lg p-16 text-center">
          <Package className="h-12 w-12 mx-auto text-(--text-light) mb-4" />
          <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron productos</h3>
          <p className="text-(--text-medium) mb-4">
            {canWrite ? 'Comenzá agregando tu primer producto' : 'Esta tienda no tiene productos aún'}
          </p>
          {canWrite && (
            <Button onClick={handleNewProduct} className="gap-2">
              <Plus className="h-4 w-4" /> Agregar producto
            </Button>
          )}
        </div>
      ) : (
        <>
          <ProductTable
            products={filtered}
            selected={selected}
            onToggleSelect={handleToggleSelect}
            onToggleAll={handleToggleAll}
            onDelete={canWrite ? handleDelete : undefined}
          />

          {total > pageSize && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-(--text-medium)">
                Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} de {total}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
                  Anterior
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page * pageSize >= total}>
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
