import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '@/services/product.service';
import { Product, ProductVariant } from '@/models/product.model';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { VariantTable } from '@/components/products/VariantTable';
import { VariantForm } from '@/components/products/VariantForm';
import { canManageProducts } from '@/lib/roles';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [showAddVariantForm, setShowAddVariantForm] = useState(false);

  const clientId = user?.clientId;
  const canWrite = canManageProducts(user);

  useEffect(() => {
    if (clientId) {
      loadProduct();
    }
  }, [id, clientId]);

  const loadProduct = async () => {
    if (!clientId) return;
    try {
      const data = await productService.get(clientId, id!);
      setProduct(data);
      const variantData = await productService.listVariants(clientId, id!);
      setVariants(variantData);
    } catch (error: any) {
      toast.error('Failed to load product', error.response?.data?.message);
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const reloadVariants = async () => {
    if (!clientId || !id) return;
    const updated = await productService.listVariants(clientId, id);
    setVariants(updated);
  };

  const handleDeleteVariant = async (variantId: string) => {
    if (!clientId || !confirm('Delete this variant?')) return;
    try {
      await productService.deleteVariant(clientId, variantId);
      toast.success('Variant deleted');
      setVariants((prev) => prev.filter((v) => v.id !== variantId));
    } catch (error: any) {
      toast.error('Failed to delete variant', error.response?.data?.message);
    }
  };

  const handleCancelVariantForm = () => {
    setShowAddVariantForm(false);
    setEditingVariant(null);
  };

  if (loading || !product) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading...</p>
        </div>
      </div>
    );
  }

  const images = product.media ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/products')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-(--text-dark)">{product.name}</h1>
            <p className="text-(--text-medium)">{product.code}</p>
          </div>
        </div>
        {canWrite && (
          <Button onClick={() => navigate(`/products/${id}/edit`)}>
            <Pencil className="h-4 w-4" />
            Edit Product
          </Button>
        )}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="variants">Variants ({variants.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-(--text-medium) mb-2">Status</h3>
                <Badge variant={product.isActive ? 'default' : 'secondary'}>
                  {product.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div>
                <h3 className="text-sm font-medium text-(--text-medium) mb-2">Description</h3>
                <p className="text-(--text-dark)">{product.description || 'No description'}</p>
              </div>

              {images.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Images</h3>
                  <div className="flex flex-wrap gap-3">
                    {images.map((pm) => (
                      <img
                        key={pm.id}
                        src={pm.cdnUrl || pm.url}
                        alt={pm.altText ?? `Product image`}
                        className="h-24 w-24 object-cover rounded border border-(--border-color)"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-1">Created</h3>
                  <p className="text-(--text-dark)">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-1">Last Updated</h3>
                  <p className="text-(--text-dark)">
                    {new Date(product.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="variants">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-(--text-dark)">Product Variants</h2>
              {canWrite && (
                <Button size="sm" onClick={() => setShowAddVariantForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Variant
                </Button>
              )}
            </div>

            {(showAddVariantForm || editingVariant !== null) && (
              <VariantForm
                initial={editingVariant ?? undefined}
                onSave={async (data) => {
                  if (!clientId || !id) return;
                  if (editingVariant) {
                    await productService.updateVariant(clientId, editingVariant.id, {
                      sku: data.sku,
                      name: data.name,
                      price: data.price,
                      compareAtPrice: data.compareAtPrice ?? null,
                      cost: data.cost ?? null,
                      quantity: data.quantity,
                      weight: data.weight ?? null,
                      weightUnit: data.weightUnit,
                      requiresShipping: data.requiresShipping,
                      isDefault: data.isDefault,
                      isActive: data.isActive,
                    });
                    toast.success('Variant updated');
                  } else {
                    await productService.createVariant(clientId, id, {
                      sku: data.sku,
                      name: data.name,
                      price: data.price,
                      compareAtPrice: data.compareAtPrice,
                      cost: data.cost,
                      quantity: data.quantity,
                      weight: data.weight,
                      weightUnit: data.weightUnit,
                      requiresShipping: data.requiresShipping,
                      isDefault: data.isDefault,
                    });
                    toast.success('Variant added');
                  }
                  setShowAddVariantForm(false);
                  setEditingVariant(null);
                  await reloadVariants();
                }}
                onCancel={handleCancelVariantForm}
              />
            )}

            <div className="mt-4">
              <VariantTable
                variants={variants}
                onEdit={canWrite ? setEditingVariant : undefined}
                onDelete={canWrite ? handleDeleteVariant : undefined}
              />
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
