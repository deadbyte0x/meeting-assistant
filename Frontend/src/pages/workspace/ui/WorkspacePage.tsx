import { Sidebar } from '@/widgets/sidebar'
import { useWorkspace } from '../model/useWorkspace'
import { MainContent } from './MainContent'
import './WorkspacePage.css'

export function WorkspacePage() {
  const {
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
  } = useWorkspace()

  return (
    <div className="workspace">
      <Sidebar
        meetings={meetings}
        activeMeetingId={activeMeetingId}
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        onSelectMeeting={handleSelectMeeting}
        onNewMeeting={handleNewMeeting}
        onDeleteMeeting={handleDeleteMeeting}
      />

      <MainContent
        activeMeeting={activeMeeting}
        transcript={transcript}
        result={result}
        status={status}
        validationError={validationError}
        analysisError={analysisError}
        textareaRef={textareaRef}
        onOpenSidebar={handleOpenSidebar}
        onTranscriptChange={handleTranscriptChange}
        onAnalyze={handleAnalyze}
      />
    </div>
  )
}
