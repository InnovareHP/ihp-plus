'use client'

import { ActionIcon, Button, Group, Menu } from '@mantine/core'
import {
  IconCalendarEvent,
  IconClockEdit,
  IconDots,
  IconFileTypePdf,
  IconPlus,
} from '@tabler/icons-react'
import touch from '@/components/touch-target.module.css'

export interface ChecklistActionsProps {
  isToday: boolean
  onToday: () => void
  /** Each action is offered only when it is passed. */
  onEditTimes?: (() => void) | undefined
  onDownload?: (() => void) | undefined
  isDownloading: boolean
  onAdd?: (() => void) | undefined
}

/** The checklist's day-level actions: buttons on a desk, one "More" menu beside the day on a phone. */
export function ChecklistActions({
  isToday,
  onToday,
  onEditTimes,
  onDownload,
  isDownloading,
  onAdd,
}: ChecklistActionsProps) {
  return (
    <>
      <Group gap="sm" wrap="wrap" visibleFrom="sm">
        {onEditTimes ? (
          <Button
            variant="default"
            leftSection={<IconClockEdit size={18} aria-hidden />}
            onClick={onEditTimes}
          >
            Edit check times
          </Button>
        ) : null}
        {onDownload ? (
          <Button
            variant="default"
            leftSection={<IconFileTypePdf size={18} aria-hidden />}
            loading={isDownloading}
            onClick={onDownload}
          >
            Download PDF report
          </Button>
        ) : null}
        {onAdd ? (
          <Button
            variant="default"
            leftSection={<IconPlus size={18} aria-hidden />}
            onClick={onAdd}
          >
            Add website
          </Button>
        ) : null}
      </Group>

      {/* Three wrapped buttons and "Today" pushed the sites a screen down on a phone. */}
      <Menu position="bottom-end" withinPortal>
        <Menu.Target>
          <ActionIcon
            hiddenFrom="sm"
            className={touch.target}
            variant="default"
            size="lg"
            aria-label="More checklist actions"
            loading={isDownloading}
          >
            <IconDots size={18} aria-hidden />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            leftSection={<IconCalendarEvent size={16} aria-hidden />}
            disabled={isToday}
            onClick={onToday}
          >
            Go to today
          </Menu.Item>
          {onEditTimes ? (
            <Menu.Item leftSection={<IconClockEdit size={16} aria-hidden />} onClick={onEditTimes}>
              Edit check times
            </Menu.Item>
          ) : null}
          {onDownload ? (
            <Menu.Item leftSection={<IconFileTypePdf size={16} aria-hidden />} onClick={onDownload}>
              Download PDF report
            </Menu.Item>
          ) : null}
          {onAdd ? (
            <Menu.Item leftSection={<IconPlus size={16} aria-hidden />} onClick={onAdd}>
              Add website
            </Menu.Item>
          ) : null}
        </Menu.Dropdown>
      </Menu>
    </>
  )
}
