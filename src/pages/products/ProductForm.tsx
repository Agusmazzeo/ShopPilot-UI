import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { productService } from '@/services/product.service';
import { ProductMedia } from '@/models/product.model';
import { uploadService } from '@/services/upload.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, ArrowLeft, X, GripVertical, Loader2 } from 'lucide-react';
import { shopService } from '@/services/shop.service';
import { Shop } from '@/models/shop.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface VariantOption {
  id: string;  // variant ID or form index as string
  name: string;
}

interface SortableImageProps {
  id: string;
  url: string;
  altText?: string | null;
  onRemove: () => void;
  variants?: VariantOption[];
  assignedVariantId?: string | null;
  onVariantChange?: (variantId: string | null) => void;
}

function SortableImage({ id, url, altText, onRemove, variants, assignedVariantId, onVariantChange }: SortableImageProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex-shrink-0 group">
      <div className="relative h-24 w-24">
        <img
          src={url}
          alt={altText ?? 'Product image'}
          className="h-full w-full object-cover rounded-lg border border-(--border-color)"
        />
        <div
          {...attributes}
          {...listeners}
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
      {variants && variants.length > 0 && onVariantChange && (
        <select
          value={assignedVariantId ?? ''}
          onChange={(e) => onVariantChange(e.target.value || null)}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 w-24 text-xs border border-(--border-color) rounded px-1 py-0.5 bg-white text-(--text-dark)"
        >
          <option value="">All</option>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      )}
    </div>
  );
}

const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().optional(),
  name: z.string().min(1, 'Variant name is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  compareAtPrice: z.number().min(0).optional(),
  cost: z.number().min(0).optional(),
  quantity: z.number().int().min(0, 'Quantity must be non-negative'),
  weight: z.number().min(0).optional(),
  weightUnit: z.string().optional(),
  requiresShipping: z.boolean().default(false),
  attributes: z.record(z.any()).optional(),
  isDefault: z.boolean(),
  isActive: z.boolean().default(true),
  _deleted: z.boolean().default(false),
});

