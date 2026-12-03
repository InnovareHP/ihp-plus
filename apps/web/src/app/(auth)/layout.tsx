import { Anchor, Box, Flex, Group, Paper, Stack, Text } from '@mantine/core'
import type { ReactNode } from 'react'
import { AppLogo } from '@/components/app-logo'
import { ColorSchemeToggle } from '@/components/color-scheme-toggle'
import { SkipLink } from '@/components/skip-link'
import classes from './auth-layout.module.css'

// Route group: everything here is reachable without a session and renders on one centred card.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      {/* A phone keeps the form at the top, so the keyboard opening does not push it off screen. */}
      <Flex
        mih="100dvh"
        justify="center"
        align={{ base: 'flex-start', sm: 'center' }}
        px="md"
        py={{ base: 'md', sm: 'xl' }}
      >
        <Box component="main" id="main" w="100%" maw={440}>
          <Stack gap="lg">
            <Group justify="space-between" align="center" wrap="nowrap">
              <AppLogo />
              <ColorSchemeToggle />
            </Group>

            <Paper
              withBorder
              radius="md"
              p={{ base: 0, sm: 'xl' }}
              shadow="sm"
              className={classes.card}
            >
              {children}
            </Paper>

            <Text fz={{ base: 'sm', sm: 'xs' }} c="dimmed" ta="center">
              Trouble signing in?{' '}
              <Anchor href="mailto:support@innovarehp.com" inherit>
                Email support
              </Anchor>
            </Text>
          </Stack>
        </Box>
      </Flex>
    </>
  )
}
