export function Card({ children, className = '', padding = 'p-5', hover = false, ...props }) {
  return (
    <div
      className={`rounded-card border border-slate-200 bg-white shadow-card ${
        hover ? 'transition-shadow duration-150 hover:shadow-cardHover' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
