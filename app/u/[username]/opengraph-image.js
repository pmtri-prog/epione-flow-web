import { ImageResponse } from 'next/og'
import { supabase } from '@/lib/supabase'

export const runtime = 'edge'
export const alt = 'Epione Flow Profile'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

function getLast30Days() {
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

function getInitials(displayName) {
  if (!displayName) return '?'
  return displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default async function Image({ params }) {
  const { username } = params

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  const displayName = profile?.display_name ?? username
  const initials = getInitials(displayName)

  const last30Days = getLast30Days()
  let currentStreak = 0

  if (profile) {
    const { data: streaks } = await supabase
      .from('daily_streaks')
      .select('date, breaks_count')
      .eq('user_id', profile.id)
      .gte('date', last30Days[0])
      .order('date', { ascending: true })

    const streakMap = {}
    for (const s of streaks ?? []) {
      streakMap[s.date] = s.breaks_count
    }

    for (let i = last30Days.length - 1; i >= 0; i--) {
      const count = streakMap[last30Days[i]] ?? 0
      if (count > 0) currentStreak++
      else break
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          background: '#1A1714',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'serif',
          position: 'relative',
        }}
      >
        {/* Top logo */}
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 14,
              letterSpacing: '0.2em',
              color: '#3A6B65',
              textTransform: 'uppercase',
            }}
          >
            EPIONE FLOW
          </span>
        </div>

        {/* Avatar */}
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: '50%',
            background: '#3A6B65',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <span style={{ color: '#FAF7F2', fontSize: 36, fontWeight: 600 }}>{initials}</span>
        </div>

        {/* Display name */}
        <div
          style={{
            fontSize: 52,
            color: '#FFFFFF',
            fontWeight: 400,
            marginBottom: 8,
          }}
        >
          {displayName}
        </div>

        {/* Username */}
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: 18,
            color: '#9A9088',
            marginBottom: 48,
          }}
        >
          @{username}
        </div>

        {/* Streak card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: '#2A2420',
            border: '1px solid #3A6B65',
            padding: '20px 48px',
          }}
        >
          <span
            style={{
              fontSize: 64,
              color: '#3A6B65',
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            {currentStreak}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: 13,
                color: '#9A9088',
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
              }}
            >
              ngày streak
            </span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: 11,
                color: '#3A6B65',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginTop: 4,
              }}
            >
              Epione Flow
            </span>
          </div>
        </div>

        {/* Bottom tagline */}
        <div
          style={{
            position: 'absolute',
            bottom: 40,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 13,
              color: '#9A9088',
              fontStyle: 'italic',
            }}
          >
            Bạn có dám challenge không?
          </span>
        </div>
      </div>
    ),
    { ...size }
  )
}
