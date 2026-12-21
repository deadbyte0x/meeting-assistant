import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnalysisResult, AnalysisStatus, Meeting } from '@/entities/meeting'
import {
  AnalysisApiError,
  DEFAULT_ANALYSIS_ERROR_MESSAGE,
  analyzeMeetingTranscript,
} from '@/features/analyze-meeting'
import { useMeetings } from '@/features/manage-meetings'
import { createId } from '@/shared/lib/id'

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)'
const EMPTY_TRANSCRIPT_ERROR = 'Вставьте расшифровку встречи — поле не может быть пустым.'

export function useWorkspace() {
  const { meetings, addMeeting, updateMeeting, removeMeeting } = useMeetings()

  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [status, setStatus] = useState<AnalysisStatus>('idle')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const activeMeeting = meetings.find((meeting) => meeting.id === activeMeetingId) ?? null

  const cancelPendingRequest = useCallback(() => {
    requestIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
  }, [])

  const resetAnalysisState = useCallback(() => {
    cancelPendingRequest()
    setValidationError(null)
    setAnalysisError(null)
  }, [cancelPendingRequest])

  const handleSelectMeeting = useCallback(
    (meetingId: string) => {
      const meeting = meetings.find((item) => item.id === meetingId)
      if (!meeting) return

      resetAnalysisState()
      setActiveMeetingId(meeting.id)
      setTranscript(meeting.transcript)
      setResult(meeting.analysis)
      setStatus('success')
      setIsSidebarOpen(false)
    },
    [meetings, resetAnalysisState],
  )

  const handleNewMeeting = useCallback(() => {
    resetAnalysisState()
    setActiveMeetingId(null)
    setTranscript('')
    setResult(null)
    setStatus('idle')
    setIsSidebarOpen(false)

    if (window.matchMedia(DESKTOP_MEDIA_QUERY).matches) {
      textareaRef.current?.focus()
    }
  }, [resetAnalysisState])

  const handleDeleteMeeting = useCallback(
    (meetingId: string) => {
      removeMeeting(meetingId)

      if (meetingId === activeMeetingId) {
        resetAnalysisState()
        setActiveMeetingId(null)
        setTranscript('')
        setResult(null)
        setStatus('idle')
      }
    },
    [activeMeetingId, removeMeeting, resetAnalysisState],
  )

  const handleTranscriptChange = useCallback(
    (value: string) => {
      setTranscript(value)
      setValidationError(null)

      if (status === 'error') {
        setAnalysisError(null)
        setStatus(activeMeetingId && result ? 'success' : 'idle')
      }
    },
    [activeMeetingId, result, status],
  )

  const handleAnalyze = useCallback(() => {
    if (status === 'loading') return

    const trimmedTranscript = transcript.trim()
    if (!trimmedTranscript) {
      setValidationError(EMPTY_TRANSCRIPT_ERROR)
      textareaRef.current?.focus()
      return
    }

    setValidationError(null)
    setAnalysisError(null)

    cancelPendingRequest()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const requestId = requestIdRef.current

    setStatus('loading')

    analyzeMeetingTranscript(trimmedTranscript, controller.signal)
      .then((response) => {
        if (controller.signal.aborted || requestIdRef.current !== requestId) return

        if (activeMeetingId) {
          updateMeeting(activeMeetingId, {
            title: response.title,
            transcript: trimmedTranscript,
            analysis: response.analysis,
          })
          setResult(response.analysis)
        } else {
          const newMeeting: Meeting = {
            id: createId('meeting'),
            title: response.title,
            createdAt: new Date().toISOString(),
            transcript: trimmedTranscript,
            analysis: response.analysis,
          }
          addMeeting(newMeeting)
          setActiveMeetingId(newMeeting.id)
          setResult(newMeeting.analysis)
        }

        setStatus('success')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || requestIdRef.current !== requestId) return

        setAnalysisError(
          error instanceof AnalysisApiError ? error.message : DEFAULT_ANALYSIS_ERROR_MESSAGE,
        )
        setStatus('error')
      })
      .finally(() => {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
        }
      })
  }, [activeMeetingId, addMeeting, cancelPendingRequest, status, transcript, updateMeeting])

  const handleOpenSidebar = useCallback(() => setIsSidebarOpen(true), [])
  const handleCloseSidebar = useCallback(() => setIsSidebarOpen(false), [])

  return {
    meetings,
    activeMeeting,
    activeMeetingId,
    transcript,
    result,
    status,
    validationError,
    analysisError,
    isSidebarOpen,
    textareaRef,
    handleSelectMeeting,
    handleNewMeeting,
    handleDeleteMeeting,
    handleTranscriptChange,
    handleAnalyze,
    handleOpenSidebar,
    handleCloseSidebar,
  }
}
