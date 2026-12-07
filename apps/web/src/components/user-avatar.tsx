'use client'

import { Avatar } from '@mantine/core'
import { useState } from 'react'
import { initialsOf } from '@/features/directory/schema'
import classes from './user-avatar.module.css'

export interface UserAvatarProps {
  name: string
  photoUrl?: string
  size: number
}

export function UserAvatar({ name, photoUrl, size }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string>()
  const src = photoUrl === failedUrl ? undefined : photoUrl

  return (
    <Avatar
      src={src}
      alt=""
      color="brand"
      radius="xl"
      size={size}
      className={classes.avatar}
      imageProps={{
        // A photo that failed before hydration never fires onError, so the mount check catches it.
        ref: (img: HTMLImageElement | null) => {
          if (img?.complete && img.naturalWidth === 0) setFailedUrl(photoUrl)
        },
        onError: () => setFailedUrl(photoUrl),
      }}
    >
      {initialsOf(name)}
    </Avatar>
  )
}
