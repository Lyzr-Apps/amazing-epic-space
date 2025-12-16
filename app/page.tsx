'use client'

import { useState, useCallback, useMemo } from 'react'
import {
  FiChevronDown,
  FiChevronUp,
  FiCalculator,
  FiRotateCcw,
  FiDownload,
  FiZap,
  FiDatabase,
  FiTool,
  FiLoader,
  FiAlertCircle,
  FiDollarSign,
  FiTrendingUp,
} from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

const CREDIT_CALCULATOR_AGENT_ID = '6941663b3cc5fbe223afd65f'

// Types
interface CostItem {
  name: string
  quantity: number
  unitPrice: number
  total: number
  category: 'creation' | 'operational'
}

interface CalculatorResults {
  architectureAnalysis: {
    agentCount: number
    agentNames: string[]
    knowledgeBaseCount: number
    toolCount: number
    complexityLevel: 'Simple' | 'Moderate' | 'Complex'
  }
  costBreakdown: CostItem[]
  summary: {
    totalOneTimeCost: number
    costPerRequest: number
    monthlyEstimate: number
  }
}

// Utility functions
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US').format(value)
}

const getLogarithmicValue = (sliderValue: number): number => {
  return Math.round(Math.pow(10, sliderValue / 2000 * Math.log10(10000)))
}

const getComplexityColor = (level: string): string => {
  switch (level) {
    case 'Simple':
      return 'bg-green-500/20 text-green-300 border-green-500/30'
    case 'Moderate':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
    case 'Complex':
      return 'bg-red-500/20 text-red-300 border-red-500/30'
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  }
}

// Sample data generator
const generateSampleResults = (): CalculatorResults => {
  return {
    architectureAnalysis: {
      agentCount: 3,
      agentNames: ['Manager Agent', 'Query Agent', 'Response Agent'],
      knowledgeBaseCount: 1,
      toolCount: 2,
      complexityLevel: 'Moderate',
    },
    costBreakdown: [
      {
        name: 'Agent Creation (Manager)',
        quantity: 1,
        unitPrice: 1.5,
        total: 1.5,
        category: 'creation',
      },
      {
        name: 'Agent Creation (Sub-Agents)',
        quantity: 2,
        unitPrice: 0.75,
        total: 1.5,
        category: 'creation',
      },
      {
        name: 'Knowledge Base Setup',
        quantity: 1,
        unitPrice: 0.15,
        total: 0.15,
        category: 'creation',
      },
      {
        name: 'API Calls Per Request',
        quantity: 100,
        unitPrice: 0.002,
        total: 0.2,
        category: 'operational',
      },
      {
        name: 'Knowledge Base Queries',
        quantity: 100,
        unitPrice: 0.001,
        total: 0.1,
        category: 'operational',
      },
    ],
    summary: {
      totalOneTimeCost: 3.15,
      costPerRequest: 0.0032,
      monthlyEstimate: 960,
    },
  }
}

// Architecture Node Component
function ArchitectureNode({
  label,
  icon: Icon,
  color,
}: {
  label: string
  icon: React.ReactNode
  color: string
}) {
  return (
    <div
      className={cn(
        'p-4 rounded-lg border-2 text-center cursor-pointer transition-all hover:shadow-lg hover:shadow-blue-500/30',
        color
      )}
    >
      <div className="flex justify-center mb-2 text-xl">{Icon}</div>
      <p className="text-xs font-medium text-white">{label}</p>
    </div>
  )
}

