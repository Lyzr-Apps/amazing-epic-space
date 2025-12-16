import { NextRequest, NextResponse } from 'next/server'

interface CalculateRequest {
  agent_id: string
  message: string
  problemStatement: string
  dailyRequests: number
  conversationTurns: number
  modelPreference: string
}

interface CostItem {
  name: string
  quantity: number
  unitPrice: number
  total: number
  category: 'creation' | 'operational'
}

interface CalculatorResponse {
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

// Generate costs based on input parameters
function generateCostEstimate(
  problemStatement: string,
  dailyRequests: number,
  conversationTurns: number,
  modelPreference: string
): CalculatorResponse {
  // Determine complexity based on problem statement
  const statementLength = problemStatement.length
  let complexityLevel: 'Simple' | 'Moderate' | 'Complex' = 'Simple'

  if (statementLength > 150) {
    complexityLevel = 'Moderate'
  }
  if (statementLength > 250) {
    complexityLevel = 'Complex'
  }

  // Determine agent count based on complexity
  let agentCount = 1
  let agentNames = ['Manager Agent']
  if (complexityLevel === 'Moderate') {
    agentCount = 3
    agentNames = ['Manager Agent', 'Query Agent', 'Response Agent']
  } else if (complexityLevel === 'Complex') {
    agentCount = 5
    agentNames = [
      'Manager Agent',
      'Query Agent',
      'Response Agent',
      'Validation Agent',
      'Analytics Agent',
    ]
  }

  // Determine knowledge base count
  const hasKnowledgeBase = problemStatement.toLowerCase().includes('knowledge')
  const knowledgeBaseCount = hasKnowledgeBase ? 1 : 0

  // Determine tool count
  const hasTools = problemStatement.toLowerCase().includes('tool') || problemStatement.toLowerCase().includes('api')
  const toolCount = hasTools ? 2 : 1

  // Model pricing multipliers
  const modelMultipliers: Record<string, number> = {
    'gpt-5': 1.5,
    'gpt-4': 1.0,
    'gpt-4-mini': 0.6,
    'gpt-4-nano': 0.4,
  }
  const modelMultiplier = modelMultipliers[modelPreference] || 1.0

  // Base costs
  const agentCreationCost = agentCount > 1 ? 1.5 + (agentCount - 1) * 0.75 : 1.5
  const kbSetupCost = knowledgeBaseCount * 0.15
  const totalOneTimeCost = (agentCreationCost + kbSetupCost) * modelMultiplier

  // Per-request costs
  const apiCallCost = 0.002 * conversationTurns * modelMultiplier
  const kbQueryCost = knowledgeBaseCount * 0.001 * conversationTurns
  const costPerRequest = (apiCallCost + kbQueryCost) * modelMultiplier

  // Monthly estimate
  const monthlyEstimate = totalOneTimeCost + costPerRequest * dailyRequests * 30

  // Cost breakdown
  const costBreakdown: CostItem[] = [
    {
      name: 'Agent Creation (Manager)',
      quantity: 1,
      unitPrice: 1.5 * modelMultiplier,
      total: 1.5 * modelMultiplier,
      category: 'creation',
    },
  ]

  if (agentCount > 1) {
    costBreakdown.push({
      name: `Agent Creation (${agentCount - 1} Sub-Agents)`,
      quantity: agentCount - 1,
      unitPrice: 0.75 * modelMultiplier,
      total: (agentCount - 1) * 0.75 * modelMultiplier,
      category: 'creation',
    })
  }

  if (knowledgeBaseCount > 0) {
    costBreakdown.push({
      name: 'Knowledge Base Setup',
      quantity: knowledgeBaseCount,
      unitPrice: 0.15 * modelMultiplier,
      total: knowledgeBaseCount * 0.15 * modelMultiplier,
      category: 'creation',
    })
  }

  costBreakdown.push(
    {
      name: 'API Calls Per Request',
      quantity: dailyRequests,
      unitPrice: apiCallCost,
      total: apiCallCost * dailyRequests,
      category: 'operational',
    },
    {
      name: 'Knowledge Base Queries',
      quantity: dailyRequests,
      unitPrice: kbQueryCost,
      total: kbQueryCost * dailyRequests,
      category: 'operational',
    }
  )

  return {
    architectureAnalysis: {
      agentCount,
      agentNames,
      knowledgeBaseCount,
      toolCount,
      complexityLevel,
    },
    costBreakdown,
    summary: {
      totalOneTimeCost: Math.round(totalOneTimeCost * 100) / 100,
      costPerRequest: Math.round(costPerRequest * 10000) / 10000,
      monthlyEstimate: Math.round(monthlyEstimate * 100) / 100,
    },
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CalculateRequest = await request.json()

    const {
      agent_id,
      message,
      problemStatement,
      dailyRequests,
      conversationTurns,
      modelPreference,
    } = body

    // Validate required fields
    if (!agent_id || !problemStatement) {
      return NextResponse.json(
        { error: 'Missing required fields: agent_id and problemStatement' },
        { status: 400 }
      )
    }

    // Call the agent if you have the Lyzr agent endpoint
    // For now, we'll generate the estimate directly
    const estimate = generateCostEstimate(
      problemStatement,
      dailyRequests || 100,
      conversationTurns || 5,
      modelPreference || 'gpt-4'
    )

    // If you want to call the actual agent, uncomment this:
    /*
    const agentResponse = await fetch('https://api.lyzr.ai/api/agents/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.LYZR_API_KEY}`,
      },
      body: JSON.stringify({
        agent_id,
        input: message,
      }),
    })

    if (!agentResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to call agent' },
        { status: agentResponse.status }
      )
    }

    const agentData = await agentResponse.json()
    */

    return NextResponse.json({
      success: true,
      response: estimate,
      raw_response: estimate,
    })
  } catch (error) {
    console.error('Calculate API error:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'An error occurred',
      },
      { status: 500 }
    )
  }
}
