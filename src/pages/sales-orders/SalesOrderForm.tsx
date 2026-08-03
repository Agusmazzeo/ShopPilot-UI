import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { salesOrderService } from '@/services/sales-order.service';
import { productService } from '@/services/product.service';
import { SalesOrder } from '@/models/sales-order.model';
import { customerService } from '@/services/customer.service';
import { Customer } from '@/models/customer.model';
import { shopService } from '@/services/shop.service';
import { Shop } from '@/models/shop.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, ArrowLeft, Check, X, Package } from 'lucide-react';

const itemSchema = z.object({
  variantId: z.string().min(1, 'Variant ID is required'),
  quantityOrdered: z.number().int().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Unit price must be positive'),
});

const orderSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  shopId: z.string().min(1, 'Shop is required'),
  items: z.array(itemSchema).min(1, 'At least one item is required'),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function SalesOrderForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [variantOptions, setVariantOptions] = useState<{ id: string; label: string; price: number }[]>([]);
  const [order, setOrder] = useState<SalesOrder | null>(null);
  const isEdit = !!id;

  const clientId = user?.clientId;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerId: '',
      shopId: '',
      items: [
        {
          variantId: '',
          quantityOrdered: 1,
          unitPrice: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const items = watch('items');

  useEffect(() => {
    if (isEdit && clientId && id) {
      loadOrder();
    }
  }, [isEdit, clientId, id]);

  useEffect(() => {
    if (clientId) {
      customerService.list(clientId, 1, 100).then((result) => setCustomers(result.data)).catch(() => {});
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) {
      shopService.list(clientId, 1, 100).then((result) => setShops(result.data)).catch(() => {});
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) {
      productService.list(clientId, undefined, 1, 100).then((result) => {
        const options = result.data.flatMap((product) =>
          (product.variants ?? []).map((v) => ({
            id: v.id,
            label: `${product.name} — ${v.name} (SKU: ${v.sku})`,
            price: v.price,
          }))
        );
        setVariantOptions(options);
      }).catch(() => {});
    }
  }, [clientId]);

  const loadOrder = async () => {
    if (!clientId || !id) return;

    try {
      setLoading(true);
      const orderData = await salesOrderService.get(clientId, id);
      setOrder(orderData);
      setValue('customerId', orderData.customerId);
      setValue('shopId', (orderData as any).shopId ?? '');
      setValue(
        'items',
        orderData.items.map((item) => ({
          variantId: item.variantId,
          quantityOrdered: item.quantityOrdered,
          unitPrice: item.unitPrice,
        }))
      );
    } catch (error: any) {
      toast.error('Failed to load sales order', error.response?.data?.message);
      navigate('/sales-orders');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: OrderFormData) => {
    if (!clientId) return;

    try {
      if (isEdit && id) {
        await salesOrderService.update(clientId, id, {});
        toast.success('Sales order updated successfully');
      } else {
        const itemsWithTotals = data.items.map((item) => ({
          variantId: item.variantId,
          quantityOrdered: item.quantityOrdered,
          unitPrice: item.unitPrice,
          totalPrice: item.quantityOrdered * item.unitPrice,
        }));
        const subtotal = itemsWithTotals.reduce((sum, item) => sum + item.totalPrice, 0);
        const taxAmount = 0;
        const totalAmount = subtotal + taxAmount;

        await salesOrderService.create(clientId, {
          customerId: data.customerId,
          shopId: data.shopId,
          orderDate: new Date().toISOString(),
          subtotal,
          taxAmount,
          totalAmount,
          items: itemsWithTotals,
        });
        toast.success('Sales order created successfully');
      }
      navigate('/sales-orders');
    } catch (error: any) {
      toast.error(
        isEdit ? 'Failed to update sales order' : 'Failed to create sales order',
        error.response?.data?.message
      );
    }
  };

  const handleAddItem = () => {
    append({
      variantId: '',
      quantityOrdered: 1,
      unitPrice: 0,
    });
  };

  const handleRemoveItem = (index: number) => {
    if (fields.length === 1) {
      toast.warning('Cannot remove', 'Order must have at least one item');
      return;
    }
    remove(index);
  };

  const handleConfirm = async () => {
    if (!clientId || !id) return;
    if (!confirm('Confirm this order?')) return;

    try {
      const updated = await salesOrderService.confirm(clientId, id);
      setOrder(updated);
      toast.success('Order confirmed successfully');
    } catch (error: any) {
      toast.error('Failed to confirm order', error.response?.data?.message);
    }
  };

  const handleCancel = async () => {
    if (!clientId || !id) return;
    if (!confirm('Cancel this order?')) return;

    try {
      const updated = await salesOrderService.cancel(clientId, id);
      setOrder(updated);
      toast.success('Order cancelled successfully');
    } catch (error: any) {
      toast.error('Failed to cancel order', error.response?.data?.message);
    }
  };

  const handleFulfill = async () => {
    if (!clientId || !id) return;
    if (!confirm('Mark this order as fulfilled?')) return;

    try {
      const updated = await salesOrderService.fulfill(clientId, id, []);
      setOrder(updated);
      toast.success('Order fulfilled successfully');
    } catch (error: any) {
      toast.error('Failed to fulfill order', error.response?.data?.message);
    }
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const itemTotal = item.quantityOrdered * item.unitPrice;
      return sum + itemTotal;
    }, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Cargando orden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/sales-orders')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-(--text-dark)">
              {isEdit ? `Venta ${order?.orderNumber}` : 'Agregar orden'}
            </h1>
            <p className="text-(--text-medium)">
              {isEdit ? 'Actualizá la información de la orden' : 'Creá una nueva orden de venta'}
            </p>
          </div>
        </div>

        {isEdit && order && (
          <div className="flex items-center gap-2">
            <Badge variant={order.status === 'draft' ? 'secondary' : 'default'}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Badge>
            {order.status === 'draft' && (
              <Button onClick={handleConfirm} variant="outline" size="sm" className="gap-2">
                <Check className="h-4 w-4" />
                Confirmar
              </Button>
            )}
            {order.status === 'confirmed' && (
              <Button onClick={handleFulfill} variant="outline" size="sm" className="gap-2">
                <Package className="h-4 w-4" />
                Despachar
              </Button>
            )}
            {(order.status === 'draft' || order.status === 'confirmed') && (
              <Button onClick={handleCancel} variant="outline" size="sm" className="gap-2">
                <X className="h-4 w-4" />
                Cancelar
              </Button>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-(--text-dark) mb-4">Información de la orden</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customerId">Cliente *</Label>
              <Select
                value={watch('customerId')}
                onValueChange={(value) => setValue('customerId', value, { shouldValidate: true })}
                disabled={isEdit}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccioná un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}{customer.email ? ` (${customer.email})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.customerId && (
                <p className="text-sm text-(--danger) mt-1">{errors.customerId.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="shopId">Tienda *</Label>
              <Select
                value={watch('shopId')}
                onValueChange={(value) => setValue('shopId', value, { shouldValidate: true })}
                disabled={isEdit}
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
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-(--text-dark)">Artículos de la orden</h2>
            <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar artículo
            </Button>
          </div>

          {errors.items && (
            <p className="text-sm text-(--danger) mb-4">{errors.items.message}</p>
          )}

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-(--border-color) rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-(--text-dark)">Artículo {index + 1}</h3>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(index)}
                      className="text-(--danger)"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-3">
                    <Label>Variante de producto *</Label>
                    <Select
                      value={watch(`items.${index}.variantId`)}
                      onValueChange={(value) => {
                        setValue(`items.${index}.variantId`, value, { shouldValidate: true });
                        const variant = variantOptions.find((v) => v.id === value);
                        if (variant) {
                          setValue(`items.${index}.unitPrice`, variant.price);
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccioná una variante de producto" />
                      </SelectTrigger>
                      <SelectContent>
                        {variantOptions.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.items?.[index]?.variantId && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.variantId?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`items.${index}.quantityOrdered`}>Cantidad *</Label>
                    <Input
                      id={`items.${index}.quantityOrdered`}
                      type="number"
                      {...register(`items.${index}.quantityOrdered`, { valueAsNumber: true })}
                      placeholder="1"
                    />
                    {errors.items?.[index]?.quantityOrdered && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.quantityOrdered?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor={`items.${index}.unitPrice`}>Precio unitario *</Label>
                    <Input
                      id={`items.${index}.unitPrice`}
                      type="number"
                      step="0.01"
                      {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                      placeholder="0.00"
                    />
                    {errors.items?.[index]?.unitPrice && (
                      <p className="text-sm text-(--danger) mt-1">
                        {errors.items[index]?.unitPrice?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-(--border-color)">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-(--text-medium)">Total del artículo:</span>
                    <span className="font-medium text-(--text-dark)">
                      {formatCurrency(items[index].quantityOrdered * items[index].unitPrice)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-(--border-color)">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-(--text-dark)">Total de la orden:</span>
              <span className="text-2xl font-bold text-(--primary-blue)">
                {formatCurrency(calculateTotal())}
              </span>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/sales-orders')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : isEdit ? 'Actualizar orden' : 'Crear orden'}
          </Button>
        </div>
      </form>
    </div>
  );
}
