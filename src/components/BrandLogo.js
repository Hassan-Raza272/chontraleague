export default function BrandLogo({ className = '', size = 'md', decorative = false }) {
  return (
    <img
      src={`${process.env.PUBLIC_URL || ''}/csl-logo.jpg`}
      alt={decorative ? '' : 'Chountra Super League'}
      className={`brand-logo brand-logo-${size} ${className}`.trim()}
      decoding="async"
    />
  );
}
