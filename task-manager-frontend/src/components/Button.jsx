const base =
  'inline-flex cursor-pointer items-center justify-center rounded-md font-medium transition ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-50'
const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600 disabled:hover:bg-brand-600',
  secondary: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 focus-visible:outline-brand-600 disabled:hover:bg-white',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600 disabled:hover:bg-red-600',
  ghost: 'text-gray-700 hover:bg-gray-100 focus-visible:outline-brand-600',
  dangerGhost: 'text-red-700 hover:bg-red-50 focus-visible:outline-red-600',
  inverse: 'bg-white text-brand-700 hover:bg-brand-50 focus-visible:outline-white',
}
const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-base' }

export function buttonClass({ variant = 'primary', size = 'md', full = false } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''}`
}

export default function Button({ variant = 'primary', size = 'md', full = false, type = 'button', children, ...props }) {
  return (
    <button type={type} className={buttonClass({ variant, size, full })} {...props}>
      {children}
    </button>
  )
}
