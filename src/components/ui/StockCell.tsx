interface StockCellProps {
  quantity: number | null | undefined;
}

export function StockCell({ quantity }: StockCellProps) {
  if (quantity === null || quantity === undefined || quantity < 0) {
    return (
      <span className="flex items-center gap-1 text-sm text-(--text-medium)">
        <span className="text-base">∞</span> Infinito
      </span>
    );
  }
  if (quantity === 0) {
    return <span className="text-sm font-medium text-orange-500">Sin stock</span>;
  }
  return <span className="text-sm text-(--text-dark)">{quantity}</span>;
}