// Architecture Visualization Component
function ArchitectureVisualization({ data }: { data: CalculatorResults }) {
  const { architectureAnalysis } = data

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <FiZap className="text-blue-400" />
          Architecture Diagram
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Agent Nodes */}
          <div>
            <h4 className="text-sm font-semibold text-blue-400 mb-3">Agents ({architectureAnalysis.agentCount})</h4>
            <div className="grid grid-cols-2 gap-3">
              {architectureAnalysis.agentNames.map((agent, idx) => (
                <ArchitectureNode
                  key={idx}
                  label={agent}
                  icon={<FiTrendingUp />}
                  color="border-blue-500 bg-blue-500/10"
                />
              ))}
            </div>
          </div>

          {/* Connectors */}
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="flex-1 h-px bg-gradient-to-r from-blue-500 to-transparent"></div>
            <span>Connected</span>
            <div className="flex-1 h-px bg-gradient-to-l from-blue-500 to-transparent"></div>
          </div>

          {/* Knowledge Base & Tools */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-semibold text-purple-400 mb-3">
                Knowledge Bases ({architectureAnalysis.knowledgeBaseCount})
              </h4>
              <ArchitectureNode
                label="FAQ Database"
                icon={<FiDatabase />}
                color="border-purple-500 bg-purple-500/10"
              />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-green-400 mb-3">
                Tools ({architectureAnalysis.toolCount})
              </h4>
              <div className="space-y-2">
                <ArchitectureNode
                  label="Email Tool"
                  icon={<FiTool />}
                  color="border-green-500 bg-green-500/10"
                />
              </div>
            </div>
          </div>

          {/* Complexity Badge */}
          <div className="pt-4 border-t border-slate-700">
            <p className="text-sm text-gray-400 mb-2">Architecture Complexity</p>
            <Badge className={cn(getComplexityColor(architectureAnalysis.complexityLevel), 'border')}>
              {architectureAnalysis.complexityLevel}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Cost Breakdown Table Component
function CostBreakdownTable({ items }: { items: CostItem[] }) {
  const [sortBy, setSortBy] = useState<'name' | 'total'>('total')
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set([0]))

  const toggleRow = (idx: number) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(idx)) {
      newExpanded.delete(idx)
    } else {
      newExpanded.add(idx)
    }
    setExpandedRows(newExpanded)
  }

  const sortedItems = [...items].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name)
    }
    return b.total - a.total
  })

  const creationItems = sortedItems.filter((item) => item.category === 'creation')
  const operationalItems = sortedItems.filter((item) => item.category === 'operational')

  const renderItems = (items: CostItem[], categoryIdx: number, categoryLabel: string) => (
    <div key={categoryIdx} className="mb-4">
      <div
        className="bg-slate-800/50 border-l-4 border-blue-500 px-4 py-3 cursor-pointer hover:bg-slate-800/70 transition-colors"
        onClick={() => toggleRow(categoryIdx)}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-blue-300">{categoryLabel}</h3>
          {expandedRows.has(categoryIdx) ? (
            <FiChevronUp className="text-blue-400" />
          ) : (
            <FiChevronDown className="text-blue-400" />
          )}
        </div>
      </div>

      {expandedRows.has(categoryIdx) && (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-700 hover:bg-transparent">
                <TableHead
                  className="cursor-pointer hover:text-blue-400 text-gray-400"
                  onClick={() => setSortBy('name')}
                >
                  Item Name {sortBy === 'name' ? '↓' : ''}
                </TableHead>
                <TableHead className="text-right text-gray-400">Qty</TableHead>
                <TableHead className="text-right text-gray-400">Unit Price</TableHead>
                <TableHead
                  className="text-right cursor-pointer hover:text-blue-400 text-gray-400"
                  onClick={() => setSortBy('total')}
                >
                  Total {sortBy === 'total' ? '↓' : ''}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow key={idx} className={cn('border-slate-700', idx % 2 === 0 ? 'bg-slate-800/30' : '')}>
                  <TableCell className="text-gray-200">{item.name}</TableCell>
                  <TableCell className="text-right text-gray-300">{formatNumber(item.quantity)}</TableCell>
                  <TableCell className="text-right text-gray-300">{formatCurrency(item.unitPrice)}</TableCell>
                  <TableCell className="text-right font-semibold text-blue-300">{formatCurrency(item.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <FiCalculator className="text-blue-400" />
          Cost Breakdown
        </CardTitle>
        <CardDescription className="text-gray-400">Click rows to expand/collapse</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {renderItems(creationItems, 0, 'One-Time Creation Costs')}
        {renderItems(operationalItems, 1, 'Per-Request Operational Costs')}
      </CardContent>
    </Card>
  )
}

// Summary Badges Component
function SummaryBadges({ data }: { data: CalculatorResults }) {
  const { summary, architectureAnalysis } = data

  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <Card className="bg-gradient-to-br from-blue-900/30 to-blue-900/10 border-blue-500/30">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-blue-300">One-Time Cost</p>
            <p className="text-3xl font-bold text-blue-300">{formatCurrency(summary.totalOneTimeCost)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border-purple-500/30">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-purple-300">Per Request</p>
            <p className="text-3xl font-bold text-purple-300">{formatCurrency(summary.costPerRequest)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-green-900/30 to-green-900/10 border-green-500/30">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-green-300">Monthly Estimate</p>
            <p className="text-3xl font-bold text-green-300">{formatCurrency(summary.monthlyEstimate)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className={cn('border', getComplexityColor(architectureAnalysis.complexityLevel).split(' ')[0])}>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-gray-300">Complexity</p>
            <Badge className={cn(getComplexityColor(architectureAnalysis.complexityLevel), 'border')}>
              {architectureAnalysis.complexityLevel}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Results Panel Component
function ResultsPanel({ data, isLoading, error }: { data: CalculatorResults | null; isLoading: boolean; error: string | null }) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <FiLoader className="text-4xl text-blue-400 animate-spin mb-4" />
        <p className="text-gray-300">Calculating architecture and costs...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <FiAlertCircle className="text-4xl text-red-400" />
        <p className="text-red-300 text-center max-w-md">{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-400">
        <FiDollarSign className="text-4xl mb-4 opacity-50" />
        <p>Enter your requirements and click Calculate to see results</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SummaryBadges data={data} />
      <ArchitectureVisualization data={data} />
      <CostBreakdownTable items={data.costBreakdown} />
      <Button
        variant="outline"
        className="w-full border-blue-500/30 text-blue-300 hover:bg-blue-500/10"
        onClick={() => alert('PDF export feature would be implemented here')}
      >
        <FiDownload className="mr-2" />
        Download PDF Report
      </Button>
    </div>
  )
}

// Input Panel Component
function InputPanel({
  isLoading,
  onCalculate,
}: {
  isLoading: boolean
  onCalculate: (data: {
    problemStatement: string
    dailyRequests: number
    conversationTurns: number
    modelPreference: string
  }) => void
}) {
  const [problemStatement, setProblemStatement] = useState('Customer support chatbot with FAQ knowledge base')
  const [dailyRequests, setDailyRequests] = useState(2000) // logarithmic slider value
  const [conversationTurns, setConversationTurns] = useState(5)
  const [modelPreference, setModelPreference] = useState('gpt-4')

  const actualDailyRequests = useMemo(() => getLogarithmicValue(dailyRequests), [dailyRequests])

  const handleReset = () => {
    setProblemStatement('')
    setDailyRequests(2000)
    setConversationTurns(1)
    setModelPreference('gpt-4')
  }

  const handleCalculate = () => {
    onCalculate({
      problemStatement,
      dailyRequests: actualDailyRequests,
      conversationTurns,
      modelPreference,
    })
  }

  const charCount = problemStatement.length
  const charLimit = 2000

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">LLM Credit Calculator</h1>
        <p className="text-gray-400">Estimate costs for your agentic AI application</p>
      </div>

      {/* Problem Statement Card */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Problem Statement</CardTitle>
          <CardDescription className="text-gray-400">
            Describe your agentic app idea ({charCount}/{charLimit})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Textarea
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value.slice(0, charLimit))}
              placeholder="Describe your agentic app idea..."
              className="min-h-32 bg-slate-800 border-slate-600 text-white placeholder-gray-500 resize-none"
              rows={4}
            />
            <div
              className={cn(
                'text-sm text-right',
                charCount > charLimit * 0.9 ? 'text-orange-400' : 'text-gray-400'
              )}
            >
              {charCount} / {charLimit}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Parameters */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Usage Parameters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Daily Requests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-gray-300 flex items-center gap-2">
                <FiTrendingUp className="text-blue-400" />
                Expected Daily Requests
              </Label>
              <span className="text-lg font-semibold text-blue-300">{formatNumber(actualDailyRequests)}</span>
            </div>
            <Slider
              value={[dailyRequests]}
              onValueChange={([val]) => setDailyRequests(val)}
              min={0}
              max={4000}
              step={10}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-2">10 - 10,000 requests per day</p>
          </div>

          <Separator className="bg-slate-700" />

          {/* Conversation Turns */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-gray-300 flex items-center gap-2">
                <FiCalculator className="text-purple-400" />
                Avg Conversation Turns
              </Label>
              <span className="text-lg font-semibold text-purple-300">{conversationTurns}</span>
            </div>
            <Slider
              value={[conversationTurns]}
              onValueChange={([val]) => setConversationTurns(val)}
              min={1}
              max={20}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-2">1 - 20 conversation turns</p>
          </div>

          <Separator className="bg-slate-700" />

          {/* Model Selection */}
          <div>
            <Label className="text-gray-300 mb-2 flex items-center gap-2">
              <FiZap className="text-green-400" />
              Model Preference
            </Label>
            <Select value={modelPreference} onValueChange={setModelPreference}>
              <SelectTrigger className="bg-slate-800 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                <SelectItem value="gpt-5" className="text-white">
                  GPT-5
                </SelectItem>
                <SelectItem value="gpt-4" className="text-white">
                  GPT-4
                </SelectItem>
                <SelectItem value="gpt-4-mini" className="text-white">
                  GPT-4 Mini
                </SelectItem>
                <SelectItem value="gpt-4-nano" className="text-white">
                  GPT-4 Nano
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button
          onClick={handleCalculate}
          disabled={isLoading || !problemStatement.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-base"
        >
          {isLoading ? (
            <>
              <FiLoader className="mr-2 animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <FiCalculator className="mr-2" />
              Calculate Credits
            </>
          )}
        </Button>
        <button
          onClick={handleReset}
          disabled={isLoading}
          className="w-full text-blue-400 hover:text-blue-300 text-sm font-medium py-2 transition-colors"
        >
          <FiRotateCcw className="inline mr-1" size={14} />
          Reset
        </button>
      </div>
    </div>
  )
}

// Main Component
export default function HomePage() {
  const [results, setResults] = useState<CalculatorResults | null>(generateSampleResults())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = useCallback(
    async (params: {
      problemStatement: string
      dailyRequests: number
      conversationTurns: number
      modelPreference: string
    }) => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agent_id: CREDIT_CALCULATOR_AGENT_ID,
            message: `Calculate costs for: ${params.problemStatement}. Daily requests: ${params.dailyRequests}, Conversation turns: ${params.conversationTurns}, Model: ${params.modelPreference}`,
            problemStatement: params.problemStatement,
            dailyRequests: params.dailyRequests,
            conversationTurns: params.conversationTurns,
            modelPreference: params.modelPreference,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to calculate costs')
        }

        const data = await response.json()

        // Parse the response
        const result = data.response || data.raw_response

        // If we get a string response, try to parse it
        if (typeof result === 'string') {
          try {
            // Try to extract JSON from the response
            const jsonMatch = result.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              setResults(JSON.parse(jsonMatch[0]))
            } else {
              // Fallback to sample data if parsing fails
              setResults(generateSampleResults())
            }
          } catch {
            setResults(generateSampleResults())
          }
        } else {
          setResults(result)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred while calculating costs')
        setResults(null)
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <FiCalculator className="text-white text-lg" />
              </div>
              <span className="text-xl font-bold text-white">Lyzr</span>
            </div>
            <p className="text-sm text-gray-400">AI Credit Calculator</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Panel - Input (40%) */}
          <div className="lg:col-span-2">
            <InputPanel isLoading={isLoading} onCalculate={handleCalculate} />
          </div>

          {/* Right Panel - Results (60%) */}
          <div className="lg:col-span-3">
            <ResultsPanel data={results} isLoading={isLoading} error={error} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/30 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>LLM Credit Calculator - Powered by Lyzr AI</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
