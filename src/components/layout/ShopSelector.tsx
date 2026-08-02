import { useEffect } from 'react';
import { Store } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useShopStore } from '@/stores/shop.store';
import { shopService } from '@/services/shop.service';
import { isClientUser, isClientAdmin } from '@/lib/roles';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL_SENTINEL = '__all__';

export function ShopSelector() {
  const { user } = useAuth();
  const { shops, selectedShopId, setShops, setSelectedShopId } = useShopStore();
  const clientId = user?.clientId;

  useEffect(() => {
    if (!clientId || !isClientUser(user)) return;
    const load = async () => {
      try {
        const result = isClientAdmin(user)
          ? await shopService.list(clientId, 1, 100)
          : await shopService.listMine(clientId);
        setShops(result.data);
        // Auto-select first shop for non-admin roles if nothing is selected
        if (!isClientAdmin(user) && result.data.length > 0 && !selectedShopId) {
          setSelectedShopId(result.data[0].id);
        }
      } catch {
        // silently fail — pages will show their own errors
      }
    };
    load();
  }, [clientId]);

  if (!isClientUser(user)) return null;

  const handleChange = (value: string) => {
    setSelectedShopId(value === ALL_SENTINEL ? null : value);
  };

  const currentValue = selectedShopId ?? ALL_SENTINEL;

  return (
    <div className="border-b border-(--border-color) bg-(--accent-light) px-6 py-2 flex items-center gap-3">
      <Store className="h-4 w-4 text-(--primary-blue) shrink-0" />
      <span className="text-sm text-(--text-medium) shrink-0">Shop:</span>
      <Select value={currentValue} onValueChange={handleChange}>
        <SelectTrigger className="h-8 w-64 bg-white">
          <SelectValue placeholder="Select a shop..." />
        </SelectTrigger>
        <SelectContent>
          {isClientAdmin(user) && (
            <SelectItem value={ALL_SENTINEL}>All shops</SelectItem>
          )}
          {shops.map((shop) => (
            <SelectItem key={shop.id} value={shop.id}>
              {shop.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedShopId === null && isClientAdmin(user) && (
        <span className="text-xs text-(--text-medium)">
          Showing data across all shops
        </span>
      )}
    </div>
  );
}
