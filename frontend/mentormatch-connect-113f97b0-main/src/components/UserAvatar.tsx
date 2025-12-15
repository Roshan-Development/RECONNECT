import { User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

const iconSizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12',
};

export function UserAvatar({ src, alt, size = 'md', className }: UserAvatarProps) {
  // Construct the full image URL - handle both API base URL formats
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5088/api';
  const baseUrl = API_BASE_URL.replace(/\/api\/?$/, ''); // Remove /api suffix if present

  let imageUrl = null;
  if (src) {
    if (src.startsWith('http') || src.startsWith('data:')) {
      imageUrl = src;
    } else {
      imageUrl = `${baseUrl}${src.startsWith('/') ? '' : '/'}${src}`;
    }
  }

  // Generate initials from alt text (name)
  const initials = alt
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  console.log('UserAvatar - src:', src, 'baseUrl:', baseUrl, 'final imageUrl:', imageUrl);

  return (
    <div
      className={cn(
        'rounded-full border-2 border-border overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center transition-all duration-300',
        sizeClasses[size],
        className
      )}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={alt || 'User'}
          className="h-full w-full object-cover antialiased"
          loading="eager"
          onError={(e) => {
            console.error('Image failed to load:', imageUrl);
            e.currentTarget.style.display = 'none';
            const parent = e.currentTarget.parentElement;
            if (parent) {
              parent.innerHTML = `<span class="text-foreground font-medium ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : size === 'lg' ? 'text-base' : 'text-xl'}">${initials}</span>`;
            }
          }}
          onLoad={() => {
            console.log('Image loaded successfully:', imageUrl);
          }}
        />
      ) : (
        <span className={cn('text-foreground font-medium', {
          'text-xs': size === 'sm',
          'text-sm': size === 'md',
          'text-base': size === 'lg',
          'text-xl': size === 'xl',
        })}>
          {initials}
        </span>
      )}
    </div>
  );
}
