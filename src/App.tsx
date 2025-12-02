import { usePostHog } from 'posthog-js/react'
import { Gift, Sun, Moon } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
import { Button } from './components/ui/button'
import { ParticipantList } from './components/ParticipantList'
import { ExclusionList } from './components/ExclusionList'
import { DrawButton } from './components/DrawButton'
import { ResultsDisplay } from './components/ResultsDisplay'
import { DrawingsPanel } from './components/DrawingsPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { useParticipants } from './hooks/useParticipants'
import { useExclusions } from './hooks/useExclusions'
import { useDrawings } from './hooks/useDrawings'
import { useDraw } from './hooks/useDraw'
import { useReveal } from './hooks/useReveal'
import { useTheme } from './hooks/useTheme'
import { DEFAULT_APP_DATA } from './types'
import { useLocalStorage } from './hooks/useLocalStorage'

function App() {
  const posthog = usePostHog()
  const [settings, setSettings] = useLocalStorage('namehat-settings', DEFAULT_APP_DATA.settings)
  const { theme, toggleTheme: baseToggleTheme } = useTheme()

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    posthog?.capture('theme_toggled', { theme: newTheme })
    baseToggleTheme()
  }

  const participants = useParticipants()
  const exclusions = useExclusions()
  const drawings = useDrawings()

  const draw = useDraw({
    participants: participants.list,
    exclusions: exclusions.list,
    pastDrawings: drawings.drawings,
    avoidPastDrawings: settings.avoidPastDrawings,
  })

  const reveal = useReveal(draw.result)

  const handleDraw = () => {
    draw.execute()
    posthog?.capture('drawing_executed', {
      participant_count: participants.list.length,
      exclusion_count: exclusions.list.length,
    })
  }

  const handleSaveDrawing = (name: string) => {
    if (draw.result) {
      drawings.add(name, draw.result)
      posthog?.capture('drawing_saved', { participant_count: Object.keys(draw.result).length })
      draw.reset()
      reveal.reset()
    }
  }

  const handleDiscardDrawing = () => {
    posthog?.capture('drawing_discarded')
    draw.reset()
    reveal.reset()
  }

  const handleClearAll = () => {
    posthog?.capture('data_cleared')
    participants.clear()
    exclusions.clear()
    drawings.clear()
    draw.reset()
    reveal.reset()
    setSettings(DEFAULT_APP_DATA.settings)
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="bg-card border-b">
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="relative flex flex-col items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="absolute top-0 right-0"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Button>
            <Gift className="text-primary size-8" />
            <div className="text-center">
              <h1 className="text-foreground text-2xl font-bold">NameHat</h1>
              <p className="text-muted-foreground text-sm">Gift Exchange Name Drawing</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {draw.result ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Drawing Results</CardTitle>
            </CardHeader>
            <CardContent>
              <ResultsDisplay
                result={draw.result}
                reveal={reveal}
                onSave={handleSaveDrawing}
                onDiscard={handleDiscardDrawing}
              />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardContent>
                <DrawButton
                  onDraw={handleDraw}
                  disabled={participants.list.length < 2}
                  error={draw.error}
                />
              </CardContent>
            </Card>

            <Tabs defaultValue="participants" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="participants">
                  People
                  {participants.list.length > 0 && (
                    <span className="ml-1 text-xs">({participants.list.length})</span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="exclusions">
                  Rules
                  {exclusions.list.length > 0 && (
                    <span className="ml-1 text-xs">({exclusions.list.length})</span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="history">
                  History
                  {drawings.drawings.length > 0 && (
                    <span className="ml-1 text-xs">({drawings.drawings.length})</span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <Card className="mt-4">
                <CardContent className="pt-6">
                  <TabsContent value="participants" className="mt-0">
                    <ParticipantList
                      list={participants.list}
                      add={participants.add}
                      remove={participants.remove}
                    />
                  </TabsContent>

                  <TabsContent value="exclusions" className="mt-0">
                    <ExclusionList
                      participants={participants.list}
                      list={exclusions.list}
                      add={exclusions.add}
                      remove={exclusions.remove}
                    />
                  </TabsContent>

                  <TabsContent value="history" className="mt-0">
                    <DrawingsPanel
                      drawings={drawings.drawings}
                      participants={participants.list}
                      remove={drawings.remove}
                      add={drawings.add}
                    />
                  </TabsContent>

                  <TabsContent value="settings" className="mt-0">
                    <SettingsPanel
                      avoidPastDrawings={settings.avoidPastDrawings}
                      setAvoidPastDrawings={(value) =>
                        setSettings((prev) => ({ ...prev, avoidPastDrawings: value }))
                      }
                      onClearAll={handleClearAll}
                      drawingsCount={drawings.drawings.length}
                    />
                  </TabsContent>
                </CardContent>
              </Card>
            </Tabs>
          </div>
        )}
      </main>

      <footer className="mt-8 border-t">
        <div className="text-muted-foreground mx-auto max-w-2xl px-4 py-4 text-center text-sm">
          <p>All data stored locally in your browser</p>
          <p className="mt-1">
            Built by{' '}
            <a
              href="https://github.com/ashmortar/namehat"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              ashmortar
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
