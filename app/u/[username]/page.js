'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

function getLevel(totalBreaks) {
  if (totalBreaks >= 200) return 'Flow Master'
  if (totalBreaks >= 100) return 'Flow Warrior'
  if (totalBreaks >= 50) return 'Flow Seeker'
  if (totalBreaks >= 20) return 'Flow Beginner'
  return 'Flow Newcomer'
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

function getActivityColor(count) {
  if (count === 0) return '#E8E4DC'
  if (count <= 2) return '#93C5B8'
  if (count <= 5) return '#5A9E94'
  return '#3A6B65'
}

function formatMemberSince(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[d.getMonth()]} ${d.getFullYear()}`
}

function getLast30Days() {
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

export default function ProfilePage() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [streakMap, setStreakMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!username) return

    async function fetchData() {
      // Fetch profile theo username
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()

      if (!profileData) {
        setNotFound(true)
        setLoading(false)
        return
      }

      setProfile(profileData)

      // Fetch daily_streaks 30 ngày gần nhất
      const last30Days = getLast30Days()
      const startDate = last30Days[0]

      const { data: streaks } = await supabase
        .from('daily_streaks')
        .select('date, breaks_count')
        .eq('user_id', profileData.id)
        .gte('date', startDate)
        .order('date', { ascending: true })

      const map = {}
      for (const s of streaks ?? []) {
        map[s.date] = s.breaks_count
      }
      setStreakMap(map)
      setLoading(false)
    }

    fetchData()
  }, [username])

  if (loading) {
    return (
      <div
        style={{ background: '#1A1714', minHeight: '100vh' }}
        className="flex items-center justify-center"
      >
        <p style={{ color: '#9A9088', fontFamily: 'monospace', fontSize: 14 }}>
          loading...
        </p>
      </div>
    )
  }

  if (notFound) {
    return (
      <div
        style={{ background: '#1A1714', minHeight: '100vh' }}
        className="flex items-center justify-center"
      >
        <p style={{ color: '#9A9088', fontFamily: 'monospace', fontSize: 16 }}>
          Chưa tìm thấy flow warrior này 🌊
        </p>
      </div>
    )
  }

  const last30Days = getLast30Days()

  let currentStreak = 0
  for (let i = last30Days.length - 1; i >= 0; i--) {
    const count = streakMap[last30Days[i]] ?? 0
    if (count > 0) currentStreak++
    else break
  }

  const last7 = last30Days.slice(-7)
  const weekBreaks = last7.reduce((sum, d) => sum + (streakMap[d] ?? 0), 0)
  const totalBreaks = last30Days.reduce((sum, d) => sum + (streakMap[d] ?? 0), 0)
  const xp = totalBreaks * 10
  const level = getLevel(totalBreaks)
  const initials = getInitials(profile.display_name)
  const memberSince = formatMemberSince(profile.created_at)

  return (
    <div style={{ fontFamily: 'sans-serif', minHeight: '100vh', maxWidth: 480, margin: '0 auto' }}>
      {/* A. Hero */}
      <section style={{ background: '#1A1714', padding: '56px 32px 48px', textAlign: 'center' }}>
        {/* Logo */}
        <p
          style={{
            fontFamily: 'monospace',
            fontSize: 10,
            letterSpacing: '0.25em',
            color: '#3A6B65',
            textTransform: 'uppercase',
            margin: '0 0 36px',
          }}
        >
          EPIONE FLOW
        </p>

        {/* Avatar */}
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: '50%',
            background: '#2D5650',
            border: '2px solid #3A6B65',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}
        >
          <span style={{ color: '#FAF7F2', fontSize: 30, fontWeight: 500, letterSpacing: '-0.02em' }}>
            {initials}
          </span>
        </div>

        {/* Display name */}
        <h1
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: 32,
            color: '#FAF7F2',
            margin: '0 0 8px',
            fontWeight: 400,
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
          }}
        >
          {profile.display_name}
        </h1>

        {/* Username */}
        <p
          style={{
            fontFamily: 'monospace',
            fontSize: 11,
            color: '#6B6560',
            margin: '0 0 20px',
            letterSpacing: '0.05em',
          }}
        >
          @{username}
        </p>

        {/* Level badge */}
        <span
          style={{
            display: 'inline-block',
            fontFamily: 'monospace',
            fontSize: 9,
            textTransform: 'uppercase',
            letterSpacing: '0.18em',
            color: '#3A6B65',
            border: '1px solid #2D5650',
            padding: '5px 14px',
          }}
        >
          {level}
        </span>
      </section>

      {/* B. Stats bar */}
      <section style={{ background: '#FAF7F2' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            borderBottom: '1px solid #E8E4DC',
          }}
        >
          {[
            { label: 'Streak', value: `${currentStreak}`, unit: 'ngày' },
            { label: 'Breaks / tuần', value: `${weekBreaks}`, unit: null },
            { label: 'XP', value: xp.toLocaleString(), unit: null },
            { label: 'Member', value: memberSince, unit: null },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                padding: '22px 8px',
                textAlign: 'center',
                borderRight: i < 3 ? '1px solid #E8E4DC' : 'none',
              }}
            >
              <p
                style={{
                  fontFamily: 'Georgia, serif',
                  fontSize: 20,
                  color: '#1A1714',
                  margin: '0 0 5px',
                  fontWeight: 400,
                  lineHeight: 1,
                }}
              >
                {stat.value}
                {stat.unit && (
                  <span style={{ fontSize: 11, color: '#9A9088', marginLeft: 2 }}>
                    {stat.unit}
                  </span>
                )}
              </p>
              <p
                style={{
                  fontFamily: 'monospace',
                  fontSize: 9,
                  color: '#B0A89E',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  margin: 0,
                  lineHeight: 1.3,
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* C. Activity Grid */}
      <section style={{ background: '#F5F2ED', padding: '32px 24px 36px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 9,
              color: '#9A9088',
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
            }}
          >
            30 ngày gần nhất
          </span>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 9,
              color: '#B0A89E',
              letterSpacing: '0.05em',
            }}
          >
            {currentStreak > 0 ? `🔥 ${currentStreak} ngày liên tiếp` : 'Chưa có streak'}
          </span>
        </div>

        {/* Grid — 6 cols × 5 rows */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 5,
          }}
        >
          {last30Days.map((day) => {
            const count = streakMap[day] ?? 0
            const color = getActivityColor(count)
            const d = new Date(day)
            const label = `${d.getDate()}/${d.getMonth() + 1}: ${count} breaks`
            return (
              <div
                key={day}
                title={label}
                style={{
                  aspectRatio: '1',
                  background: color,
                  borderRadius: 3,
                  cursor: 'default',
                }}
              />
            )
          })}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, marginTop: 14, alignItems: 'center' }}>
          <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#B0A89E', letterSpacing: '0.05em' }}>
            Breaks:
          </span>
          {[
            { color: '#E8E4DC', label: '0' },
            { color: '#93C5B8', label: '1–2' },
            { color: '#5A9E94', label: '3–5' },
            { color: '#3A6B65', label: '6+' },
          ].map((item) => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 9, height: 9, background: item.color, borderRadius: 2 }} />
              <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#9A9088' }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* D. Challenge CTA */}
      <section style={{ background: '#1A1714', padding: '56px 32px', textAlign: 'center' }}>
        {/* Thin accent line */}
        <div style={{ width: 32, height: 1, background: '#3A6B65', margin: '0 auto 32px' }} />

        <h2
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: 26,
            fontStyle: 'italic',
            color: '#FAF7F2',
            fontWeight: 400,
            margin: '0 0 14px',
            lineHeight: 1.3,
          }}
        >
          Dám thử không?
        </h2>
        <p
          style={{
            fontFamily: 'monospace',
            fontSize: 12,
            color: '#6B6560',
            margin: '0 0 36px',
            lineHeight: 1.7,
            letterSpacing: '0.02em',
          }}
        >
          <span style={{ color: '#9A9088' }}>{profile.display_name}</span> đang giữ {currentStreak} ngày streak.<br />
          Cài Epione Flow — xem bạn giữ được bao lâu.
        </p>
        <a
          href="#"
          style={{
            display: 'inline-block',
            background: '#3A6B65',
            color: '#FAF7F2',
            fontFamily: 'monospace',
            fontSize: 12,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '15px 36px',
            textDecoration: 'none',
          }}
        >
          Cài & Bắt Đầu Challenge →
        </a>

        <p style={{ fontFamily: 'monospace', fontSize: 9, color: '#3A3330', margin: '24px 0 0', letterSpacing: '0.1em' }}>
          EPIONE FLOW · FREE · NO ADS · JOIN 🔥 COMMUNITY
        </p>
      </section>
    </div>
  )
}