const productSchema = z.object({
  shopId: z.string().min(1, 'Shop is required'),
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  code: z.string().optional(),
  // Base pricing used when no variants are added
  price: z.number().min(0).default(0),
  cost: z.number().min(0).optional(),
  quantity: z.number().int().min(0).default(0),
  variants: z.array(variantSchema).default([]),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const [existingMedia, setExistingMedia] = useState<ProductMedia[]>([]);
  // In create mode: holds local File objects + object URLs (not yet uploaded to Spaces).
  // Upload happens at submit time, preserving order.
  const [pendingMedia, setPendingMedia] = useState<{ id: string; file: File; previewUrl: string; variantFormIndex: number | null }[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const addImageInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!id;

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const clientId = user?.clientId;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      shopId: '',
      name: '',
      description: '',
      code: '',
      price: 0,
      cost: undefined,
      quantity: 0,
      variants: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants',
  });

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadProduct();
    }
  }, [isEdit, clientId, id]);

  // Revoke object URLs when the component unmounts to avoid memory leaks
  useEffect(() => {
    return () => {
      pendingMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  useEffect(() => {
    if (clientId) {
      shopService.list(clientId, 1, 100).then((result) => setShops(result.data)).catch(() => {});
    }
  }, [clientId]);

  const loadProduct = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const product = await productService.get(clientId, id);
      setValue('shopId', product.shopId);
      setValue('name', product.name);
      setValue('description', product.description || '');
      setValue('code', product.code);
      setExistingMedia(product.media ?? []);

      const variantsData = await productService.listVariants(clientId, id);
      setValue(
        'variants',
        variantsData.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: v.name,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? undefined,
          cost: v.cost ?? undefined,
          quantity: v.quantity,
          weight: v.weight ?? undefined,
          weightUnit: v.weightUnit || '',
          requiresShipping: v.requiresShipping ?? false,
          isDefault: v.isDefault,
          isActive: v.isActive,
          _deleted: false,
        }))
      );
    } catch (error: any) {
      toast.error('Failed to load product', error.response?.data?.message);
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await productService.update(clientId, id, {
          name: data.name,
          description: data.description,
          code: data.code,
        });

        for (const v of data.variants) {
          if (v._deleted && v.id) {
            await productService.deleteVariant(clientId, v.id);
          } else if (v.id) {
            await productService.updateVariant(clientId, v.id, {
              sku: v.sku,
              name: v.name,
              price: v.price,
              compareAtPrice: v.compareAtPrice ?? null,
              cost: v.cost ?? null,
              quantity: v.quantity,
              weight: v.weight ?? null,
              weightUnit: v.weightUnit,
              requiresShipping: v.requiresShipping,
              isDefault: v.isDefault,
              isActive: v.isActive,
            });
          } else if (!v._deleted) {
            await productService.createVariant(clientId, id, {
              sku: v.sku,
              name: v.name,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              cost: v.cost,
              quantity: v.quantity,
              weight: v.weight,
              weightUnit: v.weightUnit,
              requiresShipping: v.requiresShipping,
              isDefault: v.isDefault,
            });
          }
        }

        toast.success('Product updated successfully');
        navigate(`/products/${id}`);
      } else {
        // 1. Create the product
        const newProduct = await productService.create(clientId, {
          shopId: data.shopId,
          name: data.name,
          description: data.description || undefined,
          code: data.code || undefined,
        });

        // 2. Create variants and record their IDs by form index
        const activeVariants = data.variants.filter((v) => !v._deleted);
        const variantIdByIndex: Record<number, string> = {};
        if (activeVariants.length > 0) {
          for (let i = 0; i < activeVariants.length; i++) {
            const v = activeVariants[i];
            const created = await productService.createVariant(clientId, newProduct.id, {
              sku: v.sku || undefined,
              name: v.name,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              cost: v.cost,
              quantity: v.quantity,
              weight: v.weight,
              weightUnit: v.weightUnit,
              requiresShipping: v.requiresShipping ?? false,
              isDefault: v.isDefault,
            });
            variantIdByIndex[i] = created.id;
          }
        } else {
          // No variants: auto-create a default one from product-level pricing
          await productService.createVariant(clientId, newProduct.id, {
            name: 'Default',
            price: data.price ?? 0,
            cost: data.cost,
            quantity: data.quantity ?? 0,
            isDefault: true,
          });
        }

        // 3. Upload images in display order and attach with correct variant assignments
        for (const item of pendingMedia) {
          const uploaded = await uploadService.uploadImage(item.file);
          const variantId =
            item.variantFormIndex !== null ? variantIdByIndex[item.variantFormIndex] : undefined;
          await productService.addMedia(clientId, newProduct.id, uploaded.id, variantId);
        }
        pendingMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        toast.success('Product created successfully');
        navigate(`/products/${newProduct.id}`);
      }
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update product' : 'Failed to create product',
        error.response?.data?.message
      );
    }
  };

  const handleAddVariant = () => {
    const activeCount = fields.filter((_, i) => !watch(`variants.${i}._deleted`)).length;
    if (activeCount === 0) {
      // First time: seed variant 1 from product-level pricing, add a blank second variant
      append({
        sku: '',
        name: 'Default',
        price: watch('price') ?? 0,
        cost: watch('cost'),
        quantity: watch('quantity') ?? 0,
        compareAtPrice: undefined,
        weight: undefined,
        weightUnit: '',
        requiresShipping: false,
        isDefault: true,
        isActive: true,
        _deleted: false,
      });
      append({
        sku: '',
        name: '',
        price: 0,
        cost: undefined,
        quantity: 0,
        compareAtPrice: undefined,
        weight: undefined,
        weightUnit: '',
        requiresShipping: false,
        isDefault: false,
        isActive: true,
        _deleted: false,
      });
    } else {
      append({
        sku: '',
        name: '',
        price: 0,
        cost: undefined,
        quantity: 0,
        compareAtPrice: undefined,
        weight: undefined,
        weightUnit: '',
        requiresShipping: false,
        isDefault: false,
        isActive: true,
        _deleted: false,
      });
    }
  };

  const handleRemoveVariant = (index: number) => {
    const activeCount = fields.filter((_, i) => !watch(`variants.${i}._deleted`)).length;
    if (activeCount <= 2) {
      // Removing would leave 0 or 1 variant — collapse back to no-variant mode
      // Just mark all as deleted so the product-level pricing is shown again
      fields.forEach((_, i) => {
        if (watch(`variants.${i}.id`)) {
          setValue(`variants.${i}._deleted`, true);
        }
      });
      // Remove all non-persisted variants from the array
      const nonPersistedIndices = fields
        .map((_, i) => i)
        .filter((i) => !watch(`variants.${i}.id`))
        .reverse();
      nonPersistedIndices.forEach((i) => remove(i));
      return;
    }
    if (watch(`variants.${index}.id`)) {
      setValue(`variants.${index}._deleted`, true);
    } else {
      remove(index);
    }
  };

  const handleSetDefault = (index: number) => {
    fields.forEach((_, i) => {
      setValue(`variants.${i}.isDefault`, i === index);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (addImageInputRef.current) addImageInputRef.current.value = '';

    if (isEdit && id && clientId) {
      // Edit mode: upload immediately and attach to the product
      setUploadingImage(true);
      try {
        const result = await uploadService.uploadImage(file);
        const pm = await productService.addMedia(clientId, id, result.id);
        setExistingMedia((prev) => [...prev, pm]);
      } catch (error: any) {
        toast.error('Failed to upload image', error.response?.data?.message);
      } finally {
        setUploadingImage(false);
      }
    } else {
      // Create mode: keep the file locally, show preview — upload happens at submit
      const previewUrl = URL.createObjectURL(file);
      setPendingMedia((prev) => [...prev, { id: crypto.randomUUID(), file, previewUrl, variantFormIndex: null }]);
    }
  };

  const handleRemoveExistingMedia = async (mediaId: string) => {
    if (!clientId || !id) return;
    try {
      await productService.removeMedia(clientId, id, mediaId);
      setExistingMedia((prev) => prev.filter((m) => m.id !== mediaId));
    } catch (error: any) {
      toast.error('Failed to remove image', error.response?.data?.message);
    }
  };

  const handleRemovePendingMedia = (itemId: string) => {
    setPendingMedia((prev) => {
      const item = prev.find((m) => m.id === itemId);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((m) => m.id !== itemId);
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    if (isEdit) {
      const oldIndex = existingMedia.findIndex((m) => m.id === active.id);
      const newIndex = existingMedia.findIndex((m) => m.id === over.id);
      const reordered = arrayMove(existingMedia, oldIndex, newIndex);
      setExistingMedia(reordered);
      try {
        await productService.reorderMedia(
          clientId!,
          id!,
          reordered.map((m, i) => ({ id: m.id, position: i }))
        );
      } catch {
        // revert on failure
        setExistingMedia(existingMedia);
        toast.error('Failed to reorder images', '');
      }
    } else {
      const oldIndex = pendingMedia.findIndex((m) => m.id === active.id);
      const newIndex = pendingMedia.findIndex((m) => m.id === over.id);
      setPendingMedia((prev) => arrayMove(prev, oldIndex, newIndex));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Cargando producto...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/products')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">
            {isEdit ? 'Editar producto' : 'Agregar producto'}
          </h1>
          <p className="text-(--text-medium)">
            {isEdit ? 'Actualizá la información del producto' : 'Creá un nuevo producto'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Product Information */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Información del producto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="shopId">Shop *</Label>
              <Select
                value={watch('shopId')}
                onValueChange={(value) => setValue('shopId', value, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccioná una tienda" />
                </SelectTrigger>
                <SelectContent>
                  {shops.map((shop) => (
                    <SelectItem key={shop.id} value={shop.id}>
                      {shop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.shopId && (
                <p className="text-sm text-(--danger) mt-1">{errors.shopId.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="code">Código del producto</Label>
              <Input id="code" {...register('code')} placeholder="Se genera automáticamente si se deja vacío" />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="name">Nombre del producto *</Label>
              <Input id="name" {...register('name')} placeholder="Ingresá el nombre del producto" />
              {errors.name && (
                <p className="text-sm text-(--danger) mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                {...register('description')}
                placeholder="Descripción del producto (opcional)"
              />
            </div>
          </div>
        </Card>

        {/* Base pricing — shown only when no variants are configured */}
        {fields.filter((_, i) => !watch(`variants.${i}._deleted`)).length === 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Precio e inventario</h2>
            <p className="text-sm text-(--text-medium) mb-4">
              Establecé un precio y cantidad para este producto. Agregá variantes si necesitás talle, color u otras opciones.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="price">Precio</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  {...register('price', { valueAsNumber: true })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="cost">Costo</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  {...register('cost', { valueAsNumber: true })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="quantity">Cantidad</Label>
                <Input
                  id="quantity"
                  type="number"
                  {...register('quantity', { valueAsNumber: true })}
                  placeholder="0"
                />
              </div>
            </div>
          </Card>
        )}

        {/* Product Images */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-(--text-dark)">Imágenes del producto</h2>
              {(existingMedia.length > 0 || pendingMedia.length > 0) && (
                <p className="text-xs text-(--text-medium) mt-0.5">Arrastrá para reordenar</p>
              )}
            </div>
          </div>

          <input
            ref={addImageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />

          {existingMedia.length === 0 && pendingMedia.length === 0 && !uploadingImage ? (
            <button
              type="button"
              onClick={() => addImageInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 w-full border-2 border-dashed border-(--border-color) rounded-lg p-8 text-(--text-medium) hover:border-(--primary-blue) hover:bg-(--accent-light) transition-colors cursor-pointer"
            >
              <Plus className="h-6 w-6" />
              <span className="text-sm">Subir imágenes del producto</span>
              <span className="text-xs">JPG, PNG, GIF, WebP hasta 10MB</span>
            </button>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={isEdit ? existingMedia.map((m) => m.id) : pendingMedia.map((m) => m.id)}
                strategy={rectSortingStrategy}
              >
                <div className="flex flex-wrap gap-3 items-start">
                  {isEdit
                    ? existingMedia.map((pm) => (
                        <SortableImage
                          key={pm.id}
                          id={pm.id}
                          url={pm.cdnUrl || pm.url}
                          altText={pm.altText}
                          onRemove={() => handleRemoveExistingMedia(pm.id)}
                          variants={fields
                            .filter((_, i) => !watch(`variants.${i}._deleted`) && watch(`variants.${i}.id`))
                            .map((_, i) => ({ id: watch(`variants.${i}.id`) as string, name: watch(`variants.${i}.name`) || `Variant ${i + 1}` }))}
                          assignedVariantId={pm.variantId ?? null}
                          onVariantChange={(variantId) => {
                            if (!clientId || !id) return;
                            productService.updateMedia(clientId, id, pm.id, variantId).then(() => {
                              setExistingMedia((prev) =>
                                prev.map((m) => m.id === pm.id ? { ...m, variantId: variantId ?? undefined } : m)
                              );
                            }).catch((err: any) => toast.error('Failed to update assignment', err.response?.data?.message));
                          }}
                        />
                      ))
                    : pendingMedia.map((item) => (
                        <SortableImage
                          key={item.id}
                          id={item.id}
                          url={item.previewUrl}
                          onRemove={() => handleRemovePendingMedia(item.id)}
                          variants={fields
                            .filter((_, i) => !watch(`variants.${i}._deleted`))
                            .map((_, i) => ({ id: String(i), name: watch(`variants.${i}.name`) || `Variant ${i + 1}` }))}
                          assignedVariantId={item.variantFormIndex !== null ? String(item.variantFormIndex) : null}
                          onVariantChange={(val) =>
                            setPendingMedia((prev) =>
                              prev.map((m) => m.id === item.id ? { ...m, variantFormIndex: val !== null ? Number(val) : null } : m)
                            )
                          }
                        />
                      ))}

                  <button
                    type="button"
                    onClick={() => !uploadingImage && addImageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="h-24 w-24 flex-shrink-0 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-(--border-color) rounded-lg text-(--text-medium) hover:border-(--primary-blue) hover:bg-(--accent-light) transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <Plus className="h-5 w-5" />
                        <span className="text-xs">Agregar</span>
                      </>
                    )}
                  </button>
                </div>
              </SortableContext>
            </DndContext>
          )}
        </Card>

        {/* Product Variants */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-(--text-dark)">Variantes del producto</h2>
            <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar variante
            </Button>
          </div>

          {errors.variants && (
            <p className="text-sm text-(--danger) mb-4">{errors.variants.message}</p>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => {
              if (watch(`variants.${index}._deleted`)) return null;

              return (
                <div key={field.id} className="border border-(--border-color) rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-(--text-dark)">Variante {index + 1}</h3>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={watch(`variants.${index}.isDefault`)}
                          onCheckedChange={() => handleSetDefault(index)}
                        />
                        <span className="text-(--text-medium)">Principal</span>
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveVariant(index)}
                        className="text-(--danger)"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`variants.${index}.sku`}>SKU *</Label>
                      <Input
                        id={`variants.${index}.sku`}
                        {...register(`variants.${index}.sku`)}
                        placeholder="SKU-001"
                      />
                      {errors.variants?.[index]?.sku && (
                        <p className="text-sm text-(--danger) mt-1">
                          {errors.variants[index]?.sku?.message}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor={`variants.${index}.name`}>Nombre de variante *</Label>
                      <Input
                        id={`variants.${index}.name`}
                        {...register(`variants.${index}.name`)}
                        placeholder="e.g., Small, Red, 16GB"
                      />
                      {errors.variants?.[index]?.name && (
                        <p className="text-sm text-(--danger) mt-1">
                          {errors.variants[index]?.name?.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={`variants.${index}.price`}>Precio *</Label>
                      <Input
                        id={`variants.${index}.price`}
                        type="number"
                        step="0.01"
                        {...register(`variants.${index}.price`, { valueAsNumber: true })}
                        placeholder="0.00"
                      />
                      {errors.variants?.[index]?.price && (
                        <p className="text-sm text-(--danger) mt-1">
                          {errors.variants[index]?.price?.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={`variants.${index}.cost`}>Costo</Label>
                      <Input
                        id={`variants.${index}.cost`}
                        type="number"
                        step="0.01"
                        {...register(`variants.${index}.cost`, { valueAsNumber: true })}
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <Label htmlFor={`variants.${index}.quantity`}>Cantidad *</Label>
                      <Input
                        id={`variants.${index}.quantity`}
                        type="number"
                        {...register(`variants.${index}.quantity`, { valueAsNumber: true })}
                        placeholder="0"
                      />
                      {errors.variants?.[index]?.quantity && (
                        <p className="text-sm text-(--danger) mt-1">
                          {errors.variants[index]?.quantity?.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={`variants.${index}.compareAtPrice`}>Precio de comparación</Label>
                      <Input
                        id={`variants.${index}.compareAtPrice`}
                        type="number"
                        step="0.01"
                        {...register(`variants.${index}.compareAtPrice`, { valueAsNumber: true })}
                        placeholder="0.00"
                      />
                      <p className="text-xs text-(--text-medium) mt-1">
                        Precio tachado mostrado en la tienda
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <Label>Peso</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          className="flex-1"
                          {...register(`variants.${index}.weight`, { valueAsNumber: true })}
                          placeholder="0.00"
                        />
                        <Input
                          className="w-20"
                          {...register(`variants.${index}.weightUnit`)}
                          placeholder="kg"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-3 flex flex-wrap items-center gap-6 mt-1">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={watch(`variants.${index}.requiresShipping`)}
                          onCheckedChange={(checked) =>
                            setValue(`variants.${index}.requiresShipping`, !!checked)
                          }
                        />
                        <Label className="font-normal cursor-pointer">Requiere envío</Label>
                      </div>

                      {isEdit && watch(`variants.${index}.id`) && (
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={watch(`variants.${index}.isActive`)}
                            onCheckedChange={(checked) =>
                              setValue(`variants.${index}.isActive`, !!checked)
                            }
                          />
                          <Label className="font-normal cursor-pointer">Activo</Label>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/products')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : isEdit ? 'Actualizar producto' : 'Crear producto'}
          </Button>
        </div>
      </form>
    </div>
  );
}
