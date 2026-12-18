import { avatarTone, initials } from '../utils'

interface AvatarProps {
  name: string
  id: string
  size?: 'md' | 'lg'
}

export function Avatar({ name, id, size = 'md' }: AvatarProps) {
  return (
    <span
      className={`avatar avatar--${size} avatar-tone-${avatarTone(id)}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
