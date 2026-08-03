import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { productService } from '@/services/product.service';
import { uploadService } from '@/services/upload.service';
import { Product, ProductVariant, ProductMedia } from '@/models/product.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VariantForm } from '@/components/products/VariantForm';
import { canManageProducts } from '@/lib/roles';
import {
  ArrowLeft, Plus, Loader2, X, GripVertical, Eye, EyeOff,
  History, Package,
} from 'lucide-react';
import {
  DndContext, DragEndEvent, PointerSensor, useSensor, useSensors, closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext, arrayMove, rectSortingStrategy, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// ─── Helpers ────────────────────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-(--border-color) rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-(--border-color)">
        <h4 className="text-sm font-semibold text-(--text-dark)">{title}</h4>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function FieldGroup({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-(--text-dark)">{label}</Label>
      {children}
      {hint && <p className="text-xs text-(--text-light)">{hint}</p>}
    </div>
  );
}

function PriceInput({
  label, name, value, onChange, hint, disabled,
}: {
  label: string; name: string; value: string;
  onChange: (v: string) => void; hint?: string; disabled?: boolean;
}) {
  return (
    <FieldGroup label={label} hint={hint}>
      <div className="flex items-center border border-(--border-color) rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-(--primary-blue)">
        <span className="px-3 py-2 text-sm text-(--text-medium) bg-(--bg-surface-2) border-r border-(--border-color)">$</span>
        <input
          type="number"
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          step="0.01"
          disabled={disabled}
          className="flex-1 px-3 py-2 text-sm outline-none bg-white disabled:opacity-60"
        />
      </div>
    </FieldGroup>
  );
}

// Reuse sortable image from ProductForm pattern
function SortableImage({
  id, url, onRemove,
}: { id: string; url: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div ref={setNodeRef} style={style} className="flex-shrink-0 group">
      <div className="relative h-24 w-24">
        <img src={url} alt="" className="h-full w-full object-cover rounded-lg border border-(--border-color)" />
        <div
          {...attributes} {...listeners}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing bg-black/10 rounded-lg transition-opacity"
        >
          <GripVertical className="h-5 w-5 text-white drop-shadow" />
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="absolute -top-2 -right-2 z-10 bg-white border border-(--border-color) rounded-full p-0.5 shadow-sm hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="h-3 w-3 text-(--danger)" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canWrite = canManageProducts(user);
  const clientId = user?.clientId ?? '';

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // ── Form state ──
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [promoPrice, setPromoPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stockInfinite, setStockInfinite] = useState(true);
  const [stock, setStock] = useState('0');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [weight, setWeight] = useState('');
  const [depth, setDepth] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [productType, setProductType] = useState<'fisico' | 'digital'>('fisico');
  const [visibility, setVisibility] = useState<'visible' | 'oculto'>('visible');
  const [freeShipping, setFreeShipping] = useState(false);
  const [images, setImages] = useState<ProductMedia[]>([]);
  const [showAddVariant, setShowAddVariant] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  // ── Load ──
  useEffect(() => {
    if (clientId && id) load();
  }, [clientId, id]);

  const load = async () => {
    if (!clientId || !id) return;
    try {
      setLoading(true);
      const [p, vs] = await Promise.all([
        productService.get(clientId, id),
        productService.listVariants(clientId, id),
      ]);
      setProduct(p);
      setVariants(vs);
      populateForm(p, vs);
    } catch (e: any) {
      toast.error('Error al cargar el producto', e.response?.data?.message);
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const populateForm = (p: Product, vs: ProductVariant[]) => {
    setName(p.name);
    setDescription(p.description ?? '');
    setImages(p.media ?? []);
    setVisibility(p.isActive ? 'visible' : 'oculto');
    setProductType((p.metadata?.productType as 'fisico' | 'digital') ?? 'fisico');
    setBarcode(p.metadata?.barcode ?? '');
    setDepth(String(p.metadata?.dimensions?.depth ?? ''));
    setWidth(String(p.metadata?.dimensions?.width ?? ''));
    setHeight(String(p.metadata?.dimensions?.height ?? ''));

    const def = vs.find((v) => v.isDefault) ?? vs[0];
    if (def) {
      setPrice(def.price != null ? String(def.price) : '');
      setPromoPrice(def.compareAtPrice != null ? String(def.compareAtPrice) : '');
      setCost(def.cost != null ? String(def.cost) : '');
      const isInfinite = def.quantity == null || def.quantity < 0;
      setStockInfinite(isInfinite);
      setStock(isInfinite ? '0' : String(def.quantity));
      setSku(def.sku ?? '');
      setWeight(def.weight != null ? String(def.weight) : '');
      setFreeShipping(def.requiresShipping === false);
    }
  };

  // ── Image handlers ──
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length || !clientId || !id) return;
    setUploadingImage(true);
    try {
      for (const file of files) {
        const media = await uploadService.uploadProductMedia(clientId, id, file);
        setImages((prev) => [...prev, media]);
      }
    } catch (err: any) {
      toast.error('Error al subir imagen', err.response?.data?.message);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = async (mediaId: string) => {
    if (!clientId || !id) return;
    try {
      await productService.deleteMedia(clientId, id, mediaId);
      setImages((prev) => prev.filter((m) => m.id !== mediaId));
    } catch (err: any) {
      toast.error('Error al eliminar imagen', err.response?.data?.message);
    }
  };

  const handleImageDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setImages((prev) => {
        const oldIdx = prev.findIndex((m) => m.id === active.id);
        const newIdx = prev.findIndex((m) => m.id === over.id);
        return arrayMove(prev, oldIdx, newIdx);
      });
    }
  };

  // ── Save ──
  const handleSave = async () => {
    if (!clientId || !id) return;
    setSaving(true);
    try {
      const def = variants.find((v) => v.isDefault) ?? variants[0];

      await productService.update(clientId, id, {
        name: name.trim(),
        description: description.trim() || undefined,
        isActive: visibility === 'visible',
        metadata: {
          ...(product?.metadata ?? {}),
          productType,
          barcode: barcode || undefined,
          dimensions: {
            depth: depth ? parseFloat(depth) : undefined,
            width: width ? parseFloat(width) : undefined,
            height: height ? parseFloat(height) : undefined,
          },
        },
      });

      if (def) {
        await productService.updateVariant(clientId, def.id, {
          price: price ? parseFloat(price) : undefined,
          compareAtPrice: promoPrice ? parseFloat(promoPrice) : null,
          cost: cost ? parseFloat(cost) : null,
          quantity: stockInfinite ? -1 : parseInt(stock, 10),
          sku: sku || undefined,
          weight: weight ? parseFloat(weight) : null,
          requiresShipping: !freeShipping,
        });
      }

      toast.success('Producto guardado');
      await load();
    } catch (e: any) {
      toast.error('Error al guardar', e.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  const reloadVariants = async () => {
    if (!clientId || !id) return;
    const vs = await productService.listVariants(clientId, id);
    setVariants(vs);
  };

  const handleDeleteVariant = async (variantId: string) => {
    if (!clientId || !confirm('¿Eliminar esta variante?')) return;
    try {
      await productService.deleteVariant(clientId, variantId);
      toast.success('Variante eliminada');
      setVariants((prev) => prev.filter((v) => v.id !== variantId));
    } catch (e: any) {
      toast.error('Error al eliminar variante', e.response?.data?.message);
    }
  };

  // ── Derived ──
  const margin =
    price && cost
      ? Math.round(((parseFloat(price) - parseFloat(cost)) / parseFloat(price)) * 100)
      : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-(--primary-blue)" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-0">
      {/* ── Top header ── */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-sm text-(--text-medium) hover:text-(--text-dark) transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Productos
        </button>
        <h1 className="text-xl font-bold text-(--text-dark) truncate max-w-md">{name || 'Producto'}</h1>
        <div className="w-24" /> {/* spacer */}
      </div>

      {/* ── 2-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-4">

          {/* Nombre y descripción */}
          <SectionCard title="Nombre y descripción">
            <div className="space-y-4">
              <FieldGroup label="Nombre">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre del producto"
                  disabled={!canWrite}
                />
              </FieldGroup>
              <FieldGroup label="Descripción">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describí tu producto..."
                  rows={5}
                  disabled={!canWrite}
                  className="w-full px-3 py-2 text-sm border border-(--border-color) rounded-md outline-none resize-y focus:ring-1 focus:ring-(--primary-blue) text-(--text-dark) placeholder:text-(--text-light) disabled:opacity-60"
                />
              </FieldGroup>
            </div>
          </SectionCard>

          {/* Fotos y video */}
          <SectionCard title="Fotos y video">
            <div className="space-y-3">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleImageDragEnd}>
                <SortableContext items={images.map((m) => m.id)} strategy={rectSortingStrategy}>
                  <div className="flex flex-wrap gap-3">
                    {images.map((img) => (
                      <SortableImage
                        key={img.id}
                        id={img.id}
                        url={img.cdnUrl || img.url}
                        onRemove={() => handleRemoveImage(img.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {canWrite && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="flex items-center gap-2 px-4 py-2 text-sm border border-dashed border-(--border-strong) rounded-lg text-(--text-medium) hover:bg-(--bg-surface-2) transition-colors disabled:opacity-50"
                  >
                    {uploadingImage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Subir fotos
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </>
              )}
              <p className="text-xs text-(--text-light)">
                Tamaño mínimo recomendado: 1280px · Formatos: WEBP, PNG, JPEG
              </p>
            </div>
          </SectionCard>

          {/* Precios */}
          <SectionCard title="Precios">
            <div className="grid grid-cols-2 gap-4">
              <PriceInput label="Precio de venta" name="price" value={price} onChange={setPrice} disabled={!canWrite} />
              <PriceInput label="Precio promocional" name="promoPrice" value={promoPrice} onChange={setPromoPrice} disabled={!canWrite} />
              <PriceInput
                label="Costo"
                name="cost"
                value={cost}
                onChange={setCost}
                hint="De uso interno, tus clientes no lo verán."
                disabled={!canWrite}
              />
              {margin !== null && (
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-(--text-dark)">Margen de ganancia</Label>
                  <div className="flex items-center h-9 px-3 rounded-md bg-(--bg-surface-2) border border-(--border-color)">
                    <span className={`text-sm font-medium ${margin >= 0 ? 'text-emerald-600' : 'text-(--danger)'}`}>
                      {margin}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </SectionCard>

          {/* Tipo de producto */}
          <SectionCard title="Tipo de producto">
            <div className="flex gap-4">
              {(['fisico', 'digital'] as const).map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="productType"
                    value={type}
                    checked={productType === type}
                    onChange={() => setProductType(type)}
                    disabled={!canWrite}
                    className="accent-(--primary-blue)"
                  />
                  <span className="text-sm text-(--text-dark) capitalize">
                    {type === 'fisico' ? 'Físico' : 'Digital / servicio'}
                  </span>
                </label>
              ))}
            </div>
          </SectionCard>

          {/* Inventario */}
          <SectionCard title="Inventario">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stockInfinite}
                    onChange={(e) => setStockInfinite(e.target.checked)}
                    disabled={!canWrite}
                    className="accent-(--primary-blue)"
                  />
                  <span className="text-sm text-(--text-dark)">Infinito</span>
                </label>
                {!stockInfinite && (
                  <Input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-28"
                    min="0"
                    disabled={!canWrite}
                  />
                )}
              </div>
              <button
                type="button"
                className="flex items-center gap-1.5 text-xs text-(--primary-blue) hover:underline"
              >
                <History className="h-3.5 w-3.5" />
                Ver historial de stock
              </button>
            </div>
          </SectionCard>

          {/* Códigos */}
          <SectionCard title="Códigos">
            <div className="grid grid-cols-2 gap-4">
              <FieldGroup
                label="SKU"
                hint="Código interno para rastrear tus productos con variantes."
              >
                <Input
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-001"
                  disabled={!canWrite}
                />
              </FieldGroup>
              <FieldGroup
                label="Código de barras"
                hint="13 números para identificar el producto."
              >
                <Input
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="0000000000000"
                  disabled={!canWrite}
                />
              </FieldGroup>
            </div>
          </SectionCard>

          {/* Peso y dimensiones */}
          <SectionCard title="Peso y dimensiones">
            <p className="text-xs text-(--text-light) mb-3">
              Ingresá los datos para calcular el costo de envío y mostrar los medios de envío en tu tienda.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FieldGroup label="Peso">
                <div className="flex items-center border border-(--border-color) rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-(--primary-blue)">
                  <input
                    type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
                    placeholder="0.00" step="0.01" disabled={!canWrite}
                    className="flex-1 px-2 py-2 text-sm outline-none w-0 min-w-0 disabled:opacity-60"
                  />
                  <span className="px-2 text-xs text-(--text-light) bg-(--bg-surface-2) border-l border-(--border-color) py-2">kg</span>
                </div>
              </FieldGroup>
              {[
                { label: 'Profundidad', value: depth, setter: setDepth },
                { label: 'Ancho', value: width, setter: setWidth },
                { label: 'Alto', value: height, setter: setHeight },
              ].map(({ label, value, setter }) => (
                <FieldGroup key={label} label={label}>
                  <div className="flex items-center border border-(--border-color) rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-(--primary-blue)">
                    <input
                      type="number" value={value} onChange={(e) => setter(e.target.value)}
                      placeholder="0" disabled={!canWrite}
                      className="flex-1 px-2 py-2 text-sm outline-none w-0 min-w-0 disabled:opacity-60"
                    />
                    <span className="px-2 text-xs text-(--text-light) bg-(--bg-surface-2) border-l border-(--border-color) py-2">cm</span>
                  </div>
                </FieldGroup>
              ))}
            </div>
          </SectionCard>

          {/* Variantes */}
          <SectionCard title="Variantes">
            <div className="space-y-3">
              {variants.length === 0 ? (
                <div className="text-center py-6">
                  <Package className="h-8 w-8 mx-auto mb-2 text-(--text-light) opacity-40" />
                  <p className="text-sm text-(--text-medium)">Sin variantes aún</p>
                  <p className="text-xs text-(--text-light)">Combiná color + tamaño + material, etc.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between p-3 bg-(--bg-surface-2) rounded-lg border border-(--border-color)"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-(--text-dark)">{v.name}</span>
                        {v.isDefault && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-(--accent-light) text-(--primary-blue)">
                            Principal
                          </span>
                        )}
                        <span className="text-sm text-(--text-medium)">
                          {v.quantity != null && v.quantity >= 0 ? `${v.quantity} en stock` : '∞'}
                        </span>
                      </div>
                      {canWrite && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => { setShowAddVariant(false); setEditingVariant(v); }}
                            className="text-xs text-(--primary-blue) hover:underline px-2"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVariant(v.id)}
                            className="text-xs text-(--danger) hover:underline px-2"
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Variant form (add or edit) */}
              {(showAddVariant || editingVariant) && (
                <div className="border border-(--border-color) rounded-lg p-4 bg-white">
                  <VariantForm
                    initial={editingVariant ?? undefined}
                    onSave={async (data) => {
                      if (!clientId || !id) return;
                      if (editingVariant) {
                        await productService.updateVariant(clientId, editingVariant.id, {
                          sku: data.sku, name: data.name, price: data.price,
                          compareAtPrice: data.compareAtPrice ?? null,
                          cost: data.cost ?? null, quantity: data.quantity,
                          weight: data.weight ?? null, weightUnit: data.weightUnit,
                          requiresShipping: data.requiresShipping,
                          isDefault: data.isDefault, isActive: data.isActive,
                        });
                        toast.success('Variante actualizada');
                      } else {
                        await productService.createVariant(clientId, id, {
                          sku: data.sku, name: data.name, price: data.price,
                          compareAtPrice: data.compareAtPrice,
                          cost: data.cost, quantity: data.quantity,
                          weight: data.weight, weightUnit: data.weightUnit,
                          requiresShipping: data.requiresShipping, isDefault: data.isDefault,
                        });
                        toast.success('Variante agregada');
                      }
                      setShowAddVariant(false);
                      setEditingVariant(null);
                      await reloadVariants();
                    }}
                    onCancel={() => { setShowAddVariant(false); setEditingVariant(null); }}
                  />
                </div>
              )}

              {canWrite && !showAddVariant && !editingVariant && (
                <button
                  type="button"
                  onClick={() => setShowAddVariant(true)}
                  className="flex items-center gap-2 text-sm text-(--primary-blue) hover:underline"
                >
                  <Plus className="h-4 w-4" /> Agregar variantes
                </button>
              )}
            </div>
          </SectionCard>
        </div>

        {/* ── RIGHT SIDEBAR ── */}
        <div className="space-y-4">

          {/* Visibilidad */}
          <SectionCard title="Visibilidad">
            <div className="space-y-1">
              <p className="text-xs text-(--text-light) mb-3">Definí cómo aparece el producto en la tienda.</p>
              {(
                [
                  { value: 'visible', label: 'Visible', desc: 'Aparece en la tienda y buscadores.', Icon: Eye },
                  { value: 'oculto', label: 'Oculto', desc: 'No aparece en la tienda ni en buscadores.', Icon: EyeOff },
                ] as const
              ).map(({ value, label, desc, Icon }) => (
                <label
                  key={value}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    visibility === value
                      ? 'border-(--primary-blue) bg-(--accent-light)'
                      : 'border-(--border-color) hover:bg-(--bg-surface-2)'
                  }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={value}
                    checked={visibility === value}
                    onChange={() => setVisibility(value)}
                    disabled={!canWrite}
                    className="mt-0.5 accent-(--primary-blue)"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-(--text-medium)" />
                      <span className="text-sm font-medium text-(--text-dark)">{label}</span>
                    </div>
                    <p className="text-xs text-(--text-light) mt-0.5">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </SectionCard>

          {/* Envío */}
          <SectionCard title="Envío">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={freeShipping}
                onChange={(e) => setFreeShipping(e.target.checked)}
                disabled={!canWrite}
                className="accent-(--primary-blue)"
              />
              <span className="text-sm text-(--text-dark)">Este producto tiene envío gratis</span>
            </label>
          </SectionCard>

          {/* Metadata info */}
          <SectionCard title="Información">
            <div className="space-y-2 text-xs text-(--text-light)">
              <div className="flex justify-between">
                <span>Código</span>
                <span className="font-mono text-(--text-dark)">{product?.code || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span>Creado</span>
                <span>{product ? new Date(product.createdAt).toLocaleDateString('es-AR') : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span>Actualizado</span>
                <span>{product ? new Date(product.updatedAt).toLocaleDateString('es-AR') : '—'}</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* ── Sticky bottom action bar ── */}
      {canWrite && (
        <div className="sticky bottom-0 bg-white border-t border-(--border-color) -mx-6 px-6 py-4 mt-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => navigate('/products')} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      )}
    </div>
  );
}
