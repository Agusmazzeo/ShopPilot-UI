import { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthStore } from '@/stores/auth.store';
import { useShopStore } from '@/stores/shop.store';
import { clientService } from '@/services/client.service';
import { Client } from '@/models/client.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PLATFORM_SENTINEL = '__platform__';

export function ClientSelector() {
  const { user } = useAuth();
  const { setActiveClient } = useAuthStore();
  const { setSelectedShopId, setShops } = useShopStore();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);

  const isPlatformRole = user?.roleName === 'super_admin' || user?.roleName === 'client_manager';

  useEffect(() => {
    if (isPlatformRole) {
      clientService.list(1, 100).then((result) => setClients(result.data)).catch(() => {});
    }
  }, [isPlatformRole]);

  if (!isPlatformRole) return null;

  const handleChange = (value: string) => {
    setSelectedShopId(null);
    setShops([]);
    if (value === PLATFORM_SENTINEL) {
      setActiveClient(null);
      navigate('/clients');
    } else {
      setActiveClient(value);
      navigate('/dashboard');
    }
  };

  return (
    <div className="border-b border-(--border-color) bg-(--accent-light) px-6 py-2 flex items-center gap-3">
      <Building2 className="h-4 w-4 text-(--primary-blue) shrink-0" />
      <span className="text-sm text-(--text-medium) shrink-0">Client context:</span>
      <Select
        value={user.clientId ?? PLATFORM_SENTINEL}
        onValueChange={handleChange}
      >
        <SelectTrigger className="h-8 w-64 bg-white">
          <SelectValue placeholder="Select a client..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLATFORM_SENTINEL}>
            ← Platform view
          </SelectItem>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {!user.clientId && (
        <span className="text-xs text-(--text-medium)">
          Select a client to manage its data
        </span>
      )}
    </div>
  );
}
