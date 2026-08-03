import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { inventoryService } from '@/services/inventory.service';
import { LowStockItem, AdjustInventoryRequest } from '@/models/inventory.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { InventoryTable } from '@/components/inventory/InventoryTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Package, AlertTriangle, Search, SlidersHorizontal } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useShopStore } from '@/stores/shop.store';

export default function InventoryList() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { selectedShopId } = useShopStore();
  const [items, setItems] = useState<LowStockItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false);
  const [selectedItem] = useState<LowStockItem | null>(null);
  const [adjustmentDelta, setAdjustmentDelta] = useState<string>('');
  const [adjustmentReason, setAdjustmentReason] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 20;

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId && selectedShopId) {
      loadLowStockItems();
    }
  }, [clientId, selectedShopId, page]);

  const loadLowStockItems = async () => {
    if (!clientId || !selectedShopId) return;

    try {
      setLoading(true);
      const result = await inventoryService.getLowStockItems(
        clientId,
        selectedShopId,
        page,
        pageSize
      );
      setItems(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load low stock items', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAdjustment = async () => {
    if (!clientId || !selectedItem) return;

    const delta = parseInt(adjustmentDelta);
    if (isNaN(delta) || delta === 0) {
      toast.error('Invalid adjustment', 'Please enter a valid number');
      return;
    }

    try {
      setSubmitting(true);
      const request: AdjustInventoryRequest = {
        delta,
        reason: adjustmentReason || undefined,
      };
      await inventoryService.adjustInventory(clientId, selectedItem.variantId, request);
      toast.success('Inventory adjusted successfully');
      setAdjustDialogOpen(false);
      loadLowStockItems();
    } catch (error: any) {
      toast.error('Failed to adjust inventory', error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedShopId) {
    return (
      <div className="space-y-4">
        <PageHeader title="Inventario" />
        <div className="flex flex-col items-center justify-center h-64 gap-3 text-(--text-medium)">
          <Package className="h-10 w-10 opacity-30" />
          <p className="text-sm">Seleccioná una tienda en la barra superior para ver el inventario.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Inventario" />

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
      </div>

      <p className="text-sm text-(--text-medium)">{total} productos</p>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Cargando inventario...</p>
          </div>
        </div>
      ) : items.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <Package className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">
              Todos los niveles de stock están bien
            </h3>
            <p className="text-(--text-medium)">
              Ningún artículo está por debajo del umbral de stock bajo
            </p>
          </div>
        </Card>
      ) : (
        <>
          <Card className="p-4 bg-(--warning-light) border-(--warning)">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-(--warning) mt-0.5" />
              <div>
                <h3 className="font-medium text-(--text-dark)">Alerta de stock bajo</h3>
                <p className="text-sm text-(--text-medium)">
                  {total} artículo{total !== 1 ? 's están' : ' está'} por debajo del umbral de stock bajo
                </p>
              </div>
            </div>
          </Card>

          <InventoryTable
            rows={items.map((item) => ({
              id: item.variantId,
              productName: item.productName,
              variantName: item.variantName,
              sku: item.sku,
              quantity: item.currentQuantity,
            }))}
          />

          {total > pageSize && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-(--text-medium)">
                Mostrando {(page - 1) * pageSize + 1} a {Math.min(page * pageSize, total)} de{' '}
                {total}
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

      <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Inventario</DialogTitle>
            <DialogDescription>
              Ajustar inventario para {selectedItem?.variantName} (SKU: {selectedItem?.sku})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="currentQty">Cantidad actual</Label>
              <Input
                id="currentQty"
                type="text"
                value={selectedItem?.currentQuantity || 0}
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="delta">
                Ajuste (usá + o - para aumentar/disminuir)
              </Label>
              <Input
                id="delta"
                type="number"
                placeholder="e.g., +10 or -5"
                value={adjustmentDelta}
                onChange={(e) => setAdjustmentDelta(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Motivo (opcional)</Label>
              <Input
                id="reason"
                type="text"
                placeholder="ej., Reconteo de stock, mercadería dañada"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
              />
            </div>
            {adjustmentDelta && !isNaN(parseInt(adjustmentDelta)) && (
              <div className="p-3 bg-(--accent-light) rounded-lg">
                <p className="text-sm text-(--text-medium)">
                  Nueva cantidad:{' '}
                  <span className="font-medium text-(--text-dark)">
                    {(selectedItem?.currentQuantity || 0) + parseInt(adjustmentDelta)}
                  </span>
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAdjustDialogOpen(false)}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button onClick={handleSubmitAdjustment} disabled={submitting}>
              {submitting ? 'Ajustando...' : 'Ajustar inventario'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
