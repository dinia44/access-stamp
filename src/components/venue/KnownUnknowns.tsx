type Props = {
  count: number;
  className?: string;
};

export function KnownUnknowns({ count, className }: Props) {
  if (count <= 0) return null;

  return (
    <p className={className}>
      {count} {count === 1 ? "detail needs" : "details need"} checking
    </p>
  );
}
