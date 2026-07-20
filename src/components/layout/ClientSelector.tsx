import { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthStore } from '@/stores/auth.store';
import { clientService } from '@/services/client.service';
import { Client } from '@/models/client.model';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function ClientSelector() {
  const { user } = useAuth();
  const { setActiveClient } = useAuthStore();
  const [clients, setClients] = useState<Client[]>([]);

  const isPlatformAdmin =
    user?.role === 'platform_admin' || user?.role === 'super_admin';

  useEffect(() => {
    if (isPlatformAdmin) {
      clientService.list(1, 100).then((result) => setClients(result.data)).catch(() => {});
    }
  }, [isPlatformAdmin]);

  if (!isPlatformAdmin) return null;

  return (
    <div className="border-b border-(--border-color) bg-(--accent-light) px-6 py-2 flex items-center gap-3">
      <Building2 className="h-4 w-4 text-(--primary-blue) shrink-0" />
      <span className="text-sm text-(--text-medium) shrink-0">Viewing as client:</span>
      <Select
        value={user?.clientId ?? ''}
        onValueChange={(value) => setActiveClient(value)}
      >
        <SelectTrigger className="h-8 w-64 bg-white">
          <SelectValue placeholder="Select a client..." />
        </SelectTrigger>
        <SelectContent>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {!user?.clientId && (
        <span className="text-xs text-(--danger)">
          Select a client to load data
        </span>
      )}
    </div>
  );
}
