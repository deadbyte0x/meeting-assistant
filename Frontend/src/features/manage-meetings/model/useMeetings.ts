import { useCallback, useEffect, useState } from 'react'
import type { Meeting } from '@/entities/meeting'
import { loadMeetings, saveMeetings } from '../lib/storage'

export type MeetingUpdates = Partial<Pick<Meeting, 'title' | 'transcript' | 'analysis'>>

export function useMeetings() {
  const [meetings, setMeetings] = useState<Meeting[]>(() => loadMeetings() ?? [])

  useEffect(() => {
    saveMeetings(meetings)
  }, [meetings])

  const addMeeting = useCallback((meeting: Meeting) => {
    setMeetings((current) => [meeting, ...current])
  }, [])

  const updateMeeting = useCallback((meetingId: string, updates: MeetingUpdates) => {
    setMeetings((current) =>
      current.map((meeting) =>
        meeting.id === meetingId ? { ...meeting, ...updates } : meeting,
      ),
    )
  }, [])

  const removeMeeting = useCallback((meetingId: string) => {
    setMeetings((current) => current.filter((meeting) => meeting.id !== meetingId))
  }, [])

  return { meetings, addMeeting, updateMeeting, removeMeeting }
}
