interface Props {
  size?: 'sm' | 'md';
  onDark?: boolean;
}

export function BrandMark({ size = 'md', onDark = false }: Props) {
  return (
    <span className={`brand${size === 'sm' ? ' size-sm' : ''}${onDark ? ' brand-on-dark' : ''}`}>
      <span className="mark" aria-hidden="true" />
      <span className="name">sub<em>dub</em></span>
    </span>
  );
}
