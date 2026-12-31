export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-6',
  ...props
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-soft ${padding} ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
