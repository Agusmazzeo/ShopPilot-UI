import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '@/services/product.service';
import { Product, ProductVariant } from '@/models/product.model';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Pencil,
  Plus,
  ChevronLeft,
  ChevronRight,
  Package,
  Tag,
  DollarSign,
  Boxes,
} from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { VariantForm } from '@/components/products/VariantForm';
import { canManageProducts } from '@/lib/roles';

function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

function StockPill({ quantity }: { quantity: number }) {
  if (quantity <= 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-600">
        Out of stock
      </span>
    );
  }
  if (quantity <= 5) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
        Low — {quantity} left
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
      In stock — {quantity}
    </span>
  );
}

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
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeVariantIndex, setActiveVariantIndex] = useState(0);

  const clientId = user?.clientId;
  const canWrite = canManageProducts(user);

  useEffect(() => {
    if (clientId) loadProduct();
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
      setActiveVariantIndex(0);
    } catch (error: any) {
      toast.error('Failed to delete variant', error.response?.data?.message);
    }
  };

  if (loading || !product) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-(--primary-blue)"></div>
      </div>
    );
  }

  const images = product.media ?? [];
  const activeImage = images[activeImageIndex];
  const activeVariant = variants[activeVariantIndex] ?? null;
  const hasMultipleVariants = variants.length > 1;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-sm text-(--text-medium) hover:text-(--text-dark) transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Products
        </button>
        {canWrite && (
          <Button onClick={() => navigate(`/products/${id}/edit`)} className="gap-2">
            <Pencil className="h-4 w-4" />
            Edit Product
          </Button>
        )}
      </div>

      {/* Hero: image + info */}
      <div className="bg-(--bg-surface) rounded-xl border border-(--border-color) overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
          {/* Image gallery */}
          <div className="bg-gray-50 border-r border-(--border-color) flex flex-col">
            {/* Main image */}
            <div className="flex-1 flex items-center justify-center p-4 min-h-[240px]">
              {activeImage ? (
                <img
                  src={activeImage.cdnUrl || activeImage.url}
                  alt={activeImage.altText ?? product.name}
                  className="max-h-48 max-w-full object-contain rounded"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-(--text-light)">
                  <Package className="h-16 w-16 opacity-20" />
                  <span className="text-xs">No image</span>
                </div>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 p-3 border-t border-(--border-color) flex-wrap">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImageIndex(i)}
                    className={`h-12 w-12 rounded border-2 overflow-hidden flex-shrink-0 transition-colors ${
                      i === activeImageIndex
                        ? 'border-(--primary-blue)'
                        : 'border-(--border-color) hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={img.cdnUrl || img.url}
                      alt={img.altText ?? `Image ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-(--text-dark) leading-tight">
                  {product.name}
                </h1>
                <p className="text-sm text-(--text-light) mt-0.5 font-mono">{product.code}</p>
              </div>
              <Badge
                variant={product.isActive ? 'default' : 'secondary'}
                className="shrink-0 mt-0.5"
              >
                {product.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>

            {product.description && (
              <div>
                <p className="text-sm font-medium text-(--text-medium) mb-1">Description</p>
                <p className="text-sm text-(--text-dark) leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quick stats from default/first variant */}
            {activeVariant && (
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-(--text-medium) mb-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">Price</span>
                  </div>
                  <p className="text-sm font-semibold text-(--text-dark)">
                    {formatCurrency(activeVariant.price)}
                  </p>
                </div>
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-(--text-medium) mb-1">
                    <Boxes className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">Stock</span>
                  </div>
                  <p className="text-sm font-semibold text-(--text-dark)">
                    {activeVariant.quantity}
                  </p>
                </div>
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-(--text-medium) mb-1">
                    <Tag className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">SKU</span>
                  </div>
                  <p className="text-sm font-semibold text-(--text-dark) truncate font-mono">
                    {activeVariant.sku || '—'}
                  </p>
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="flex gap-6 pt-2 border-t border-(--border-color)">
              <div>
                <p className="text-xs text-(--text-light) mb-0.5">Created</p>
                <p className="text-sm text-(--text-dark)">
                  {new Date(product.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-(--text-light) mb-0.5">Last updated</p>
                <p className="text-sm text-(--text-dark)">
                  {new Date(product.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Variants section */}
      <div className="bg-(--bg-surface) rounded-xl border border-(--border-color)">
        <div className="flex items-center justify-between px-6 py-4 border-b border-(--border-color)">
          <h2 className="text-sm font-semibold text-(--text-dark)">
            Variants
            <span className="ml-2 text-xs font-normal text-(--text-light)">
              {variants.length} total
            </span>
          </h2>
          <div className="flex items-center gap-3">
            {hasMultipleVariants && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveVariantIndex((i) => Math.max(0, i - 1))}
                  disabled={activeVariantIndex === 0}
                  className="h-7 w-7 flex items-center justify-center rounded border border-(--border-color) text-(--text-medium) hover:bg-(--bg-surface-2) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-(--text-medium) tabular-nums w-16 text-center">
                  {activeVariantIndex + 1} of {variants.length}
                </span>
                <button
                  onClick={() =>
                    setActiveVariantIndex((i) => Math.min(variants.length - 1, i + 1))
                  }
                  disabled={activeVariantIndex === variants.length - 1}
                  className="h-7 w-7 flex items-center justify-center rounded border border-(--border-color) text-(--text-medium) hover:bg-(--bg-surface-2) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {canWrite && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingVariant(null);
                  setShowAddVariantForm(true);
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add Variant
              </Button>
            )}
          </div>
        </div>

        {(showAddVariantForm || editingVariant !== null) && (
          <div className="px-6 py-4 border-b border-(--border-color)">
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
              onCancel={() => {
                setShowAddVariantForm(false);
                setEditingVariant(null);
              }}
            />
          </div>
        )}

        {variants.length === 0 ? (
          <div className="px-6 py-10 text-center text-(--text-light)">
            <Package className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No variants yet</p>
          </div>
        ) : activeVariant ? (
          <div className="px-6 py-5">
            {/* Variant header row */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-(--text-dark)">{activeVariant.name}</span>
                {activeVariant.isDefault && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-(--accent-light) text-(--primary-blue) font-medium">
                    Default
                  </span>
                )}
                <Badge variant={activeVariant.isActive ? 'default' : 'secondary'} className="text-xs">
                  {activeVariant.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <StockPill quantity={activeVariant.quantity} />
              </div>
              {canWrite && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowAddVariantForm(false);
                      setEditingVariant(activeVariant);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-500 hover:text-red-600 hover:border-red-300"
                    onClick={() => handleDeleteVariant(activeVariant.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>

            {/* Variant fields grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <div className="bg-(--bg-surface-2) rounded-lg p-3">
                <p className="text-xs text-(--text-light) mb-1">SKU</p>
                <p className="text-sm font-medium text-(--text-dark) font-mono truncate">
                  {activeVariant.sku || '—'}
                </p>
              </div>
              <div className="bg-(--bg-surface-2) rounded-lg p-3">
                <p className="text-xs text-(--text-light) mb-1">Price</p>
                <p className="text-sm font-medium text-(--text-dark)">
                  {formatCurrency(activeVariant.price)}
                </p>
              </div>
              {activeVariant.compareAtPrice != null && (
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <p className="text-xs text-(--text-light) mb-1">Compare at</p>
                  <p className="text-sm font-medium text-(--text-dark) line-through opacity-60">
                    {formatCurrency(activeVariant.compareAtPrice)}
                  </p>
                </div>
              )}
              {activeVariant.cost != null && (
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <p className="text-xs text-(--text-light) mb-1">Cost</p>
                  <p className="text-sm font-medium text-(--text-dark)">
                    {formatCurrency(activeVariant.cost)}
                  </p>
                </div>
              )}
              <div className="bg-(--bg-surface-2) rounded-lg p-3">
                <p className="text-xs text-(--text-light) mb-1">Quantity</p>
                <p className="text-sm font-medium text-(--text-dark)">{activeVariant.quantity}</p>
              </div>
              {activeVariant.weight != null && (
                <div className="bg-(--bg-surface-2) rounded-lg p-3">
                  <p className="text-xs text-(--text-light) mb-1">Weight</p>
                  <p className="text-sm font-medium text-(--text-dark)">
                    {activeVariant.weight} {activeVariant.weightUnit ?? ''}
                  </p>
                </div>
              )}
              <div className="bg-(--bg-surface-2) rounded-lg p-3">
                <p className="text-xs text-(--text-light) mb-1">Shipping</p>
                <p className="text-sm font-medium text-(--text-dark)">
                  {activeVariant.requiresShipping ? 'Required' : 'Not required'}
                </p>
              </div>
            </div>

            {/* Variant attributes */}
            {activeVariant.attributes && Object.keys(activeVariant.attributes).length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-(--text-light) mb-2">Attributes</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(activeVariant.attributes).map(([key, val]) => (
                    <span
                      key={key}
                      className="text-xs px-2.5 py-1 rounded-full border border-(--border-color) text-(--text-dark)"
                    >
                      <span className="text-(--text-medium)">{key}:</span> {String(val)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Variant dot indicators */}
        {hasMultipleVariants && (
          <div className="flex justify-center gap-1.5 pb-4">
            {variants.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveVariantIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeVariantIndex
                    ? 'w-4 bg-(--primary-blue)'
                    : 'w-1.5 bg-gray-200 hover:bg-gray-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
