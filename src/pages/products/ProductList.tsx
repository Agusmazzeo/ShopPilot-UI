import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { productService } from '@/services/product.service';
import { shopService } from '@/services/shop.service';
import { Product } from '@/models/product.model';
import { Shop } from '@/models/shop.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ProductTable } from '@/components/products/ProductTable';
import { Package, Plus, Search } from 'lucide-react';
import { isClientAdmin, canManageProducts } from '@/lib/roles';

export default function ProductList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;
  const canWrite = canManageProducts(user);

  // Load available shops based on role
  useEffect(() => {
    if (!clientId) return;
    const loadShops = async () => {
      try {
        const result = isClientAdmin(user)
          ? await shopService.list(clientId, 1, 100)
          : await shopService.listMine(clientId);
        setShops(result.data);

        // Pre-select from URL param or first shop
        const preselected = searchParams.get('shopId');
        const found = result.data.find((s) => s.id === preselected);
        setSelectedShopId(found?.id ?? result.data[0]?.id ?? '');
      } catch {
        toast.error('Failed to load shops');
      }
    };
    loadShops();
  }, [clientId]);

  // Load products when selected shop changes
  const loadProducts = useCallback(async () => {
    if (!clientId || !selectedShopId) return;
    setLoading(true);
    try {
      const result = await productService.list(clientId, selectedShopId, page, pageSize);
      setProducts(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load products', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  }, [clientId, selectedShopId, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async (productId: string) => {
    if (!clientId || !confirm('Delete this product?')) return;
    try {
      await productService.delete(clientId, productId);
      toast.success('Product deleted successfully');
      loadProducts();
    } catch (error: any) {
      toast.error('Failed to delete product', error.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Products</h1>
          {!canWrite && (
            <span className="inline-block mt-1 text-xs bg-gray-100 text-(--text-medium) px-2 py-0.5 rounded-full">
              View only
            </span>
          )}
        </div>
        {canWrite && selectedShopId && (
          <Button onClick={() => navigate('/products/new')} className="gap-2">
            <Plus className="h-4 w-4" />
            New Product
          </Button>
        )}
      </div>

      {/* Shop selector */}
      {shops.length > 0 && (
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-(--text-medium)">Shop:</label>
          <select
            value={selectedShopId}
            onChange={(e) => {
              setSelectedShopId(e.target.value);
              setPage(1);
            }}
            className="border border-(--border-color) rounded-lg px-3 py-1.5 text-sm bg-(--bg-surface)"
          >
            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {shop.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {shops.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <p className="text-(--text-medium)">No shops available.</p>
        </Card>
      )}

      {selectedShopId && (
        <>
          <Card className="p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : products.length === 0 ? (
            <Card className="p-12">
              <div className="text-center">
                <Package className="h-12 w-12 mx-auto text-(--text-light) mb-4" />
                <h3 className="text-lg font-medium text-(--text-dark) mb-2">No products found</h3>
                <p className="text-(--text-medium) mb-4">
                  {canWrite ? 'Get started by creating your first product' : 'No products in this shop yet'}
                </p>
                {canWrite && (
                  <Button onClick={() => navigate('/products/new')} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Product
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <>
              <ProductTable
                products={products.filter(
                  (p) => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase())
                )}
                onView={(id) => navigate(`/products/${id}`)}
                onEdit={canWrite ? (id) => navigate(`/products/${id}/edit`) : undefined}
                onDelete={canWrite ? handleDelete : undefined}
              />

              {total > pageSize && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-(--text-medium)">
                    Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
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
          )}
        </>
      )}
    </div>
  );
}
